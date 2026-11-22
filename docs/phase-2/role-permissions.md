# Role-Based Access Control (RBAC) — USolve Growth Platform

## 1. Overview
The USolve Growth Platform features an enterprise-grade granular Role-Based Access Control system (`/admin/roles`). Roles are collections of granular permissions across multiple functional domains.

---

## 2. Granular Permissions Catalog

Permissions are organized into clear domain categories:

### A. Recruitment Domain
- `recruitment.view`: View candidate applications, metrics, and profiles.
- `recruitment.manage`: Update candidate status, write reviewer notes, and schedule interviews.
- `recruitment.delete`: Permanently delete rejected or spam applications.

### B. Employee & Team Domain
- `employees.view`: View team member roster and contact records.
- `employees.manage`: Add new team members, edit details, and trigger onboarding invites.
- `employees.suspend`: Temporarily suspend or deactivate associate accounts.

### C. Roles & Permissions Domain
- `roles.view`: View system and custom role definitions and assigned permissions.
- `roles.manage`: Create custom roles and toggle assigned permissions.

### D. Financial & Business Operations (Phase 3 & Phase 4 Preparation)
- `inquiries.manage`: Review and respond to website business inquiries.
- `audit.view`: Inspect system activity and audit logs.
- `finance.view`: View company ledger, revenue, and expense records.
- `commissions.manage`: Review and approve associate referral payouts.

---

## 3. Super Admin Protections & System Integrity Rules

To protect platform security and prevent accidental lockout:
1. **Immutable System Roles**: Roles with `is_system = true` (e.g. `super_admin`, `growth_associate`) cannot be deleted or renamed.
2. **Super Admin Invariant**:
   - The `super_admin` role automatically holds all permissions. In the UI, Super Admin permissions cannot be toggled off.
   - An active administrator cannot revoke their own Super Admin status.
   - The PostgreSQL security definer function `is_super_admin(auth.uid())` enforces RLS policy bypass only for authenticated super admins.
3. **Custom Role Creation**:
   - Authorized admins can create custom roles (e.g., `HR Manager`, `Finance Lead`, `Team Lead`) with custom permission allocations.
