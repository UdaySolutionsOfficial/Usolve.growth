-- ==============================================================================
-- USOLVE GROWTH PLATFORM — MIGRATION 20250103000000
-- Phase 3: Employee Portal, Prospect Management, Client CRM, Services & Pricing
-- Target: Supabase PostgreSQL (Mumbai ap-south-1)
-- ==============================================================================

-- 1. SEQUENCES & ATOMIC IDENTIFIERS
CREATE SEQUENCE IF NOT EXISTS public.prospect_number_seq START 1;
CREATE SEQUENCE IF NOT EXISTS public.referral_number_seq START 1;
CREATE SEQUENCE IF NOT EXISTS public.client_id_seq START 1;

-- Identifier generation functions
CREATE OR REPLACE FUNCTION public.generate_prospect_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.prospect_number_seq');
BEGIN
    RETURN 'USV-LEAD-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_referral_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.referral_number_seq');
BEGIN
    RETURN 'USV-REF-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_client_id()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.client_id_seq');
BEGIN
    RETURN 'USV-CL-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

-- ==============================================================================
-- 2. SERVICES & DYNAMIC PRICING TABLES
-- ==============================================================================

-- 2.1 SERVICES CATALOGUE
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('web', 'software', 'marketing', 'content', 'mobile', 'enterprise')),
    short_description TEXT NOT NULL,
    full_description TEXT,
    deliverables TEXT[] DEFAULT '{}',
    icon_name TEXT DEFAULT 'Layers',
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2.2 PRICING TIERS
CREATE TABLE IF NOT EXISTS public.pricing_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    is_custom_quote BOOLEAN NOT NULL DEFAULT false,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2.3 SERVICE TIER PRICING MATRIX
CREATE TABLE IF NOT EXISTS public.service_tier_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    tier_id UUID NOT NULL REFERENCES public.pricing_tiers(id) ON DELETE CASCADE,
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    amount NUMERIC(12, 2),
    custom_quote_label TEXT DEFAULT 'Custom quotation — Contact USolve for estimate',
    deliverables_override TEXT[] DEFAULT NULL,
    notes TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_service_tier_currency UNIQUE (service_id, tier_id, currency)
);

-- ==============================================================================
-- 3. PROSPECTS & REFERRAL MANAGEMENT
-- ==============================================================================

-- 3.1 PROSPECTS TABLE
CREATE TABLE IF NOT EXISTS public.prospects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prospect_number TEXT UNIQUE NOT NULL DEFAULT public.generate_prospect_number(),
    referral_number TEXT UNIQUE,
    referrer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    referrer_team_member_id UUID REFERENCES public.team_members(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    company_name TEXT,
    email TEXT,
    normalized_email TEXT,
    phone TEXT NOT NULL,
    normalized_phone TEXT NOT NULL,
    country_code TEXT NOT NULL DEFAULT '+91',
    country TEXT NOT NULL DEFAULT 'India',
    city TEXT,
    requirement_description TEXT NOT NULL,
    business_objective TEXT,
    preferred_contact_time TEXT,
    estimated_budget_range TEXT,
    additional_notes TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
        'draft',
        'submitted',
        'under_review',
        'contacting_client',
        'meeting_scheduled',
        'proposal_in_progress',
        'negotiation',
        'approved',
        'rejected',
        'lost',
        'duplicate'
    )),
    is_forwarded BOOLEAN NOT NULL DEFAULT false,
    forwarded_at TIMESTAMPTZ,
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3.2 PROSPECT REQUESTED SERVICES
CREATE TABLE IF NOT EXISTS public.prospect_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prospect_id UUID NOT NULL REFERENCES public.prospects(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_prospect_service UNIQUE (prospect_id, service_id)
);

