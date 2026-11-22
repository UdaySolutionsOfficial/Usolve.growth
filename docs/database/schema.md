# USolve Growth Platform — Database Schema & Architecture

## 1. Overview
The database architecture is built on PostgreSQL hosted via Supabase in the **Mumbai region (`ap-south-1`)**.

Phase 1 establishes the security, profile, and role-based access control (RBAC) foundation. Tables for CRM, recruitment pipelines, client invoicing, and commission payouts are purposely decoupled and scheduled for their respective phase migrations.

---

## 2. Entity Relationship Diagram (ERD)

```
       +-----------------------+
       |      auth.users       |
       +-----------+-----------+
                   | 1:1
                   v
       +-----------------------+
       |    public.profiles    |
       +-----------------------+
                   |
                   | 1:N
                   v
+------------------+------------------+
|        public.user_roles            |
+------------------+------------------+
                   | N:1
                   v
       +-----------------------+
       |     public.roles      |
       +-----------+-----------+
                   | 1:N
                   v
       +-----------------------+
       | public.role_permissions|
       +-----------+-----------+
                   | N:1
                   v
       +-----------------------+
       |  public.permissions   |
       +-----------------------+
```

---

## 3. Table Catalog

### 3.1 `public.profiles`
Stores application-level profile details linked 1:1 to Supabase `auth.users`.
- `id` (UUID, Primary Key, Foreign Key to `auth.users(id)` ON DELETE CASCADE)
- `full_name` (TEXT, NOT NULL)
- `display_name` (TEXT)
- `avatar_url` (TEXT)
- `account_status` (TEXT, Default: `'active'`, CHECK IN (`'active'`, `'suspended'`, `'deactivated'`, `'pending_verification'`))
- `preferred_theme` (TEXT, Default: `'light'`, CHECK IN (`'light'`, `'dark'`, `'system'`))
- `created_at` (TIMESTAMPTZ, Default: `now()`)
- `updated_at` (TIMESTAMPTZ, Default: `now()`)

### 3.2 `public.roles`
Defines available system roles.
- `id` (UUID, Primary Key, Default: `gen_random_uuid()`)
- `name` (TEXT, UNIQUE, NOT NULL) — e.g. `'Super Admin'`, `'Growth Associate'`
- `slug` (TEXT, UNIQUE, NOT NULL) — e.g. `'super_admin'`, `'growth_associate'`
- `description` (TEXT)
- `is_system` (BOOLEAN, Default: `false`)
- `is_active` (BOOLEAN, Default: `true`)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)

### 3.3 `public.permissions`
Catalog of granular platform capabilities.
- `id` (UUID, Primary Key, Default: `gen_random_uuid()`)
- `permission_key` (TEXT, UNIQUE, NOT NULL) — e.g. `'admin.access'`, `'associate.access'`
- `name` (TEXT, NOT NULL)
- `description` (TEXT)
- `created_at` (TIMESTAMPTZ)

### 3.4 `public.role_permissions`
Join table associating permissions with roles.
- `id` (UUID, Primary Key)
- `role_id` (UUID, Foreign Key to `roles(id)` ON DELETE CASCADE)
- `permission_id` (UUID, Foreign Key to `permissions(id)` ON DELETE CASCADE)
- `created_at` (TIMESTAMPTZ)
- `UNIQUE(role_id, permission_id)`

### 3.5 `public.user_roles`
Assigns roles to authenticated users.
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to `auth.users(id)` ON DELETE CASCADE)
- `role_id` (UUID, Foreign Key to `roles(id)` ON DELETE CASCADE)
- `assigned_at` (TIMESTAMPTZ)
- `assigned_by` (UUID, Foreign Key to `auth.users(id)` ON DELETE SET NULL)
- `UNIQUE(user_id, role_id)`

---

## 4. Helper Functions & Security Definers

All functions are implemented with `SECURITY DEFINER` and an explicit search path (`SET search_path = public, pg_temp`) to defend against search path hijacking attacks.

1. `public.is_super_admin(lookup_user_id UUID) -> BOOLEAN`
   Returns true if the specified user is assigned the active role with slug `super_admin`.
2. `public.has_role(lookup_user_id UUID, role_slug TEXT) -> BOOLEAN`
   Returns true if the specified user possesses the specified role.
3. `public.has_permission(lookup_user_id UUID, perm_key TEXT) -> BOOLEAN`
   Returns true if the specified user possesses the requested permission or is a Super Admin.
4. `public.get_user_roles(lookup_user_id UUID) -> TABLE`
   Returns active roles assigned to a user for client session verification.
5. `public.handle_new_auth_user() -> TRIGGER`
   Automatically executes upon user registration in `auth.users`, creating an initial record in `public.profiles`.

---

## 5. Row Level Security (RLS) Strategy

Row Level Security is enabled on **all 5 tables**:
- `profiles`: Users can select their own record; Super Admins can select and update all records; regular users can only edit display name, full name, avatar, and theme (preventing them from editing `account_status`).
- `roles`, `permissions`, `role_permissions`: Readable by authenticated users; modifications strictly restricted to Super Admins.
- `user_roles`: Users can read their own assignments; modifications strictly restricted to Super Admins, preventing unauthorized privilege escalation.
