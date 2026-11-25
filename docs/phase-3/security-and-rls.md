# Security Architecture & Row Level Security (RLS)
## Confidentiality Boundaries & Permission Rules

### 1. Zero Trust Data Model
To protect both commercial business privacy and associate data integrity:
- Associates can only ever access their own submitted prospects and drafts (`associate_id = auth.uid()`).
- Associates can never view other associates' performance, prospects, or contact lists.
- Administrators retain complete visibility over all referrals, pipelines, team members, and audit logs.

### 2. Commercial Confidentiality Fortress
Associates must never have access to client contract amounts, profit margins, or negotiated discount pricing:
- Table `client_commercials` is protected with:
  ```sql
  CREATE POLICY "client_commercials_admin_only"
    ON client_commercials FOR ALL
    USING (public.is_admin());
  ```
- No associate or public role has `SELECT`, `INSERT`, `UPDATE`, or `DELETE` access to `client_commercials`.
- Non-admin queries to `client_commercials` return an empty set or access denied.

### 3. CRM Internal Notes Confidentiality
Table `crm_internal_notes` stores sensitive admin thoughts, negotiation hurdles, and margin discussions:
- Protected with:
  ```sql
  CREATE POLICY "crm_internal_notes_admin_only"
    ON crm_internal_notes FOR ALL
    USING (public.is_admin());
  ```

### 4. Identity Lock Safeguards
- In `team_members`, core employee identification details (Employee Code, Department, Joining Date, Date of Birth, PAN/Government ID) are immutable from the associate portal.
- Associates can edit phone number, home address, and avatar image.
- Official changes to locked identity attributes must be submitted via `profile_change_requests` for executive admin review.
