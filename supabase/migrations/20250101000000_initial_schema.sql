-- ==============================================================================
-- USOLVE GROWTH PLATFORM — MIGRATION 20250101000000
-- Phase 1: Foundational Database Schema, RBAC & Row Level Security (RLS)
-- Target: Supabase PostgreSQL (Mumbai ap-south-1)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. TABLES DEFINITIONS
-- ==============================================================================

-- 2.1 PROFILES TABLE
-- Application-level user profile linked 1:1 with auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'deactivated', 'pending_verification')),
    preferred_theme TEXT NOT NULL DEFAULT 'light' CHECK (preferred_theme IN ('light', 'dark', 'system')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2.2 ROLES TABLE
-- System and custom role definitions
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    is_system BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2.3 PERMISSIONS CATALOGUE
-- Granular capability definitions
CREATE TABLE IF NOT EXISTS public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2.4 ROLE_PERMISSIONS MAPPING
-- Associates capabilities with roles
CREATE TABLE IF NOT EXISTS public.role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(role_id, permission_id)
);

-- 2.5 USER_ROLES ASSIGNMENT
-- Grants roles to authenticated users
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    UNIQUE(user_id, role_id)
);

-- ==============================================================================
-- 3. INDEXES FOR PERFORMANCE AND INTEGRITY
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_account_status ON public.profiles(account_status);
CREATE INDEX IF NOT EXISTS idx_roles_slug ON public.roles(slug);
CREATE INDEX IF NOT EXISTS idx_permissions_key ON public.permissions(permission_key);
CREATE INDEX IF NOT EXISTS idx_role_permissions_role_id ON public.role_permissions(role_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id ON public.role_permissions(permission_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON public.user_roles(role_id);

-- ==============================================================================
-- 4. DATABASE HELPER FUNCTIONS (SECURITY DEFINER with strict search_path)
-- ==============================================================================

-- 4.1 Updated At Trigger Function
CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$;

-- Apply updated_at triggers
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.set_current_timestamp_updated_at();

DROP TRIGGER IF EXISTS trg_roles_updated_at ON public.roles;
CREATE TRIGGER trg_roles_updated_at
    BEFORE UPDATE ON public.roles
    FOR EACH ROW
    EXECUTE FUNCTION public.set_current_timestamp_updated_at();

-- 4.2 Check if user has Super Admin role
CREATE OR REPLACE FUNCTION public.is_super_admin(lookup_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = lookup_user_id
          AND r.slug = 'super_admin'
          AND r.is_active = true
    );
$$;

-- 4.3 Check if user has specific role
CREATE OR REPLACE FUNCTION public.has_role(lookup_user_id UUID, role_slug TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = lookup_user_id
          AND r.slug = role_slug
          AND r.is_active = true
    );
$$;

-- 4.4 Check if user has specific permission
CREATE OR REPLACE FUNCTION public.has_permission(lookup_user_id UUID, perm_key TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        JOIN public.role_permissions rp ON r.id = rp.role_id
        JOIN public.permissions p ON rp.permission_id = p.id
        WHERE ur.user_id = lookup_user_id
          AND p.permission_key = perm_key
          AND r.is_active = true
    ) OR public.is_super_admin(lookup_user_id);
$$;

-- 4.5 Get all active roles for user (RPC helper for frontend session)
CREATE OR REPLACE FUNCTION public.get_user_roles(lookup_user_id UUID)
RETURNS TABLE (
    role_id UUID,
    role_name TEXT,
    role_slug TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT r.id AS role_id, r.name AS role_name, r.slug AS role_slug
    FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE ur.user_id = lookup_user_id
      AND r.is_active = true;
$$;

-- 4.6 Auth users -> profiles automated sync trigger
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.profiles (
        id,
        full_name,
        display_name,
        avatar_url,
        account_status,
        preferred_theme
    ) VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
        NEW.raw_user_meta_data->>'avatar_url',
        'active',
        'light'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_auth_user();

-- ==============================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all public tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 5.1 PROFILES POLICIES
-- Anyone authenticated can view their own profile; Super admins can view all profiles
CREATE POLICY "profiles_select_own_or_admin"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (
        auth.uid() = id 
        OR public.is_super_admin(auth.uid())
    );

-- Users can update their own personal profile fields
CREATE POLICY "profiles_update_own"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        -- Regular users cannot un-suspend or manipulate their account status
        AND (
            public.is_super_admin(auth.uid())
            OR account_status = (SELECT p.account_status FROM public.profiles p WHERE p.id = auth.uid())
        )
    );

-- Super admins can update any profile (e.g. status suspension)
CREATE POLICY "profiles_admin_update_all"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (public.is_super_admin(auth.uid()))
    WITH CHECK (public.is_super_admin(auth.uid()));

-- 5.2 ROLES POLICIES
-- Authenticated users can view active roles
CREATE POLICY "roles_select_authenticated"
    ON public.roles
    FOR SELECT
    TO authenticated
    USING (is_active = true OR public.is_super_admin(auth.uid()));

-- Only super admins can manage roles
CREATE POLICY "roles_admin_all"
    ON public.roles
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()))
    WITH CHECK (public.is_super_admin(auth.uid()));

-- 5.3 PERMISSIONS POLICIES
-- Authenticated users can read permissions
CREATE POLICY "permissions_select_authenticated"
    ON public.permissions
    FOR SELECT
    TO authenticated
    USING (true);

-- Only super admins can manage permissions
CREATE POLICY "permissions_admin_all"
    ON public.permissions
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()))
    WITH CHECK (public.is_super_admin(auth.uid()));

-- 5.4 ROLE_PERMISSIONS POLICIES
-- Authenticated users can read role permissions mapping
CREATE POLICY "role_permissions_select_authenticated"
    ON public.role_permissions
    FOR SELECT
    TO authenticated
    USING (true);

-- Only super admins can manage role_permissions mapping
CREATE POLICY "role_permissions_admin_all"
    ON public.role_permissions
    FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()))
    WITH CHECK (public.is_super_admin(auth.uid()));

-- 5.5 USER_ROLES POLICIES
-- Users can view their own role assignments; Super admins can view all
CREATE POLICY "user_roles_select_own_or_admin"
    ON public.user_roles
    FOR SELECT
    TO authenticated
    USING (
        user_id = auth.uid() 
        OR public.is_super_admin(auth.uid())
    );

-- Only super admins can assign, change, or remove roles
-- Ordinary users CANNOT grant themselves or others roles (strict privilege escalation defense)
CREATE POLICY "user_roles_admin_insert"
    ON public.user_roles
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "user_roles_admin_update"
    ON public.user_roles
    FOR UPDATE
    TO authenticated
    USING (public.is_super_admin(auth.uid()))
    WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "user_roles_admin_delete"
    ON public.user_roles
    FOR DELETE
    TO authenticated
    USING (public.is_super_admin(auth.uid()));
