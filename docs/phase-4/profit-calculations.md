# Net Operating Profit Calculation & Accounting Policy

## 1. Estimated Net Operating Profit Formula

USolve uses a hybrid GAAP cash/accrual operating model to report economic performance with audit-grade precision:

$$\begin{aligned}
\text{Net Operating Profit} = &\phantom{-}\text{Verified Client Collections} \\
&-\text{Direct Billable Project Expenses} \\
&-\text{General Operating Overhead} \\
&-\text{Earned Associate Commission Expense}
\end{aligned}$$

---

## 2. Commission Expense vs Payout Liability Accounting

A critical accounting principle implemented in USolve is the avoidance of double-counting commission costs:

1. **When Commission is Earned (Credit):**
   When a client reaches 50% verified collection, the commission ($₹1,500$ standard or $₹2,000$ milestone) is credited to the associate.
   - At this moment, it is recognized as an **Earned Commission Expense** on the company's operating statement.
   - Simultaneously, an equal **Commission Liability** is established on the company's balance sheet.
2. **When Commission is Settled (Debit):**
   When the weekly batch or emergency payout is paid out and confirmed with a bank UTR:
   - This transaction **reduces the outstanding Commission Liability**.
   - It is an operational cash flow debit and **must not be counted as a second expense** on the operating statement.

---

## 3. Example Scenario Walkthrough

| Accounting Item | Transaction | Impact on Cash | Impact on Profit | Outstanding Liability |
|---|---|---|---|---|
| Customer Pays 50% Advance | +₹50,000 | +₹50,000 | +₹50,000 | ₹0 |
| Client Commission Qualified | ₹1,500 | ₹0 | -₹1,500 | ₹1,500 |
| Cloud Hosting Bill Paid | -₹5,000 | -₹5,000 | -₹5,000 | ₹1,500 |
| **Interim P&L** | — | **+₹45,000** | **+₹43,500** | **₹1,500** |
| Commission Settled to Associate | -₹1,500 | -₹1,500 | ₹0 *(No double deduction)* | ₹0 |
| **Final Period Summary** | — | **+₹43,500** | **+₹43,500** | **₹0** |

This guarantees that economic profit and cash position reconcile with zero discrepancies.