-- 3.3 REFERRAL AUDIT TIMELINE
CREATE TABLE IF NOT EXISTS public.referral_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prospect_id UUID NOT NULL REFERENCES public.prospects(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    previous_status TEXT,
    new_status TEXT,
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    actor_role TEXT,
    public_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3.4 CRM INTERNAL NOTES (STRICTLY ADMIN ONLY)
CREATE TABLE IF NOT EXISTS public.crm_internal_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prospect_id UUID NOT NULL REFERENCES public.prospects(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    author_name TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 4. CLIENT CONVERSION & COMMERCIAL DETAILS (CRM)
-- ==============================================================================

-- 4.1 CLIENTS TABLE (Central Approved Client Records)
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id TEXT UNIQUE NOT NULL DEFAULT public.generate_client_id(),
    original_prospect_id UUID REFERENCES public.prospects(id) ON DELETE SET NULL,
    referrer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    referrer_team_member_id UUID REFERENCES public.team_members(id) ON DELETE SET NULL,
    client_name TEXT NOT NULL,
    company_name TEXT,
    email TEXT,
    phone TEXT NOT NULL,
    normalized_phone TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'India',
    city TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'churned', 'on_hold')),
    approved_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_account_manager UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4.2 CLIENT SERVICES (Multi-service per client)
CREATE TABLE IF NOT EXISTS public.client_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'delivered', 'paused', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_client_service UNIQUE (client_id, service_id)
);

-- 4.3 CLIENT COMMERCIAL DETAILS (STRICT PRIVACY BOUNDARY — ZERO ASSOCIATE ACCESS)
CREATE TABLE IF NOT EXISTS public.client_commercials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID UNIQUE NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    estimated_project_value NUMERIC(14, 2),
    proposed_contract_amount NUMERIC(14, 2),
    agreed_project_amount NUMERIC(14, 2),
    confidential_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4.4 CLIENT MEETINGS
CREATE TABLE IF NOT EXISTS public.crm_meetings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prospect_id UUID NOT NULL REFERENCES public.prospects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    meeting_date TIMESTAMPTZ NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    meeting_mode TEXT NOT NULL CHECK (meeting_mode IN ('google_meet', 'zoom', 'phone', 'in_person')),
    meeting_url TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'rescheduled', 'completed', 'cancelled')),
    scheduled_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    associate_visible_notes TEXT,
    internal_admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 5. NOTIFICATIONS & PROFILE WORKFLOW
-- ==============================================================================

-- 5.1 IN-APP NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('referral_status', 'meeting_scheduled', 'client_approved', 'system', 'profile_update')),
    related_prospect_id UUID REFERENCES public.prospects(id) ON DELETE SET NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5.2 PROFILE CHANGE REQUESTS
