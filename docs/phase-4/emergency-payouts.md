# Emergency Payout Requests & Mid-Cycle Withdrawals

## 1. Associate Mid-Cycle Withdrawals

While standard settlements happen weekly, associates can request emergency or mid-cycle payouts from their **verified unlocked available balance** via `/portal/earnings`.

---

## 2. Technical Validation Rules

1. **Balance Check:**
   The requested amount cannot exceed `available_balance` as calculated by `get_associate_financial_summary`. Unearned commissions or amounts already locked in processing cannot be withdrawn.
2. **Atomic Reservation (`request_emergency_payout_transaction`):**
   - Validates that `p_amount > 0` and `p_amount <= v_available`.
   - Inserts a new record into `public.payout_requests` (`USV-REQ-YYYY-XXXXXX`) with status `pending`.
   - Generates a `payout_reservation` transaction log.
   - The requested amount is immediately withheld from the associate's available balance.
3. **Approval and Disbursement (`complete_payout_request_transaction`):**
   - The admin inspects the request in `/admin/finance/payouts`.
   - The admin performs the manual bank/UPI transfer.
   - The admin calls `complete_payout_request_transaction` providing the genuine bank UTR and optional remarks.
   - The procedure marks the request as `paid`, releases the reservation, and debits the final payout from the ledger.
4. **Rejection Safeguard:**
   If an emergency payout request is rejected by management, the reservation is released and the locked amount is automatically returned to the associate's available balance.
