# USolve Commission Engine — Technical Architecture

## 1. Engine Core & Atomic Qualification

The Commission Engine is implemented as a PostgreSQL stored procedure `qualify_client_commission(p_client_id, p_admin_id)` running with `SECURITY DEFINER` privileges.

### Core Execution Flow

```mermaid
sequenceDiagram
    participant Admin as Finance Admin
    participant PV as verify_client_payment_transaction
    participant CE as qualify_client_commission
    participant DB as PostgreSQL Tables
    participant N as Notifications

    Admin->>PV: Verify Payment (p_payment_id)
    PV->>DB: Lock Payment & Commercials
    PV->>DB: Calculate SUM(verified payments)
    alt SUM >= 50% Contract Value
        PV->>CE: Execute qualify_client_commission(client_id)
        CE->>DB: Check idempotency (uq_client_commission)
        CE->>DB: Determine active policy (India/US)
        CE->>DB: Count lifetime qualifying clients for associate
        alt Client Rank < 5
            CE->>DB: Insert Entitlement (₹1,500)
            CE->>DB: Insert Ledger Entry (standard_commission)
        else Client Rank == 5 (Milestone Trigger)
            CE->>DB: Insert Entitlement (₹2,000)
            CE->>DB: Insert Ledger Entry for Client 5
            CE->>DB: Iterate Clients 1-4: Update milestone_topup_amount (+₹500)
            CE->>DB: Insert 4x Ledger Entries (milestone_topup)
            CE->>N: Send Celebratory Milestone Notification
        else Client Rank > 5
            CE->>DB: Insert Entitlement (₹2,000)
            CE->>DB: Insert Ledger Entry (standard_commission)
        end
    end
    PV-->>Admin: Return JSON (success, threshold, newly_qualified)
```

---

## 2. Idempotency & Concurrency Safeguards

1. **Database Constraint:**
   `CONSTRAINT uq_client_commission UNIQUE (client_id)` on `public.commission_entitlements` guarantees that no client can ever produce more than one commission entitlement.
2. **Early Return Guard:**
   `IF EXISTS (SELECT 1 FROM public.commission_entitlements WHERE client_id = p_client_id)` returns `{ "success": true, "message": "Client is already qualified" }` immediately if called again.
3. **Multi-Service Protection:**
   Clients purchasing multiple services (e.g. Website + SEO + Ads) are represented by a single client record with multiple `client_services` rows. The commission entitlement references `client_id`, completely insulating against multiple commission payouts for a single customer.

---

## 3. Financial Summary Stored Function

`get_associate_financial_summary(p_associate_id UUID, p_currency TEXT)` provides an atomic, realtime snapshot of an associate's complete financial standing:

```sql
v_total_earned := v_standard_earned + v_milestone_bonuses + v_special_bonuses;
v_available_balance := v_total_earned - v_total_settled - v_pending_reservations;
```

All arithmetic is executed in PostgreSQL using exact `NUMERIC(14, 2)` types, preventing floating-point rounding errors.
