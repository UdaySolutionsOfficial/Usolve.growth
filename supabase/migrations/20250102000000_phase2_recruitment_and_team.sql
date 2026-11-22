-- ==============================================================================
-- USOLVE GROWTH PLATFORM — MIGRATION 20250102000000
-- Phase 2: Recruitment System, Employee Management & Role Administration
-- Target: Supabase PostgreSQL (Mumbai ap-south-1)
-- ==============================================================================

-- 1. SEQUENCES FOR ATOMIC IDENTIFIER GENERATION
CREATE SEQUENCE IF NOT EXISTS public.application_number_seq START 1;
CREATE SEQUENCE IF NOT EXISTS public.employee_id_seq START 1;

-- Identifier generation functions
CREATE OR REPLACE FUNCTION public.generate_application_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.application_number_seq');
BEGIN
    RETURN 'APP-' || v_year || '-' || lpad(v_num::text, 5, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_employee_id()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.employee_id_seq');
BEGIN
    RETURN 'USV-GA-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

-- ==============================================================================
-- 2. CANDIDATE RECRUITMENT TABLES
-- ==============================================================================

-- 2.1 APPLICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_number TEXT UNIQUE NOT NULL DEFAULT public.generate_application_number(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    normalized_email TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    phone_country_code TEXT NOT NULL DEFAULT '+91',
    country TEXT NOT NULL DEFAULT 'India',
    city TEXT,
    participation_preference TEXT NOT NULL CHECK (participation_preference IN ('part_time', 'full_time', 'flexible')),
    qualification TEXT,
    experience_description TEXT,
    skills TEXT[] DEFAULT '{}',
    languages TEXT[] DEFAULT '{}',
    portfolio_url TEXT,
    interest_reason TEXT NOT NULL,
    additional_comments TEXT,
    privacy_consent BOOLEAN NOT NULL DEFAULT true,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'shortlisted', 'interview_scheduled', 'accepted', 'rejected', 'withdrawn')),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2.2 APPLICATION EVENTS (Audit history)
CREATE TABLE IF NOT EXISTS public.application_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    previous_status TEXT,
    new_status TEXT,
    notes TEXT,
    performed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2.3 APPLICATION NOTES (Private Admin Notes)
CREATE TABLE IF NOT EXISTS public.application_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2.4 INTERVIEW SCHEDULES
CREATE TABLE IF NOT EXISTS public.interview_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMPTZ NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    meeting_mode TEXT NOT NULL DEFAULT 'google_meet' CHECK (meeting_mode IN ('google_meet', 'zoom', 'phone', 'in_person')),
    meeting_url TEXT,
    additional_instructions TEXT,
    interviewer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    interviewer_name TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'rescheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 3. EMPLOYEE & TEAM MANAGEMENT TABLES
-- ==============================================================================

-- 3.1 TEAM MEMBERS (Growth Associates & Internal Staff)
CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id TEXT UNIQUE NOT NULL DEFAULT public.generate_employee_id(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    application_id UUID REFERENCES public.applications(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'India',
    address TEXT,
    qualification TEXT,
    dob DATE,
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
    participation_preference TEXT NOT NULL DEFAULT 'flexible' CHECK (participation_preference IN ('part_time', 'full_time', 'flexible')),
    engagement_model TEXT NOT NULL DEFAULT 'commission_referral',
    account_status TEXT NOT NULL DEFAULT 'invitation_pending' CHECK (account_status IN ('invitation_pending', 'active', 'inactive', 'suspended')),
    date_of_joining TIMESTAMPTZ,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 4. WEBSITE INQUIRIES & EMAIL DELIVERY LOGS
-- ==============================================================================

-- 4.1 WEBSITE INQUIRIES (Public contact form)
CREATE TABLE IF NOT EXISTS public.website_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company_name TEXT,
    service_interest TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'contacted', 'closed')),
    internal_notes TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4.2 EMAIL DELIVERY LOGS (Transactional audit trail)
CREATE TABLE IF NOT EXISTS public.email_delivery_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_email TEXT NOT NULL,
    email_type TEXT NOT NULL,
    subject TEXT NOT NULL,
    resend_id TEXT,
    status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'queued')),
    error_message TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 5. INDEXES FOR HIGH-PERFORMANCE SEARCH & INTEGRITY
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_applications_normalized_email ON public.applications(normalized_email);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_submitted_at ON public.applications(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_country ON public.applications(country);

CREATE INDEX IF NOT EXISTS idx_application_events_app_id ON public.application_events(application_id);
CREATE INDEX IF NOT EXISTS idx_application_notes_app_id ON public.application_notes(application_id);
CREATE INDEX IF NOT EXISTS idx_interviews_app_id ON public.interview_schedules(application_id);
CREATE INDEX IF NOT EXISTS idx_interviews_scheduled_at ON public.interview_schedules(scheduled_at);

CREATE INDEX IF NOT EXISTS idx_team_members_employee_id ON public.team_members(employee_id);
CREATE INDEX IF NOT EXISTS idx_team_members_email ON public.team_members(email);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON public.team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_account_status ON public.team_members(account_status);
CREATE INDEX IF NOT EXISTS idx_team_members_role_id ON public.team_members(role_id);

CREATE INDEX IF NOT EXISTS idx_website_inquiries_status ON public.website_inquiries(status);
CREATE INDEX IF NOT EXISTS idx_email_delivery_recipient ON public.email_delivery_logs(recipient_email);

-- ==============================================================================
-- 6. UPDATED_AT TRIGGERS
-- ==============================================================================

CREATE TRIGGER trg_applications_updated_at
    BEFORE UPDATE ON public.applications
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_interviews_updated_at
    BEFORE UPDATE ON public.interview_schedules
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_team_members_updated_at
    BEFORE UPDATE ON public.team_members
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_website_inquiries_updated_at
    BEFORE UPDATE ON public.website_inquiries
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

-- ==============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_delivery_logs ENABLE ROW LEVEL SECURITY;

-- 7.1 APPLICATIONS POLICIES
-- Super Admins can do everything
CREATE POLICY "applications_admin_all"
    ON public.applications
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()))
    WITH CHECK (public.is_super_admin(auth.uid()));

