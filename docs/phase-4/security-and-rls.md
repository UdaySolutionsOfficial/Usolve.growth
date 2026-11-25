# Financial Confidentiality Fortress & Row-Level Security

## 1. Confidentiality Fortress Doctrine

USolve Growth Associates are valued referral partners, not equity partners or administrative controllers.

### Strict Non-Disclosure Rules:
Associates must **NEVER** be able to see or infer:
1. Customer total project costs or contract amounts.
2. Negotiated proposal rates, discounts, or margins.
3. Actual money received or collections from clients.
4. Client payment milestones or remaining balance.
5. USolve corporate revenues, expenses, or profit margins.
6. Financial details, commissions, or client referrals of other associates.

### Associate Legitimate Scope:
Associates are entitled only to:
1. Their own qualifying client count.
2. Their own milestone progression (e.g. 3 of 5 clients).
3. Their own commission entitlements and dollar/rupee earnings.
4. Their own ledger entries and payout history.
5. Their own registered bank/UPI details.

---

## 2. PostgreSQL Row-Level Security (RLS) Implementation

To ensure that confidentiality cannot be bypassed even by direct API queries or client-side tampering, all Phase 4 tables are sealed with PostgreSQL RLS:

| Table | Policy Name | Permitted Roles / Clauses | Security Scope |
|---|---|---|---|
| `client_commercials` | `client_commercials_admin_only` | `is_super_admin()` OR `has_permission('crm.commercials')` | **STRICT ADMIN ONLY**. Zero associate access. |
| `client_payments` | `client_payments_admin_only` | `is_super_admin()` OR `has_permission('finance.manage')` | **STRICT ADMIN ONLY**. Zero associate access. |
| `business_expenses` | `expenses_admin_only` | `is_super_admin()` OR `has_permission('finance.manage')` | **STRICT ADMIN ONLY**. Zero associate access. |
| `commission_policies` | `policies_admin_manage` / `read_active` | Authenticated read active; Admin manage | Public policy terms viewable, edit admin-only. |
| `commission_entitlements` | `entitlements_associate_read` | `associate_id = auth.uid()` | Associates view strictly their own earned records. |
| `commission_ledger_entries` | `ledger_associate_read` | `associate_id = auth.uid()` | Associates view strictly their own statement entries. |
| `associate_payout_methods` | `payout_methods_user_all` | `associate_id = auth.uid()` | Associates manage strictly their own banking details. |
| `payout_requests` | `payout_requests_user_manage` | `associate_id = auth.uid()` | Associates submit and view strictly their own requests. |
| `payout_batches` | `payout_batches_admin_all` | `is_super_admin()` OR `has_permission('finance.manage')` | **STRICT ADMIN ONLY**. Batch processing is private. |

---

## 3. Idempotent Policy Management

Every RLS policy in migration `20250104000000_phase4_finance_and_commissions.sql` is preceded by an explicit `DROP POLICY IF EXISTS "policy_name" ON public.table_name;`. This ensures 100% safe, idempotent re-runs in Supabase without policy duplication conflicts.
