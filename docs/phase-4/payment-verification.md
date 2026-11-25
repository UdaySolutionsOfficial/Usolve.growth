# Client Payment Verification & Manual Ingestion Workflow

## 1. Operating Context

USolve operates as a premium B2B digital services and software firm. Customer payments arrive through diverse commercial channels:
- Direct Bank Transfers (NEFT, RTGS, IMPS)
- Corporate UPI (VPA)
- Credit / Debit Cards
- International Wire (SWIFT)
- Cash / Cheque

USolve **does not** depend on fragile automated payment webhooks for commission qualification. Every customer payment is recorded with a unique transaction reference (UTR / Bank Ref), reviewed by an authorized finance administrator, and verified before it counts toward revenue or commission milestones.

---

## 2. Ingestion & Verification Workflow

```mermaid
stateDiagram-v2
    [*] --> Recorded: Admin records payment (UTR, amount, receipt)
    Recorded --> Verified: Finance verifies against bank statement
    Recorded --> Rejected: Inauthentic reference / bounced
    Verified --> Reversed: Customer chargeback or project cancellation

    state Verified {
        [*] --> CheckThreshold: Calculate cumulative verified collections
        CheckThreshold --> Qualified: Verified >= 50% Agreed
        CheckThreshold --> Unqualified: Verified < 50% Agreed
    }
```

---

## 3. The 50% Qualifying Milestone Rule

1. **Agreed Contract Value:**
   Stored in `client_commercials.agreed_project_amount`.
2. **50% Threshold:**
   Calculated as `agreed_project_amount * 0.50`.
3. **Cumulative Partial Payments:**
   Customers often pay in installments (e.g. 30% advance, 40% on delivery, 30% on launch).
   - Installment 1 (30%): Payment verified, but does **not** trigger commission.
   - Installment 2 (40%): Cumulative verified total reaches 70% ($\ge 50\%$). The procedure automatically unlocks the associate's commission.
4. **Reversals & Chargebacks:**
   If a verified payment is reversed, `verify_client_payment_transaction` updates the payment status to `reversed` with an audit note. Any adjustment to entitlements requires an explicit admin ledger entry (`manual_adjustment` or `reversal`) with a logged reason.