-- Users with recruitment permission can read applications
CREATE POLICY "applications_recruiter_select"
    ON public.applications
    FOR SELECT
    TO authenticated
    USING (public.has_permission(auth.uid(), 'applications.view'));

CREATE POLICY "applications_recruiter_update"
    ON public.applications
    FOR UPDATE
    TO authenticated
    USING (public.has_permission(auth.uid(), 'applications.status_update'))
    WITH CHECK (public.has_permission(auth.uid(), 'applications.status_update'));

-- Public form submission: allowed for new candidate applications
CREATE POLICY "applications_public_insert"
    ON public.applications
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (status = 'new');

-- 7.2 APPLICATION EVENTS & NOTES
CREATE POLICY "application_events_admin_all"
    ON public.application_events
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'applications.view'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'applications.review'));

CREATE POLICY "application_notes_admin_all"
    ON public.application_notes
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'applications.view'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'applications.review'));

-- 7.3 INTERVIEW SCHEDULES
CREATE POLICY "interview_schedules_admin_all"
    ON public.interview_schedules
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'interviews.schedule'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'interviews.schedule'));

-- 7.4 TEAM MEMBERS
-- Super Admins have complete control
CREATE POLICY "team_members_admin_all"
    ON public.team_members
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()))
    WITH CHECK (public.is_super_admin(auth.uid()));

-- Staff with employees.view permission can view team members
CREATE POLICY "team_members_staff_select"
    ON public.team_members
    FOR SELECT
    TO authenticated
    USING (public.has_permission(auth.uid(), 'employees.view'));

-- Associates can read only their own team member record
CREATE POLICY "team_members_self_select"
    ON public.team_members
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- 7.5 WEBSITE INQUIRIES
CREATE POLICY "website_inquiries_admin_all"
    ON public.website_inquiries
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'inquiries.view'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'inquiries.update'));

-- Public can insert inquiries
CREATE POLICY "website_inquiries_public_insert"
    ON public.website_inquiries
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (status = 'new');

-- 7.6 EMAIL DELIVERY LOGS
CREATE POLICY "email_delivery_logs_admin_all"
    ON public.email_delivery_logs
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()))
    WITH CHECK (public.is_super_admin(auth.uid()));

-- ==============================================================================
-- 8. SEED NEW PHASE 2 PERMISSIONS
-- ==============================================================================

INSERT INTO public.permissions (permission_key, name, description)
VALUES
    ('applications.view', 'View Applications', 'Access to browse candidate application submissions.'),
    ('applications.review', 'Review Applications', 'Add internal notes and evaluate applicant profiles.'),
    ('applications.status_update', 'Update Application Status', 'Change candidate application progression status.'),
    ('interviews.schedule', 'Schedule Interviews', 'Coordinate and book candidate selection interviews.'),
    ('employees.view', 'View Team Members', 'Access to the associate and team member directory.'),
    ('employees.create', 'Create Team Members', 'Add new associates and team members.'),
    ('employees.edit', 'Edit Team Members', 'Modify team member details and preferences.'),
    ('employees.deactivate', 'Deactivate Team Members', 'Suspend or deactivate associate accounts.'),
    ('employees.invite', 'Invite Associates', 'Generate and dispatch official onboarding invitations.'),
    ('inquiries.view', 'View Inquiries', 'Access website business contact submissions.'),
    ('inquiries.update', 'Update Inquiries', 'Manage follow-up statuses for prospective client inquiries.')
ON CONFLICT (permission_key) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

-- Associate these permissions with Super Admin role
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
    '00000000-0000-0000-0000-000000000001'::UUID,
    p.id
FROM public.permissions p
WHERE p.permission_key IN (
    'applications.view', 'applications.review', 'applications.status_update', 'interviews.schedule',
    'employees.view', 'employees.create', 'employees.edit', 'employees.deactivate', 'employees.invite',
    'inquiries.view', 'inquiries.update'
)
ON CONFLICT (role_id, permission_id) DO NOTHING;
