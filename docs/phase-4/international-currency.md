# International Multi-Currency Management & Isolation Rules

## 1. Zero Currency Mixing Principle

In commercial business operations, mixing multiple currencies using arbitrary or outdated spot exchange rates introduces significant financial risk and reporting inaccuracies.

USolve enforces a strict **Zero Currency Mixing Rule**:
- Every financial entity (payments, commissions, expenses, payouts, balances) carries an explicit ISO currency code (`INR` or `USD`).
- All calculations, balances, batches, and statements operate **strictly within a single currency boundary**.
- At no point are INR and USD figures summed together into a synthetic combined number.

---

## 2. Platform Multi-Currency Architecture

```mermaid
flowchart TD
    subgraph INR Domain (Domestic India)
        INR_Pay[INR Client Payments] --> INR_Ledger[INR Commission Ledger]
        INR_Ledger --> INR_Bal[INR Available Balance]
        INR_Bal --> INR_Batch[INR Weekly Payout Batches]
        INR_Exp[INR Operating Expenses] --> INR_PL[INR Profit & Loss Statement]
    end

    subgraph USD Domain (International)
        USD_Pay[USD Client Payments] --> USD_Ledger[USD Commission Ledger]
        USD_Ledger --> USD_Bal[USD Available Balance]
        USD_Bal --> USD_Batch[USD International Payout Batches]
        USD_Exp[USD Cloud & Tooling Costs] --> USD_PL[USD Profit & Loss Statement]
    end
```

---

## 3. UI Currency Switching

Across both Admin and Associate interfaces:
- `/admin/finance` provides an executive toggle between **INR (₹) India** and **USD ($) International**.
- `/portal/earnings` enables Growth Associates to inspect their domestic INR earnings separately from international USD referral rewards.
- Payout methods accommodate both domestic Indian details (UPI VPA, IFSC, Account Number) and international wire parameters (SWIFT/BIC, IBAN).
