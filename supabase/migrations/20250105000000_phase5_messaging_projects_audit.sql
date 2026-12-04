-- ==============================================================================
-- USOLVE GROWTH PLATFORM — PHASE 5 DATABASE MIGRATION
-- Migration: 20250105000000_phase5_messaging_projects_audit.sql
-- Modules: USolve Connect (Messaging), Project Management, Central Audit Logs
-- Standards: Additive, Idempotent, Strict PostgreSQL RLS, Explicit Column Scoping
-- ==============================================================================

-- ==============================================================================
-- 1. SEQUENCES & NUMBER GENERATORS
-- ==============================================================================

-- Project sequential number generator (USV-PRJ-YYYY-000001)
CREATE SEQUENCE IF NOT EXISTS public.project_number_seq START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION public.generate_project_number()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_val INT;
BEGIN
    v_val := nextval('public.project_number_seq');
    RETURN 'USV-PRJ-' || v_year || '-' || LPAD(v_val::TEXT, 6, '0');
END;
$$;

-- Task sequential number generator (USV-TSK-YYYY-000001)
CREATE SEQUENCE IF NOT EXISTS public.task_number_seq START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION public.generate_task_number()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_val INT;
BEGIN
    v_val := nextval('public.task_number_seq');
    RETURN 'USV-TSK-' || v_year || '-' || LPAD(v_val::TEXT, 6, '0');
END;
$$;

-- ==============================================================================
-- 2. USOLVE CONNECT: PRIVATE MESSAGING SYSTEM
-- ==============================================================================

-- 1-to-1 Conversation Thread between Associate and USolve Admin Team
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

-- Messages Table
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

-- Message Attachments Table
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

-- Message Attachments Storage Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('message-attachments', 'message-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- Admin Predefined Quick Message Templates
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

-- ==============================================================================
-- 3. PROJECT MANAGEMENT SYSTEM
-- ==============================================================================

-- Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_number TEXT UNIQUE NOT NULL DEFAULT public.generate_project_number(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    description TEXT,
    scope_of_work TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN (
        'not_started',
        'planning',
        'in_progress',
        'client_review',
        'revision',
        'on_hold',
        'completed',
        'cancelled'
    )),
    project_manager_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    start_date DATE,
    expected_completion_date DATE,
    actual_completion_date DATE,
    associate_visible BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_projects_client ON public.projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_pm ON public.projects(project_manager_id);

-- Project Services Link Table
CREATE TABLE IF NOT EXISTS public.project_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_project_service UNIQUE (project_id, service_id)
);

CREATE INDEX IF NOT EXISTS idx_project_services_proj ON public.project_services(project_id);

