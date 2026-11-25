# Weekly Payout Management & Settlement Batches

## 1. Settlement Lifecycle

USolve settles Growth Associate commission balances on a regular weekly cycle (Mondays). The settlement pipeline prevents double-payouts through atomic batch compilation and payment reservation states.

```mermaid
flowchart LR
    A[Available Associate Balances] --> B[Create Payout Batch]
    B --> C[Draft Batch: Balances Locked in Reservation]
    C --> D[Finance Reviews Bank/UPI Details]
    D --> E[Manual Bank Transfer Executed]
    E --> F[Enter UTR / Transaction Reference]
    F --> G[Mark Paid: Settlement Debited from Ledger]
    G --> H[Batch Completed & Notified]
```

---

## 2. Weekly Batch Generation

1. **Compilation (`CreatePayoutBatchModal`):**
   - Scans all active associates with an `available_balance > 0` in the designated currency.
   - Creates a parent `payout_batches` record (`USV-BAT-YYYY-XXXXXX`).
   - Inserts child `payout_batch_items` for each eligible associate, linking their primary `associate_payout_methods` record.
2. **Double-Settlement Shield:**
   - Once a batch item is created with status `pending`, that amount is factored into `v_pending_reservations` in `get_associate_financial_summary`.
   - The associate's available balance is immediately locked by the reserved amount, preventing concurrent emergency withdrawal attempts for the same funds.

---

## 3. Recording Bank UTR & Final Settlement

1. **Manual Transfer:**
   Finance administrators execute bank transfers (via corporate net banking NEFT/IMPS or UPI) to the associate's registered account.
2. **Recording Reference:**
   The admin inputs the bank's genuine **UTR Number** (e.g., `HDFC2026112500019283`) and optional payment receipt image.
3. **Ledger Settlement:**
   Marking an item as `paid` creates an immutable debit in `commission_ledger_entries` with `entry_type = 'settlement_payout'`, formally clearing the outstanding liability.