CREATE TABLE IF NOT EXISTS public.profile_change_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    requested_full_name TEXT,
    requested_email TEXT,
    requested_phone TEXT,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 6. INDEXES FOR PERFORMANCE & CONCURRENCY
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_services_active ON public.services(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_pricing_tiers_active ON public.pricing_tiers(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_service_tier_prices_lookup ON public.service_tier_prices(service_id, tier_id, currency);

-- Prospect indexes
CREATE INDEX IF NOT EXISTS idx_prospects_referrer ON public.prospects(referrer_id);
CREATE INDEX IF NOT EXISTS idx_prospects_status ON public.prospects(status);
CREATE INDEX IF NOT EXISTS idx_prospects_is_forwarded ON public.prospects(is_forwarded);
CREATE INDEX IF NOT EXISTS idx_prospects_normalized_phone ON public.prospects(normalized_phone);
CREATE INDEX IF NOT EXISTS idx_prospects_normalized_email ON public.prospects(normalized_email);

-- CRM & Client indexes
CREATE INDEX IF NOT EXISTS idx_clients_referrer ON public.clients(referrer_id);
CREATE INDEX IF NOT EXISTS idx_clients_phone ON public.clients(normalized_phone);
CREATE INDEX IF NOT EXISTS idx_crm_meetings_prospect ON public.crm_meetings(prospect_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_id, is_read);
CREATE INDEX IF NOT EXISTS idx_profile_change_user ON public.profile_change_requests(user_id, status);

-- ==============================================================================
-- 7. BUSINESS FUNCTIONS & CONCURRENCY-SAFE LOGIC
-- ==============================================================================

-- 7.1 DUPLICATE PROSPECT COLLISION CHECK
CREATE OR REPLACE FUNCTION public.check_prospect_duplicate(
    p_phone TEXT,
    p_email TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_clean_phone TEXT;
    v_clean_email TEXT;
    v_existing_client_id TEXT;
    v_existing_referral_id TEXT;
BEGIN
    -- Normalize phone: keep digits only
    v_clean_phone := regexp_replace(p_phone, '\D', '', 'g');
    IF p_email IS NOT NULL AND trim(p_email) <> '' THEN
        v_clean_email := lower(trim(p_email));
    ELSE
        v_clean_email := NULL;
    END IF;

    -- Check 1: Existing accepted client
    SELECT client_id INTO v_existing_client_id
    FROM public.clients
    WHERE normalized_phone = v_clean_phone
       OR (v_clean_email IS NOT NULL AND lower(trim(email)) = v_clean_email)
    LIMIT 1;

    IF v_existing_client_id IS NOT NULL THEN
        RETURN jsonb_build_object(
            'is_duplicate', true,
            'message', 'This client has already been registered with USolve. Please try a different prospect.'
        );
    END IF;

    -- Check 2: Active submitted referral (Drafts do NOT lock customer identity)
    SELECT referral_number INTO v_existing_referral_id
    FROM public.prospects
    WHERE is_forwarded = true
      AND status NOT IN ('rejected', 'lost')
      AND (
          normalized_phone = v_clean_phone
          OR (v_clean_email IS NOT NULL AND normalized_email = v_clean_email)
      )
    LIMIT 1;

    IF v_existing_referral_id IS NOT NULL THEN
        RETURN jsonb_build_object(
            'is_duplicate', true,
            'message', 'This client has already been registered with USolve. Please try a different prospect.'
        );
    END IF;

    RETURN jsonb_build_object('is_duplicate', false);
END;
$$;

-- 7.2 ATOMIC FORWARD REFERRAL FUNCTION (RACE-SAFE)
CREATE OR REPLACE FUNCTION public.submit_referral_transaction(
    p_prospect_id UUID,
    p_user_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_prospect RECORD;
    v_dup_check JSONB;
    v_new_ref_num TEXT;
BEGIN
    -- Lock prospect row for update
    SELECT * INTO v_prospect
    FROM public.prospects
    WHERE id = p_prospect_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Prospect not found.');
    END IF;

    -- Ensure caller owns this prospect
    IF v_prospect.referrer_id <> p_user_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: You do not own this prospect.');
    END IF;

    -- Idempotency check: Already forwarded?
    IF v_prospect.is_forwarded THEN
        RETURN jsonb_build_object(
            'success', true,
            'referral_number', v_prospect.referral_number,
            'message', 'Referral has already been officially submitted.'
        );
    END IF;

    -- Duplicate check at execution moment (atomic)
    v_dup_check := public.check_prospect_duplicate(v_prospect.phone, v_prospect.email);
    IF (v_dup_check->>'is_duplicate')::BOOLEAN THEN
        -- Mark as duplicate
        UPDATE public.prospects
        SET status = 'duplicate',
            updated_at = timezone('utc'::text, now())
        WHERE id = p_prospect_id;

        INSERT INTO public.referral_events (prospect_id, event_type, previous_status, new_status, actor_id, actor_role, public_notes)
        VALUES (p_prospect_id, 'collision_detected', v_prospect.status, 'duplicate', p_user_id, 'associate', 'System detected collision with existing client/referral.');

        RETURN jsonb_build_object(
            'success', false,
            'is_duplicate', true,
            'error', v_dup_check->>'message'
        );
    END IF;

    -- Generate referral number
    v_new_ref_num := public.generate_referral_number();

    -- Forward prospect
    UPDATE public.prospects
    SET referral_number = v_new_ref_num,
        is_forwarded = true,
        forwarded_at = timezone('utc'::text, now()),
        status = 'submitted',
        updated_at = timezone('utc'::text, now())
    WHERE id = p_prospect_id;

    -- Log referral event
    INSERT INTO public.referral_events (prospect_id, event_type, previous_status, new_status, actor_id, actor_role, public_notes)
    VALUES (p_prospect_id, 'referral_forwarded', v_prospect.status, 'submitted', p_user_id, 'associate', 'Referral officially forwarded to USolve.');

    -- Create in-app notification for associate
    INSERT INTO public.notifications (recipient_id, title, message, type, related_prospect_id)
    VALUES (
        p_user_id,
        'Referral Forwarded: ' || v_new_ref_num,
        'Your prospect for ' || v_prospect.customer_name || ' was officially forwarded to USolve management.',
        'referral_status',
        p_prospect_id
    );

    RETURN jsonb_build_object(
        'success', true,
        'referral_number', v_new_ref_num,
        'message', 'Prospect successfully forwarded to USolve management.'
    );
END;
$$;

-- 7.3 ATOMIC CLIENT APPROVAL & CONVERSION FUNCTION
CREATE OR REPLACE FUNCTION public.approve_client_transaction(
    p_prospect_id UUID,
    p_admin_id UUID,
    p_currency TEXT DEFAULT 'INR',
    p_agreed_amount NUMERIC DEFAULT NULL,
    p_commercial_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_prospect RECORD;
    v_new_client_id UUID;
    v_client_code TEXT;
    v_clean_phone TEXT;
    r_service RECORD;
BEGIN
    -- Verify admin authorization
    IF NOT (public.is_super_admin(p_admin_id) OR public.has_permission(p_admin_id, 'crm.manage')) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Admin permission required.');
    END IF;

    -- Fetch and lock prospect
    SELECT * INTO v_prospect
    FROM public.prospects
    WHERE id = p_prospect_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Prospect not found.');
    END IF;

    v_clean_phone := regexp_replace(v_prospect.phone, '\D', '', 'g');

    -- Create Client
    v_client_code := public.generate_client_id();
    INSERT INTO public.clients (
        client_id,
        original_prospect_id,
        referrer_id,
        referrer_team_member_id,
        client_name,
        company_name,
        email,
        phone,
        normalized_phone,
        country,
        city,
        status,
        approved_at,
        approved_by
    )
    VALUES (
        v_client_code,
        p_prospect_id,
        v_prospect.referrer_id,
        v_prospect.referrer_team_member_id,
        v_prospect.customer_name,
        v_prospect.company_name,
        v_prospect.email,
        v_prospect.phone,
        v_clean_phone,
        v_prospect.country,
        v_prospect.city,
        'active',
        timezone('utc'::text, now()),
        p_admin_id
    )
    RETURNING id INTO v_new_client_id;

    -- Link client services from prospect_services
    FOR r_service IN SELECT service_id FROM public.prospect_services WHERE prospect_id = p_prospect_id
    LOOP
        INSERT INTO public.client_services (client_id, service_id, status)
        VALUES (v_new_client_id, r_service.service_id, 'in_progress')
        ON CONFLICT (client_id, service_id) DO NOTHING;
    END LOOP;

    -- Save confidential commercial information (Admin only)
    INSERT INTO public.client_commercials (
        client_id,
        currency,
        agreed_project_amount,
        confidential_notes
    )
    VALUES (
        v_new_client_id,
        p_currency,
        p_agreed_amount,
        p_commercial_notes
    );

    -- Update prospect status to approved
    UPDATE public.prospects
    SET status = 'approved',
        reviewed_at = timezone('utc'::text, now()),
        reviewed_by = p_admin_id,
        updated_at = timezone('utc'::text, now())
    WHERE id = p_prospect_id;

    -- Log referral event
    INSERT INTO public.referral_events (prospect_id, event_type, previous_status, new_status, actor_id, actor_role, public_notes)
    VALUES (p_prospect_id, 'client_approved', v_prospect.status, 'approved', p_admin_id, 'admin', 'Prospect officially approved as an active USolve client.');

    -- Notify associate
    INSERT INTO public.notifications (recipient_id, title, message, type, related_prospect_id)
    VALUES (
        v_prospect.referrer_id,
        'Client Approved! (' || v_client_code || ')',
        'Great news! Your referred client ' || v_prospect.customer_name || ' was officially approved.',
        'client_approved',
        p_prospect_id
    );

    RETURN jsonb_build_object(
        'success', true,
        'client_id', v_client_code,
        'message', 'Client successfully created and referral approved.'
    );
END;
$$;

-- ==============================================================================
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_tier_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospect_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_internal_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_commercials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_change_requests ENABLE ROW LEVEL SECURITY;

-- 8.1 SERVICES POLICIES
-- Public and authenticated can view active services
DROP POLICY IF EXISTS "services_read_active" ON public.services;
CREATE POLICY "services_read_active"
    ON public.services FOR SELECT
    TO anon, authenticated
    USING (is_active = true OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'services.manage'));

-- Admin manage services
DROP POLICY IF EXISTS "services_admin_manage" ON public.services;
CREATE POLICY "services_admin_manage"
    ON public.services FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'services.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'services.manage'));

-- 8.2 PRICING TIERS POLICIES
DROP POLICY IF EXISTS "pricing_tiers_read_active" ON public.pricing_tiers;
CREATE POLICY "pricing_tiers_read_active"
    ON public.pricing_tiers FOR SELECT
    TO anon, authenticated
    USING (is_active = true OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'pricing.manage'));

DROP POLICY IF EXISTS "pricing_tiers_admin_manage" ON public.pricing_tiers;
CREATE POLICY "pricing_tiers_admin_manage"
    ON public.pricing_tiers FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'pricing.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'pricing.manage'));

-- 8.3 SERVICE TIER PRICES POLICIES
DROP POLICY IF EXISTS "service_tier_prices_read" ON public.service_tier_prices;
CREATE POLICY "service_tier_prices_read"
    ON public.service_tier_prices FOR SELECT
    TO anon, authenticated
    USING (is_active = true OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'pricing.manage'));

DROP POLICY IF EXISTS "service_tier_prices_admin_manage" ON public.service_tier_prices;
CREATE POLICY "service_tier_prices_admin_manage"
    ON public.service_tier_prices FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'pricing.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'pricing.manage'));

-- 8.4 PROSPECTS POLICIES (Strict Associate Isolation)
DROP POLICY IF EXISTS "prospects_associate_select" ON public.prospects;
CREATE POLICY "prospects_associate_select"
    ON public.prospects FOR SELECT
    TO authenticated
    USING (
        referrer_id = auth.uid()
        OR public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'crm.view')
    );

DROP POLICY IF EXISTS "prospects_associate_insert" ON public.prospects;
CREATE POLICY "prospects_associate_insert"
    ON public.prospects FOR INSERT
    TO authenticated
    WITH CHECK (referrer_id = auth.uid());

DROP POLICY IF EXISTS "prospects_associate_update_draft" ON public.prospects;
CREATE POLICY "prospects_associate_update_draft"
    ON public.prospects FOR UPDATE
    TO authenticated
    USING (
        (referrer_id = auth.uid() AND is_forwarded = false)
        OR public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'crm.manage')
    )
    WITH CHECK (
        (referrer_id = auth.uid() AND is_forwarded = false)
        OR public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'crm.manage')
    );

