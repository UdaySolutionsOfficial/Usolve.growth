-- ==============================================================================
-- USOLVE GROWTH PLATFORM — SEED DATA
-- Phase 1: Foundational Roles, Permissions & Role-Permission Mappings
-- ==============================================================================

-- 1. SEED SYSTEM ROLES
INSERT INTO public.roles (id, name, slug, description, is_system, is_active)
VALUES 
    (
        '00000000-0000-0000-0000-000000000001',
        'Super Admin',
        'super_admin',
        'Full administrative access to all business modules, settings, and platform security.',
        true,
        true
    ),
    (
        '00000000-0000-0000-0000-000000000002',
        'Growth Associate',
        'growth_associate',
        'Commission-based referral partner with access to the Associate Portal for prospects, earnings, and communication.',
        true,
        true
    )
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    is_system = EXCLUDED.is_system,
    is_active = EXCLUDED.is_active;

-- 2. SEED PERMISSIONS CATALOGUE
INSERT INTO public.permissions (permission_key, name, description)
VALUES
    ('admin.access', 'Admin Dashboard Access', 'Grants access to the main USolve business administration console.'),
    ('associate.access', 'Associate Portal Access', 'Grants access to the personal Growth Associate portal workspace.'),
    ('users.manage', 'User & Account Management', 'Ability to view, invite, edit, and suspend user accounts.'),
    ('roles.manage', 'Role & RBAC Management', 'Ability to modify role configurations and assign user roles.'),
    ('audit.view', 'Audit Log Viewing', 'Access to security audit logs and system event history.'),
    ('prospects.manage', 'Prospect Management', 'Submit and track referral business prospects.'),
    ('earnings.view', 'Commission & Earnings View', 'View commission rates, statements, and earnings history.')
ON CONFLICT (permission_key) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

-- 3. ASSOCIATE PERMISSIONS WITH ROLES
-- Growth Associate Permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
    '00000000-0000-0000-0000-000000000002'::UUID,
    p.id
FROM public.permissions p
WHERE p.permission_key IN ('associate.access', 'prospects.manage', 'earnings.view')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Super Admin has all permissions (and is also covered by public.is_super_admin fallback)
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
    '00000000-0000-0000-0000-000000000001'::UUID,
    p.id
FROM public.permissions p
ON CONFLICT (role_id, permission_id) DO NOTHING;