-- Project Members Table (Team Assignments)
CREATE TABLE IF NOT EXISTS public.project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    role_in_project TEXT NOT NULL CHECK (role_in_project IN (
        'project_manager',
        'lead_developer',
        'developer',
        'designer',
        'content_creator',
        'marketer',
        'qa_specialist'
    )),
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    CONSTRAINT uq_project_member UNIQUE (project_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_project_members_proj ON public.project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_project_members_user ON public.project_members(user_id);

-- Project Milestones Table
CREATE TABLE IF NOT EXISTS public.project_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    start_date DATE,
    due_date DATE,
    completion_date DATE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')),
    display_order INT NOT NULL DEFAULT 0,
    responsible_member_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_milestones_proj ON public.project_milestones(project_id, display_order);

-- Project Tasks Table
CREATE TABLE IF NOT EXISTS public.project_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_number TEXT UNIQUE NOT NULL DEFAULT public.generate_task_number(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    milestone_id UUID REFERENCES public.project_milestones(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'completed', 'blocked')),
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    due_date DATE,
    completed_at TIMESTAMPTZ,
    internal_notes TEXT,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_tasks_proj ON public.project_tasks(project_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned ON public.project_tasks(assigned_to, status);
CREATE INDEX IF NOT EXISTS idx_tasks_milestone ON public.project_tasks(milestone_id);

-- Project Activity Logs Table
CREATE TABLE IF NOT EXISTS public.project_activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action_type TEXT NOT NULL CHECK (action_type IN (
        'created',
        'status_change',
        'member_assigned',
        'milestone_completed',
        'task_updated',
        'note_added'
    )),
    description TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_project_activity_proj ON public.project_activity_logs(project_id, created_at DESC);

-- ==============================================================================
-- 4. CENTRAL AUDIT LOGS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    actor_role TEXT,
    actor_email TEXT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL CHECK (entity_type IN (
        'recruitment',
        'employee',
        'crm',
        'finance',
        'messaging',
        'project',
        'system'
    )),
    entity_id TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address TEXT,
    status TEXT NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'failure')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- ==============================================================================
-- 5. ATOMIC STORED PROCEDURES
-- ==============================================================================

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

-- 5.2 ATOMIC MESSAGE SENDING & UNREAD COUNTER INCREMENT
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
    v_is_admin := public.is_super_admin(p_sender_id) OR public.has_permission(p_sender_id, 'messaging.send_admin') OR public.has_permission(p_sender_id, 'messaging.view_all');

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
        -- Associate sent message -> Admin unread count increments
        UPDATE public.conversations
        SET last_message_at = timezone('utc'::text, now()),
            last_message_preview = v_preview,
            admin_unread_count = admin_unread_count + 1,
            updated_at = timezone('utc'::text, now())
        WHERE id = p_conversation_id;
    ELSE
        -- Admin sent message -> Associate unread count increments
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
        -- Mark associate messages as read by admin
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
        -- Mark admin messages as read by associate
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

-- 5.4 ATOMIC AUDIT LOGGER FUNCTION
CREATE OR REPLACE FUNCTION public.log_audit_event(
    p_actor_id UUID,
    p_action TEXT,
    p_entity_type TEXT,
    p_entity_id TEXT DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}'::jsonb,
    p_status TEXT DEFAULT 'success',
    p_actor_role TEXT DEFAULT NULL,
    p_actor_email TEXT DEFAULT NULL,
    p_ip_address TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_log_id UUID;
    v_role TEXT := p_actor_role;
    v_email TEXT := p_actor_email;
BEGIN
    -- Look up role/email if not provided
    IF v_email IS NULL AND p_actor_id IS NOT NULL THEN
        SELECT email INTO v_email FROM auth.users WHERE id = p_actor_id;
    END IF;

    IF v_role IS NULL AND p_actor_id IS NOT NULL THEN
        SELECT r.name INTO v_role
        FROM public.roles r
        JOIN public.user_roles ur ON r.id = ur.role_id
        WHERE ur.user_id = p_actor_id
        LIMIT 1;
    END IF;

    INSERT INTO public.audit_logs (
        actor_id,
        actor_role,
        actor_email,
        action,
        entity_type,
        entity_id,
        metadata,
        ip_address,
        status,
        created_at
    ) VALUES (
        p_actor_id,
        COALESCE(v_role, 'authenticated'),
        v_email,
        p_action,
        p_entity_type,
        p_entity_id,
        p_metadata,
        p_ip_address,
        p_status,
        timezone('utc'::text, now())
    ) RETURNING id INTO v_log_id;

    RETURN v_log_id;
END;
$$;

-- ==============================================================================
-- 6. PERMISSIONS & ROLE ASSIGNMENTS
-- ==============================================================================

-- Insert Phase 5 System Permissions
INSERT INTO public.permissions (permission_key, name, description)
VALUES
    ('messaging.view_all', 'View All Messages', 'View all associate private conversation channels.'),
    ('messaging.send_admin', 'Send Admin Messages', 'Participate and reply in associate communication channels as USolve.'),
    ('projects.view', 'View Projects', 'View internal engineering and digital marketing client projects.'),
    ('projects.manage', 'Manage Projects', 'Create, update, and change delivery milestones and project statuses.'),
    ('projects.assign', 'Assign Team Members', 'Assign project managers, developers, and designers to projects and tasks.'),
    ('analytics.view', 'View Executive Analytics', 'Access consolidated operational reports and business intelligence.'),
    ('audit.view', 'View Audit Logs', 'Access immutable platform security audit logs and telemetry.')
ON CONFLICT (permission_key) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

-- Dynamic Assignment to Super Admin
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
    r.id,
    p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug = 'super_admin'
  AND p.permission_key IN (
      'messaging.view_all', 'messaging.send_admin',
      'projects.view', 'projects.manage', 'projects.assign',
      'analytics.view', 'audit.view'
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Dynamic Assignment to Admin role
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
    r.id,
    p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug = 'admin'
  AND p.permission_key IN (
      'messaging.view_all', 'messaging.send_admin',
      'projects.view', 'projects.manage', 'projects.assign',
      'analytics.view', 'audit.view'
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;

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

-- ==============================================================================
-- 7. ROW-LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS across all Phase 5 tables
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quick_message_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 7.1 CONVERSATIONS POLICIES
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

-- 7.2 MESSAGES POLICIES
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

-- 7.3 MESSAGE ATTACHMENTS POLICIES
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

-- 7.4 QUICK MESSAGE TEMPLATES POLICIES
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

-- 7.5 PROJECTS POLICIES
-- Admin/Team Members can view all internal projects; Associate can ONLY view high-level project metadata if associate_visible = true AND referred by associate
DROP POLICY IF EXISTS "projects_select" ON public.projects;
CREATE POLICY "projects_select"
    ON public.projects FOR SELECT
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
        OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = public.projects.id AND pm.user_id = auth.uid()
        )
        OR (
            associate_visible = true
            AND EXISTS (
                SELECT 1 FROM public.clients c
                WHERE c.id = public.projects.client_id AND c.referrer_id = auth.uid()
            )
        )
    );

DROP POLICY IF EXISTS "projects_admin_manage" ON public.projects;
CREATE POLICY "projects_admin_manage"
    ON public.projects FOR ALL
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    )
    WITH CHECK (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    );