DROP POLICY IF EXISTS "prospects_admin_delete" ON public.prospects;
CREATE POLICY "prospects_admin_delete"
    ON public.prospects FOR DELETE
    TO authenticated
    USING (public.is_super_admin(auth.uid()));

-- 8.5 PROSPECT SERVICES POLICIES
DROP POLICY IF EXISTS "prospect_services_select" ON public.prospect_services;
CREATE POLICY "prospect_services_select"
    ON public.prospect_services FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.prospects p
            WHERE p.id = public.prospect_services.prospect_id
              AND (p.referrer_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.view'))
        )
    );

DROP POLICY IF EXISTS "prospect_services_manage" ON public.prospect_services;
CREATE POLICY "prospect_services_manage"
    ON public.prospect_services FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.prospects p
            WHERE p.id = public.prospect_services.prospect_id
              AND ((p.referrer_id = auth.uid() AND p.is_forwarded = false) OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'))
        )
    );

-- 8.6 REFERRAL EVENTS (Timeline)
DROP POLICY IF EXISTS "referral_events_select" ON public.referral_events;
CREATE POLICY "referral_events_select"
    ON public.referral_events FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.prospects p
            WHERE p.id = public.referral_events.prospect_id
              AND (p.referrer_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.view'))
        )
    );

DROP POLICY IF EXISTS "referral_events_insert" ON public.referral_events;
CREATE POLICY "referral_events_insert"
    ON public.referral_events FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

