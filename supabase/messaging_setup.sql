-- ==============================================================================
-- USOLVE GROWTH PLATFORM — MESSAGING SYSTEM SETUP (PHASE 5)
-- Copy and paste this entire script into your Supabase SQL Editor and click RUN.
-- ==============================================================================

-- 1. CONVERSATIONS TABLE
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    associate_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    last_message_preview TEXT,
    associate_unread_count INT NOT NULL DEFAULT 0,
    admin_unread_count INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'blocked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_associate_conversation UNIQUE (associate_id)
);

CREATE INDEX IF NOT EXISTS idx_conversations_associate ON public.conversations(associate_id);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message ON public.conversations(last_message_at DESC);

-- 2. MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    sender_type TEXT NOT NULL CHECK (sender_type IN ('associate', 'admin', 'system')),
    content TEXT NOT NULL,
    message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN (
        'text',
        'quick_template',
        'referral_card',
        'meeting_card',
        'attachment'
    )),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_read BOOLEAN NOT NULL DEFAULT false,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_messages_unread ON public.messages(conversation_id, is_read) WHERE is_read = false;

-- 3. MESSAGE ATTACHMENTS TABLE
CREATE TABLE IF NOT EXISTS public.message_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_message_attachments_msg ON public.message_attachments(message_id);