-- 7.6 PROJECT SERVICES POLICIES
DROP POLICY IF EXISTS "project_services_select" ON public.project_services;
CREATE POLICY "project_services_select"
    ON public.project_services FOR SELECT
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
        OR EXISTS (
            SELECT 1 FROM public.projects p
            WHERE p.id = public.project_services.project_id
              AND (
                  EXISTS (SELECT 1 FROM public.project_members pm WHERE pm.project_id = p.id AND pm.user_id = auth.uid())
                  OR (
                      p.associate_visible = true
                      AND EXISTS (SELECT 1 FROM public.clients c WHERE c.id = p.client_id AND c.referrer_id = auth.uid())
                  )
              )
        )
    );

DROP POLICY IF EXISTS "project_services_admin_manage" ON public.project_services;
CREATE POLICY "project_services_admin_manage"
    ON public.project_services FOR ALL
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    )
    WITH CHECK (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    );

-- 7.7 PROJECT MEMBERS POLICIES (INTERNAL TEAM ONLY — ASSOCIATES NEVER SEE TEAM ASSIGNMENTS)
DROP POLICY IF EXISTS "project_members_select" ON public.project_members;
CREATE POLICY "project_members_select"
    ON public.project_members FOR SELECT
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
        OR user_id = auth.uid()
    );

DROP POLICY IF EXISTS "project_members_admin_manage" ON public.project_members;
CREATE POLICY "project_members_admin_manage"
    ON public.project_members FOR ALL
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.assign')
    )
    WITH CHECK (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.assign')
    );

-- 7.8 PROJECT MILESTONES POLICIES
DROP POLICY IF EXISTS "project_milestones_select" ON public.project_milestones;
CREATE POLICY "project_milestones_select"
    ON public.project_milestones FOR SELECT
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
        OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = public.project_milestones.project_id AND pm.user_id = auth.uid()
        )
        OR EXISTS (
            SELECT 1 FROM public.projects p
            WHERE p.id = public.project_milestones.project_id
              AND p.associate_visible = true
              AND EXISTS (SELECT 1 FROM public.clients c WHERE c.id = p.client_id AND c.referrer_id = auth.uid())
        )
    );

DROP POLICY IF EXISTS "project_milestones_admin_manage" ON public.project_milestones;
CREATE POLICY "project_milestones_admin_manage"
    ON public.project_milestones FOR ALL
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    )
    WITH CHECK (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    );

-- 7.9 PROJECT TASKS POLICIES (STRICTLY INTERNAL TEAM — NEVER EXPOSE TASKS TO ASSOCIATES)
DROP POLICY IF EXISTS "project_tasks_select" ON public.project_tasks;
CREATE POLICY "project_tasks_select"
    ON public.project_tasks FOR SELECT
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
        OR assigned_to = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = public.project_tasks.project_id AND pm.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "project_tasks_admin_manage" ON public.project_tasks;
CREATE POLICY "project_tasks_admin_manage"
    ON public.project_tasks FOR ALL
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
        OR assigned_to = auth.uid()
    )
    WITH CHECK (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
        OR assigned_to = auth.uid()
    );

-- 7.10 PROJECT ACTIVITY LOGS POLICIES
DROP POLICY IF EXISTS "project_activity_select" ON public.project_activity_logs;
CREATE POLICY "project_activity_select"
    ON public.project_activity_logs FOR SELECT
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
        OR EXISTS (
            SELECT 1 FROM public.project_members pm
            WHERE pm.project_id = public.project_activity_logs.project_id AND pm.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "project_activity_insert" ON public.project_activity_logs;
CREATE POLICY "project_activity_insert"
    ON public.project_activity_logs FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

-- 7.11 AUDIT LOGS POLICIES (IMMUTABLE TELEMETRY — ADMIN READ-ONLY)
DROP POLICY IF EXISTS "audit_logs_select" ON public.audit_logs;
CREATE POLICY "audit_logs_select"
    ON public.audit_logs FOR SELECT
    TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'audit.view')
    );

DROP POLICY IF EXISTS "audit_logs_insert" ON public.audit_logs;
CREATE POLICY "audit_logs_insert"
    ON public.audit_logs FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

-- ==============================================================================
-- 8. EXPLICIT EXECUTE PRIVILEGES & STORAGE POLICIES
-- ==============================================================================
GRANT EXECUTE ON FUNCTION public.get_or_create_associate_conversation(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.send_usolve_message(UUID, UUID, TEXT, TEXT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_conversation_read(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_audit_event(UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT) TO authenticated;

-- Message Attachments Storage Bucket & Policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('message-attachments', 'message-attachments', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "message_attachments_storage_upload" ON storage.objects;
CREATE POLICY "message_attachments_storage_upload" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'message-attachments');

DROP POLICY IF EXISTS "message_attachments_storage_select" ON storage.objects;
CREATE POLICY "message_attachments_storage_select" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'message-attachments');
