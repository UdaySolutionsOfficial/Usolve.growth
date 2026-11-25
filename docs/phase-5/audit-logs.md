# Central Audit Logs & Compliance Telemetry

## 1. Architecture
- **Table**: `public.audit_logs`
- **Fields**: `actor_id`, `actor_role`, `actor_email`, `action`, `entity_type`, `entity_id`, `metadata`, `ip_address`, `status`, `created_at`.
- **Immutability Guarantee**:
  - The table has ONLY `SELECT` and `INSERT` RLS policies.
  - No `UPDATE` or `DELETE` statements are permitted for any database user or role.
  - Historical audit trails cannot be altered or purged.