-- Storage bucket for attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('message-attachments', 'message-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- 4. QUICK MESSAGE TEMPLATES
CREATE TABLE IF NOT EXISTS public.quick_message_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('referral_update', 'meeting_notice', 'onboarding', 'general')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INT NOT NULL DEFAULT 0,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_templates_category ON public.quick_message_templates(category, is_active);

-- Seed Initial Quick Message Templates
INSERT INTO public.quick_message_templates (title, content, category, display_order)
VALUES
    ('Referral Received', 'Hello! Your submitted client referral has been received by the USolve team. We are reviewing the requirements and will initiate contact promptly.', 'referral_update', 1),
    ('Meeting Scheduled', 'Good news! A client discovery call has been scheduled with your referred client. You can view the scheduled date and meeting details in your portal.', 'meeting_notice', 2),
    ('Proposal in Progress', 'Our solutions team is currently drafting the custom scope of work and technical proposal for your referred client.', 'referral_update', 3),
    ('Client Reviewing Proposal', 'The formal proposal has been submitted to your referred customer and is currently in negotiation/review stage.', 'referral_update', 4),
    ('Referral Follow-up Needed', 'Hi there! We attempted to contact your referred client but were unable to reach them. Could you please give them a quick follow-up touchpoint?', 'referral_update', 5),
    ('Welcome to Growth Network', 'Welcome to the USolve Growth Associate network! We are excited to partner with you. Check out the Services & Pricing section to view our pitch deck and start referring.', 'onboarding', 6)
ON CONFLICT DO NOTHING;

-- 5. PROCEDURES & FUNCTIONS

-- 5.1 GET OR CREATE ASSOCIATE CONVERSATION
CREATE OR REPLACE FUNCTION public.get_or_create_associate_conversation(
    p_associate_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_conv RECORD;
BEGIN
    SELECT * INTO v_conv
    FROM public.conversations
    WHERE associate_id = p_associate_id;

    IF NOT FOUND THEN
        INSERT INTO public.conversations (
            associate_id,
            last_message_at,
            last_message_preview,
            associate_unread_count,
            admin_unread_count,
            status
        ) VALUES (
            p_associate_id,
            timezone('utc'::text, now()),
            'Conversation started',
            0,
            0,
            'active'
        ) RETURNING * INTO v_conv;
    END IF;

    RETURN to_jsonb(v_conv);
END;
$$;

-- 5.2 SEND USOLVE MESSAGE
CREATE OR REPLACE FUNCTION public.send_usolve_message(
    p_conversation_id UUID,
    p_sender_id UUID,
    p_content TEXT,
    p_message_type TEXT DEFAULT 'text',
    p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_conv RECORD;
    v_sender_type TEXT;
    v_msg RECORD;
    v_preview TEXT;
    v_is_admin BOOLEAN;
BEGIN
    -- 1. Lock and verify conversation
    SELECT * INTO v_conv
    FROM public.conversations
    WHERE id = p_conversation_id;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Conversation not found.');
    END IF;

    -- 2. Determine sender type and authorization
    v_is_admin := public.is_super_admin(p_sender_id) 
               OR public.has_permission(p_sender_id, 'messaging.send_admin') 
               OR public.has_permission(p_sender_id, 'messaging.view_all');

    IF v_is_admin THEN
        v_sender_type := 'admin';
    ELSIF v_conv.associate_id = p_sender_id THEN
        v_sender_type := 'associate';
    ELSE
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized to post messages to this conversation.');
    END IF;

    -- 3. Create message preview (truncate if necessary)
    v_preview := substring(p_content from 1 for 100);

    -- 4. Insert message
    INSERT INTO public.messages (
        conversation_id,
        sender_id,
        sender_type,
        content,
        message_type,
        metadata,
        is_read,
        created_at
    ) VALUES (
        p_conversation_id,
        p_sender_id,
        v_sender_type,
        p_content,
        p_message_type,
        p_metadata,
        false,
        timezone('utc'::text, now())
    ) RETURNING * INTO v_msg;

    -- 5. Update conversation status and unread counters
    IF v_sender_type = 'associate' THEN
        UPDATE public.conversations
        SET last_message_at = timezone('utc'::text, now()),
            last_message_preview = v_preview,
            admin_unread_count = admin_unread_count + 1,
            updated_at = timezone('utc'::text, now())
        WHERE id = p_conversation_id;
    ELSE
        UPDATE public.conversations
        SET last_message_at = timezone('utc'::text, now()),
            last_message_preview = v_preview,
            associate_unread_count = associate_unread_count + 1,
            updated_at = timezone('utc'::text, now())
        WHERE id = p_conversation_id;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'message_id', v_msg.id,
        'created_at', v_msg.created_at,
        'sender_type', v_sender_type
    );
END;
$$;

-- 5.3 MARK CONVERSATION AS READ
CREATE OR REPLACE FUNCTION public.mark_conversation_read(
    p_conversation_id UUID,
    p_user_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_conv RECORD;
    v_is_admin BOOLEAN;
BEGIN
    SELECT * INTO v_conv
    FROM public.conversations
    WHERE id = p_conversation_id;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Conversation not found.');
    END IF;

    v_is_admin := public.is_super_admin(p_user_id) OR public.has_permission(p_user_id, 'messaging.view_all');

    IF v_is_admin THEN
        UPDATE public.messages
        SET is_read = true,
            read_at = timezone('utc'::text, now())
        WHERE conversation_id = p_conversation_id
          AND sender_type = 'associate'
          AND is_read = false;

        UPDATE public.conversations
        SET admin_unread_count = 0,
            updated_at = timezone('utc'::text, now())
        WHERE id = p_conversation_id;
    ELSIF v_conv.associate_id = p_user_id THEN
        UPDATE public.messages
        SET is_read = true,
            read_at = timezone('utc'::text, now())
        WHERE conversation_id = p_conversation_id
          AND sender_type IN ('admin', 'system')
          AND is_read = false;

        UPDATE public.conversations
        SET associate_unread_count = 0,
            updated_at = timezone('utc'::text, now())
        WHERE id = p_conversation_id;
    END IF;

    RETURN jsonb_build_object('success', true);
END;
$$;

-- 6. PERMISSIONS & ROLE ASSIGNMENTS
INSERT INTO public.permissions (permission_key, name, description)
VALUES
    ('messaging.view_all', 'View All Messages', 'View all associate private conversation channels.'),
    ('messaging.send_admin', 'Send Admin Messages', 'Participate and reply in associate communication channels as USolve.')
ON CONFLICT (permission_key) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

-- Grant permissions to Super Admin and Admin
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug IN ('super_admin', 'admin')
  AND p.permission_key IN ('messaging.view_all', 'messaging.send_admin')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 7. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quick_message_templates ENABLE ROW LEVEL SECURITY;

-- Conversations RLS
DROP POLICY IF EXISTS "conversations_associate_read" ON public.conversations;
CREATE POLICY "conversations_associate_read"
    ON public.conversations FOR SELECT
    TO authenticated
    USING (
        associate_id = auth.uid()
        OR public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'messaging.view_all')
    );

DROP POLICY IF EXISTS "conversations_admin_manage" ON public.conversations;
CREATE POLICY "conversations_admin_manage"
    ON public.conversations FOR ALL
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'messaging.view_all')
    )
    WITH CHECK (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'messaging.view_all')
    );

