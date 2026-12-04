-- ==============================================================================
-- USOLVE GROWTH PLATFORM — PROJECTS & AUDIT LOGS SETUP (PHASE 5)
-- Run this once in your Supabase SQL Editor to enable Project Management & Tasks.
-- ==============================================================================

-- 1. SEQUENCES & NUMBER GENERATORS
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

-- 2. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_number TEXT UNIQUE NOT NULL DEFAULT public.generate_project_number(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    description TEXT,
    scope_of_work TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'planning' CHECK (status IN (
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
    associate_visible BOOLEAN NOT NULL DEFAULT true,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_projects_client ON public.projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_pm ON public.projects(project_manager_id);

-- 3. PROJECT SERVICES TABLE
CREATE TABLE IF NOT EXISTS public.project_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_project_service UNIQUE (project_id, service_id)
);

CREATE INDEX IF NOT EXISTS idx_project_services_proj ON public.project_services(project_id);

-- 4. PROJECT MEMBERS TABLE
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

-- 5. PROJECT MILESTONES TABLE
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

-- 6. PROJECT TASKS TABLE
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

-- 7. PROJECT ACTIVITY LOGS TABLE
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

-- 8. CENTRAL AUDIT LOGS TABLE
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

-- 9. AUDIT LOG HELPER FUNCTION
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

-- 10. PERMISSIONS & ROLE ASSIGNMENTS
INSERT INTO public.permissions (permission_key, name, description)
VALUES
    ('projects.view', 'View Projects', 'View internal engineering and digital marketing client projects.'),
    ('projects.manage', 'Manage Projects', 'Create, update, and change delivery milestones and project statuses.'),
    ('projects.assign', 'Assign Team Members', 'Assign project managers, developers, and designers to projects and tasks.'),
    ('audit.view', 'View Audit Logs', 'Access immutable platform security audit logs and telemetry.')
ON CONFLICT (permission_key) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug IN ('super_admin', 'admin')
  AND p.permission_key IN ('projects.view', 'projects.manage', 'projects.assign', 'audit.view')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 11. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Projects RLS
DROP POLICY IF EXISTS "projects_select" ON public.projects;
CREATE POLICY "projects_select" ON public.projects FOR SELECT TO authenticated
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
CREATE POLICY "projects_admin_manage" ON public.projects FOR ALL TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    )
    WITH CHECK (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    );

-- Project Services RLS
DROP POLICY IF EXISTS "project_services_select" ON public.project_services;
CREATE POLICY "project_services_select" ON public.project_services FOR SELECT TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
    );

DROP POLICY IF EXISTS "project_services_admin_manage" ON public.project_services;
CREATE POLICY "project_services_admin_manage" ON public.project_services FOR ALL TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    );

-- Project Members RLS
DROP POLICY IF EXISTS "project_members_select" ON public.project_members;
CREATE POLICY "project_members_select" ON public.project_members FOR SELECT TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
        OR user_id = auth.uid()
    );

DROP POLICY IF EXISTS "project_members_admin_manage" ON public.project_members;
CREATE POLICY "project_members_admin_manage" ON public.project_members FOR ALL TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.assign')
    );

-- Project Milestones RLS
DROP POLICY IF EXISTS "project_milestones_select" ON public.project_milestones;
CREATE POLICY "project_milestones_select" ON public.project_milestones FOR SELECT TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
    );

DROP POLICY IF EXISTS "project_milestones_admin_manage" ON public.project_milestones;
CREATE POLICY "project_milestones_admin_manage" ON public.project_milestones FOR ALL TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    );

-- Project Tasks RLS
DROP POLICY IF EXISTS "project_tasks_select" ON public.project_tasks;
CREATE POLICY "project_tasks_select" ON public.project_tasks FOR SELECT TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
        OR assigned_to = auth.uid()
    );

DROP POLICY IF EXISTS "project_tasks_admin_manage" ON public.project_tasks;
CREATE POLICY "project_tasks_admin_manage" ON public.project_tasks FOR ALL TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.manage')
    );

-- Project Activity RLS
DROP POLICY IF EXISTS "project_activity_select" ON public.project_activity_logs;
CREATE POLICY "project_activity_select" ON public.project_activity_logs FOR SELECT TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'projects.view')
    );

DROP POLICY IF EXISTS "project_activity_insert" ON public.project_activity_logs;
CREATE POLICY "project_activity_insert" ON public.project_activity_logs FOR INSERT TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

-- Audit Logs RLS
DROP POLICY IF EXISTS "audit_logs_select" ON public.audit_logs;
CREATE POLICY "audit_logs_select" ON public.audit_logs FOR SELECT TO authenticated
    USING (
        public.is_super_admin(auth.uid())
        OR public.has_permission(auth.uid(), 'audit.view')
    );

DROP POLICY IF EXISTS "audit_logs_insert" ON public.audit_logs;
CREATE POLICY "audit_logs_insert" ON public.audit_logs FOR INSERT TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

-- 12. EXPLICIT GRANTS
GRANT EXECUTE ON FUNCTION public.generate_project_number() TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_task_number() TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_audit_event(UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT) TO authenticated;
