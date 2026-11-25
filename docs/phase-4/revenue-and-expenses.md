# Revenue Recognition & Business Expense Classification

## 1. Verified Revenue Accounting

In strict accordance with sound financial governance, USolve distinguishes between:
1. **Contracted Project Value:** The total commercial fee agreed upon in proposals and agreements (`client_commercials.agreed_project_amount`).
2. **Recorded Cash Receipts:** Payment claims entered into the system pending bank verification (`client_payments` with `status = 'recorded'`).
3. **Verified Collections:** Cash receipts confirmed against bank statements (`client_payments` with `status = 'verified'`).

Only **Verified Collections** are recognized as realized corporate revenue in the Operating Statement.

---

## 2. Business Expense Categorization

Operating costs are classified into distinct categories in `public.expense_categories`:

| Category Slug | Category Name | Type | Description |
|---|---|---|---|
| `hosting_infrastructure` | Cloud & Hosting | Overhead | AWS, Vercel, Cloudflare, Supabase, domain registrations |
| `software_saas` | Software & Tooling | Overhead | Adobe, Figma, GitHub, Google Workspace, OpenAI, Midjourney |
| `marketing_ads` | Advertising & Marketing | Overhead | Meta ad spend, Google Ads, creative assets |
| `direct_project_costs` | Client Project Costs | Direct Billable | Custom 3D assets, commercial fonts, paid plugins billed to a specific client |
| `contractor_freelance` | Freelance & Contractors | Overhead/Direct | Specialized engineering or design contractors |
| `legal_compliance` | Legal & Compliance | Overhead | Corporate filings, accounting fees, trademark registrations |
| `office_supplies` | Operations & Admin | Overhead | Hardware, equipment, general administration |
| `other` | Miscellaneous | Overhead | Incidental disbursements |

---

## 3. Direct vs Indirect Expenses

- When an expense has `related_client_id` populated, it is tagged as a **Direct Project Cost**. This enables gross margin calculations on a per-client and per-project basis.
- When `related_client_id` is null, the expense is treated as **General Operating Overhead**.