-- 8.7 CRM INTERNAL NOTES (STRICT PRIVACY — ADMIN ONLY)
DROP POLICY IF EXISTS "crm_internal_notes_admin_all" ON public.crm_internal_notes;
CREATE POLICY "crm_internal_notes_admin_all"
    ON public.crm_internal_notes FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'));

-- 8.8 CLIENTS TABLE POLICIES
DROP POLICY IF EXISTS "clients_select" ON public.clients;
CREATE POLICY "clients_select"
    ON public.clients FOR SELECT
    TO authenticated
    USING (
        referrer_id = auth.uid()
        OR public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'crm.view')
    );

DROP POLICY IF EXISTS "clients_admin_manage" ON public.clients;
CREATE POLICY "clients_admin_manage"
    ON public.clients FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'));

-- 8.9 CLIENT SERVICES
DROP POLICY IF EXISTS "client_services_select" ON public.client_services;
CREATE POLICY "client_services_select"
    ON public.client_services FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.clients c
            WHERE c.id = public.client_services.client_id
              AND (c.referrer_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.view'))
        )
    );

DROP POLICY IF EXISTS "client_services_admin_manage" ON public.client_services;
CREATE POLICY "client_services_admin_manage"
    ON public.client_services FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'));

-- 8.10 CLIENT COMMERCIAL DETAILS (STRICT PRIVACY — NEVER EXPOSE TO ASSOCIATES)
DROP POLICY IF EXISTS "client_commercials_admin_only" ON public.client_commercials;
CREATE POLICY "client_commercials_admin_only"
    ON public.client_commercials FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.commercials'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.commercials'));

