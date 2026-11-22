# USolve Growth Platform — Security & RBAC Architecture

## 1. Core Security Principles
1. **Zero Client Trust:** Frontend route guards improve user experience but are **never** treated as a security boundary. All data authorization and row filtering are enforced at the database level by PostgreSQL Row Level Security (RLS).
2. **Strict Least Privilege:** Users only have access to records and operations required for their active role.
3. **No Secret Keys in Client Bundles:** No `service_role` secret keys or master credentials are built into Next.js client bundles or environment files.
4. **Defense in Depth:** Dual protection: Client-side routing guards paired with PostgreSQL RLS database policies.

---

## 2. Super Admin Initial Bootstrap Guide

To prevent exposing elevated admin credentials in code, the first **Super Admin** account is created through the official Supabase Dashboard and assigned via a safe SQL command.

### Step 1: Create the User Account in Supabase Auth
1. Open your [Supabase Dashboard](https://supabase.com/dashboard).
2. Navigate to **Authentication** -> **Users**.
3. Click **Add User** -> **Create User**.
4. Enter your official admin email (e.g. `admin@usolve.in`) and a secure password.
5. Check **Auto Confirm User?** so the user is immediately active without an email verification requirement.
6. Click **Create User**.

### Step 2: Assign the Super Admin Role via SQL Editor
1. In the Supabase Dashboard, click **SQL Editor** in the left sidebar.
2. Run the following bootstrap query, replacing `'admin@usolve.in'` with your email:

```sql
-- Bootstrap USolve Super Admin
DO $$
DECLARE
    v_user_id UUID;
    v_role_id UUID;
BEGIN
    -- 1. Find user id by email
    SELECT id INTO v_user_id 
    FROM auth.users 
    WHERE email = 'admin@usolve.in';

    -- 2. Find super_admin role id
    SELECT id INTO v_role_id 
    FROM public.roles 
    WHERE slug = 'super_admin';

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'User not found. Please create the user in Supabase Auth first.';
    END IF;

    -- 3. Assign role
    INSERT INTO public.user_roles (user_id, role_id)
    VALUES (v_user_id, v_role_id)
    ON CONFLICT (user_id, role_id) DO NOTHING;

    RAISE NOTICE 'Super Admin role successfully assigned to %', v_user_id;
END;
$$;
```

3. Click **Run**.
4. You can now log into `/login` with that email and password, and you will have full access to `/admin`.

---

## 3. Account Status Checks
User profiles feature an `account_status` field:
- `active`: Normal authenticated access granted.
- `suspended`: Access blocked across all application routes by `AuthGuard`.
- `deactivated`: Account disabled.
- `pending_verification`: Onboarding verification pending.

---

## 4. Known Security Constraints & Future Hardening
- **Static Export Architecture:** Because Next.js runs in static export mode on Cloudflare Pages, server-side HTTP-only cookies cannot be set by Next.js route handlers. Supabase browser client stores auth tokens in client storage with automatic token refresh. In Phase 2, critical financial transactions and payout authorizations will be encapsulated in Supabase Edge Functions with cryptographically verified JWT bearer tokens.
- **Self-Registration Disabled:** The platform disables public self-registration. New growth associates will be onboarded via administrative invitations in Phase 2.
