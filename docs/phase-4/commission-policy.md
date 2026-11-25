# USolve Growth Associate Commission Policy

## 1. Overview and Philosophy

The USolve Growth Associate program operates on a **merit-based referral model**. Associates are rewarded when a referred prospective client becomes an authentic, paying commercial client of USolve.

Commissions are tied to actual **qualifying paying clients**, defined as client accounts with at least 50% of the agreed contract value verified as collected by USolve finance administration.

---

## 2. Standard India Commission Policy (`INDIA_STANDARD`)

The default policy applied to all domestic Indian associates is defined in currency **INR (₹)**:

| Tier | Qualifying Client Threshold | Commission Per Client | Retrospective Benefit | Cumulative Earnings |
|---|---|---|---|---|
| **Standard Tier** | Clients 1, 2, 3, and 4 | **₹1,500** | None | ₹1,500 → ₹3,000 → ₹4,500 → ₹6,000 |
| **5-Client Milestone Tier** | Client 5 (Target Milestone) | **₹2,000** | **+₹500 top-up on Clients 1, 2, 3, and 4** (+₹2,000 total) | **₹10,000 Total** |
| **Growth Master Tier** | Client 6 and beyond | **₹2,000** | Retained at ₹2,000 indefinitely | ₹12,000, ₹14,000, ₹16,000... |

---

## 3. Retrospective Milestone Calculation Mechanics

When an associate qualifies their **5th client**:
1. Client #5 is entitled to **₹2,000**.
2. Clients #1, #2, #3, and #4 each receive an additional **₹500 retrospective top-up** ($4 \times ₹500 = ₹2,000$).
3. Total newly unlocked funds upon Client #5 qualification:
   $$\text{Client 5 Base } (₹2,000) + \text{Retrospective Top-ups } (₹2,000) = \mathbf{₹4,000}$$
4. Total cumulative earnings across the first 5 clients:
   $$4 \times ₹1,500 + ₹4,000 = \mathbf{₹10,000}$$ (exactly $5 \times ₹2,000$).

### Historical Integrity Rule
- Any previous payments already settled to the associate's bank account are **never modified or recalled**.
- Retrospective top-ups are credited as **new positive credit entries** (`milestone_topup`) in the ledger and added to the associate's live available balance.

---

## 4. International USD Policy (`US_STANDARD`)

For international referrals denominated in US Dollars:
- **Currency:** USD ($)
- **Standard Commission (Clients 1 to 4):** $100 per client
- **Milestone Target:** 5 clients
- **Milestone & Post-Milestone Commission:** $150 per client
- **Retrospective Top-up:** $50 per client on clients 1 to 4 ($200 bonus upon 5th client)
- **Total Milestone Earnings:** $750 across first 5 clients.

---

## 5. Discretionary Special Performance Bonuses

In addition to standard referral milestones, USolve management reserves the right to grant discretionary **Special Performance Bonuses** for extraordinary enterprise accounts, rapid deal closures, or strategic partner referrals.
- Recorded separately in `special_bonuses` table.
- Generates a distinct `special_bonus` credit in the ledger.
- Does not affect or alter standard tier milestones.