-- Messages RLS
DROP POLICY IF EXISTS "messages_read" ON public.messages;
CREATE POLICY "messages_read"
    ON public.messages FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = public.messages.conversation_id
              AND (
                  c.associate_id = auth.uid()
                  OR public.is_super_admin(auth.uid())
                  OR public.has_permission(auth.uid(), 'messaging.view_all')
              )
        )
    );

DROP POLICY IF EXISTS "messages_insert" ON public.messages;
CREATE POLICY "messages_insert"
    ON public.messages FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = public.messages.conversation_id
              AND (
                  c.associate_id = auth.uid()
                  OR public.is_super_admin(auth.uid())
                  OR public.has_permission(auth.uid(), 'messaging.send_admin')
              )
        )
    );

-- Attachments RLS
DROP POLICY IF EXISTS "message_attachments_read" ON public.message_attachments;
CREATE POLICY "message_attachments_read"
    ON public.message_attachments FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.messages m
            JOIN public.conversations c ON m.conversation_id = c.id
            WHERE m.id = public.message_attachments.message_id
              AND (
                  c.associate_id = auth.uid()
                  OR public.is_super_admin(auth.uid())
                  OR public.has_permission(auth.uid(), 'messaging.view_all')
              )
        )
    );

DROP POLICY IF EXISTS "message_attachments_insert" ON public.message_attachments;
CREATE POLICY "message_attachments_insert"
    ON public.message_attachments FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.messages m
            JOIN public.conversations c ON m.conversation_id = c.id
            WHERE m.id = public.message_attachments.message_id
              AND (
                  c.associate_id = auth.uid()
                  OR public.is_super_admin(auth.uid())
                  OR public.has_permission(auth.uid(), 'messaging.send_admin')
              )
        )
    );

-- Quick Templates RLS
DROP POLICY IF EXISTS "templates_read_active" ON public.quick_message_templates;
CREATE POLICY "templates_read_active"
    ON public.quick_message_templates FOR SELECT
    TO authenticated
    USING (
        is_active = true
        OR public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'messaging.view_all')
    );

DROP POLICY IF EXISTS "templates_admin_manage" ON public.quick_message_templates;
CREATE POLICY "templates_admin_manage"
    ON public.quick_message_templates FOR ALL
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'messaging.view_all')
    )
    WITH CHECK (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'messaging.view_all')
    );

-- 8. EXPLICIT GRANTS
GRANT EXECUTE ON FUNCTION public.get_or_create_associate_conversation(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.send_usolve_message(UUID, UUID, TEXT, TEXT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_conversation_read(UUID, UUID) TO authenticated;

-- Storage RLS Policies
DROP POLICY IF EXISTS "message_attachments_storage_upload" ON storage.objects;
CREATE POLICY "message_attachments_storage_upload" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'message-attachments');

DROP POLICY IF EXISTS "message_attachments_storage_select" ON storage.objects;
CREATE POLICY "message_attachments_storage_select" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'message-attachments');
