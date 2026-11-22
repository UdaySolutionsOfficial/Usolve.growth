# Security Review & Row Level Security (RLS) — USolve Growth Platform

## 1. Overview
The USolve Growth Platform enforces a strict defense-in-depth security model combining PostgreSQL Row Level Security (RLS), security-definer helper functions, zero client secret exposure, and isolated Supabase Edge Functions.

---

## 2. Row Level Security Policies

Every table created in Phase 2 has Row Level Security strictly enabled:

### A. `applications` Table
- **SELECT**: Authenticated admins with `recruitment.view` or `is_super_admin(auth.uid()) = true`.
- **INSERT**: Anonymous public allowed through Edge Function or direct authenticated submission.
- **UPDATE**: Authenticated recruiters/admins with `recruitment.manage`.
- **DELETE**: Restricted exclusively to `is_super_admin(auth.uid()) = true`.

### B. `application_events` & `application_notes` Tables
- **SELECT**: Restricted to recruitment administrators.
- **INSERT**: Restricted to authenticated recruitment reviewers.
- **UPDATE / DELETE**: Strictly denied to maintain an immutable audit trail.

### C. `team_members` Table
- **SELECT**:
  - Super admins and HR managers can view all team members.
  - An associate (`auth.uid() = team_members.user_id`) can view their own record.
- **INSERT / UPDATE**: Restricted to users with `employees.manage` or `super_admin`.
- **DELETE**: Restricted to `is_super_admin(auth.uid()) = true`.

### D. `website_inquiries` Table
- **SELECT**: Restricted to users with `inquiries.manage` or `super_admin`.
- **INSERT**: Public insert allowed.
- **UPDATE / DELETE**: Restricted to authenticated authorized managers.

### E. `email_delivery_logs` Table
- **SELECT**: Restricted to `is_super_admin(auth.uid()) = true`.
- **INSERT**: Restricted to service role or authenticated system functions.
- **UPDATE / DELETE**: Denied (append-only log).

---

## 3. Secret Isolation & Zero Secret Leakage

- **Public Keys**: Only `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` are allowed in client bundles.
- **Privileged Keys**:
  - `SUPABASE_SERVICE_ROLE_KEY`: **Never** in client code; used only by Supabase Edge Functions.
  - `RESEND_API_KEY`: Kept exclusively in Supabase Edge Functions vault.
  - `CLOUDFLARE_TURNSTILE_SECRET_KEY`: Kept exclusively in Supabase Edge Functions vault.

---

## 4. Input Sanitization & Anti-Spam Measures
- Honeypot hidden field (`website_url`) on candidate forms detects naive automated bot submissions.
- Cloudflare Turnstile token validation prevents automated submission flooding.
- Case-insensitive email normalization (`lower(trim(email))`) with unique partial index prevents duplicate candidate submissions while an active application is in progress.