-- 8.11 CRM MEETINGS POLICIES
DROP POLICY IF EXISTS "crm_meetings_select" ON public.crm_meetings;
CREATE POLICY "crm_meetings_select"
    ON public.crm_meetings FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.prospects p
            WHERE p.id = public.crm_meetings.prospect_id
              AND (p.referrer_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.view'))
        )
    );

DROP POLICY IF EXISTS "crm_meetings_admin_manage" ON public.crm_meetings;
CREATE POLICY "crm_meetings_admin_manage"
    ON public.crm_meetings FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'crm.manage'));

-- 8.12 NOTIFICATIONS POLICIES
DROP POLICY IF EXISTS "notifications_user_all" ON public.notifications;
CREATE POLICY "notifications_user_all"
    ON public.notifications FOR ALL
    TO authenticated
    USING (recipient_id = auth.uid())
    WITH CHECK (recipient_id = auth.uid());

-- 8.13 PROFILE CHANGE REQUESTS
DROP POLICY IF EXISTS "profile_change_user_select" ON public.profile_change_requests;
CREATE POLICY "profile_change_user_select"
    ON public.profile_change_requests FOR SELECT
    TO authenticated
    USING (user_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'employees.edit'));

DROP POLICY IF EXISTS "profile_change_user_insert" ON public.profile_change_requests;
CREATE POLICY "profile_change_user_insert"
    ON public.profile_change_requests FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "profile_change_admin_manage" ON public.profile_change_requests;
CREATE POLICY "profile_change_admin_manage"
    ON public.profile_change_requests FOR UPDATE
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'employees.edit'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'employees.edit'));

-- ==============================================================================
-- 9. SEED PHASE 3 PERMISSIONS & CATALOGUE
-- ==============================================================================

-- 9.1 NEW PERMISSIONS
INSERT INTO public.permissions (permission_key, name, description)
VALUES
    ('prospects.view_own', 'View Own Prospects', 'Associate access to browse submitted and draft prospects.'),
    ('prospects.create', 'Create Prospects', 'Create and save client prospect drafts.'),
    ('prospects.submit', 'Submit Referrals', 'Officially forward prospects to USolve management.'),
    ('crm.view', 'View CRM Referrals', 'Admin view of all forwarded client referrals.'),
    ('crm.manage', 'Manage CRM Pipeline', 'Update referral stages, meetings, and approval.'),
    ('crm.commercials', 'View Confidential Commercials', 'Access sensitive contract values and project budgets.'),
    ('services.manage', 'Manage Services Catalogue', 'Add, modify, and reorder company services.'),
    ('pricing.manage', 'Manage Dynamic Pricing', 'Configure package tiers and multi-currency rate cards.')
ON CONFLICT (permission_key) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

-- Link to Super Admin
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
    r.id,
    p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug = 'super_admin'
  AND p.permission_key IN (
    'prospects.view_own', 'prospects.create', 'prospects.submit',
    'crm.view', 'crm.manage', 'crm.commercials',
    'services.manage', 'pricing.manage'
)
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Link Associate permissions to growth_associate role
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
    r.id,
    p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug = 'growth_associate'
  AND p.permission_key IN ('prospects.view_own', 'prospects.create', 'prospects.submit')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 9.2 SEED INITIAL SERVICES
INSERT INTO public.services (id, name, slug, category, short_description, full_description, deliverables, icon_name, display_order)
VALUES
    ('10000000-0000-0000-0000-000000000001', 'Website Development', 'website-development', 'web', 'High-performance responsive business websites, landing pages, and corporate portals.', 'Comprehensive web development using Next.js, Tailwind CSS, and headless architectures with SEO optimization.', ARRAY['Responsive Layout', 'SEO Setup', 'Speed Optimization', 'CMS Integration', 'Analytics Tracking'], 'Globe', 1),
    ('10000000-0000-0000-0000-000000000002', 'Ecommerce Development', 'ecommerce-development', 'web', 'Custom online stores, Shopify configurations, and high-conversion checkout funnels.', 'B2C and B2B eCommerce architectures featuring secure payment gateways, inventory sync, and conversion optimization.', ARRAY['Product Catalogue', 'Payment Gateway', 'Cart & Checkout', 'Order Management', 'Mobile Optimization'], 'ShoppingBag', 2),
    ('10000000-0000-0000-0000-000000000003', 'Web Application Development', 'web-application-development', 'software', 'Scalable SaaS platforms, customer portals, and internal enterprise dashboards.', 'Full-stack cloud applications built with robust PostgreSQL databases, authentication, and real-time synchronization.', ARRAY['Custom Database', 'User Authentication', 'Role-based Access', 'API Integrations', 'Interactive Dashboard'], 'Layout', 3),
    ('10000000-0000-0000-0000-000000000004', 'Custom Software Development', 'custom-software-development', 'software', 'Tailored workflow automation, legacy system modernization, and proprietary tools.', 'End-to-end bespoke software engineering designed specifically around complex client business models and logic.', ARRAY['Architecture Design', 'Custom Logic', 'Data Security', 'Automated Workflows', 'Documentation & Training'], 'Code2', 4),
    ('10000000-0000-0000-0000-000000000005', 'Android App Development', 'android-app-development', 'mobile', 'Native and cross-platform Android mobile applications published to Google Play.', 'Modern Android apps built with Flutter or React Native, focusing on smooth performance and offline-first data.', ARRAY['Play Store Publishing', 'Push Notifications', 'API Integration', 'Offline Support', 'Device Optimization'], 'Smartphone', 5),
    ('10000000-0000-0000-0000-000000000006', 'iOS App Development', 'ios-app-development', 'mobile', 'Premium iOS mobile applications designed for Apple iPhone and iPad devices.', 'Sleek, fluid iOS experiences following Apple Human Interface Guidelines and submitted for App Store review.', ARRAY['App Store Approval', 'Biometric Auth', 'iOS Fluid UX', 'Cloud Sync', 'Push Notifications'], 'Apple', 6),
    ('10000000-0000-0000-0000-000000000007', 'Digital Marketing', 'digital-marketing', 'marketing', 'Data-driven brand growth, search engine marketing, and multi-channel lead funnels.', 'Full-funnel digital strategy encompassing organic search, conversion rate optimization, and brand positioning.', ARRAY['Competitor Audit', 'Lead Funnel Strategy', 'Monthly Growth Reports', 'Brand Messaging', 'Conversion Tracking'], 'TrendingUp', 7),
    ('10000000-0000-0000-0000-000000000008', 'Meta Advertising', 'meta-advertising', 'marketing', 'Targeted Meta (Facebook & Instagram) ad campaigns driving qualified client leads.', 'Laser-targeted advertising campaigns with creative A/B testing, pixel optimization, and lead retargeting.', ARRAY['Audience Research', 'Ad Creatives & Copy', 'Meta Pixel & CAPI', 'A/B Testing', 'ROI Tracking'], 'Megaphone', 8),
    ('10000000-0000-0000-0000-000000000009', 'Content Creation', 'content-creation', 'content', 'Professional social creatives, promotional reels, brand graphics, and copy.', 'Visual and textual content production designed to elevate corporate authority and engagement.', ARRAY['Graphic Design', 'Short-form Video Copy', 'Social Media Bundles', 'Brand Guidelines', 'Asset Kit'], 'FileText', 9),
    ('10000000-0000-0000-0000-000000000010', 'Business Management Systems', 'business-management-systems', 'enterprise', 'Unified CRM, inventory, and operations management software for growing businesses.', 'Custom ERP and operational tools consolidating leads, billing, stock, and staff productivity.', ARRAY['CRM Integration', 'Billing & Invoicing', 'Employee Records', 'Audit Logging', 'Admin Console'], 'Briefcase', 10)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    deliverables = EXCLUDED.deliverables,
    display_order = EXCLUDED.display_order;

-- 9.3 SEED DEFAULT PRICING TIERS
INSERT INTO public.pricing_tiers (id, name, slug, description, is_custom_quote, display_order)
VALUES
    ('20000000-0000-0000-0000-000000000001', 'Essential', 'essential', 'Core turnkey package tailored for startups and small business launches.', false, 1),
    ('20000000-0000-0000-0000-000000000002', 'Dynamic', 'dynamic', 'Advanced growth package for scaling companies needing custom integrations.', false, 2),
    ('20000000-0000-0000-0000-000000000003', 'Advanced', 'advanced', 'Comprehensive enterprise solution with high performance and priority support.', false, 3),
    ('20000000-0000-0000-0000-000000000004', 'Customized', 'customized', 'Bespoke custom quotations tailored to unique enterprise requirements.', true, 4)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    is_custom_quote = EXCLUDED.is_custom_quote,
    display_order = EXCLUDED.display_order;

-- 9.4 SEED SAMPLE SERVICE PRICING (INR and USD)
INSERT INTO public.service_tier_prices (service_id, tier_id, currency, amount, custom_quote_label)
VALUES
    -- Website Development (INR)
    ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'INR', 24999.00, NULL),
    ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'INR', 44999.00, NULL),
    ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', 'INR', 79999.00, NULL),
    ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000004', 'INR', NULL, 'Custom Quote — Contact USolve'),

    -- Website Development (USD)
    ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'USD', 499.00, NULL),
    ('10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'USD', 899.00, NULL),
    ('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'USD', 1499.00, NULL),
    ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000004', 'USD', NULL, 'Custom Quote — Contact USolve'),

    -- Web Application Development (INR)
    ('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'INR', 69999.00, NULL),
    ('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', 'INR', 129999.00, NULL),
    ('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', 'INR', 219999.00, NULL),
    ('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000004', 'INR', NULL, 'Custom Quote — Contact USolve')
ON CONFLICT (service_id, tier_id, currency) DO UPDATE SET
    amount = EXCLUDED.amount,
    custom_quote_label = EXCLUDED.custom_quote_label;
