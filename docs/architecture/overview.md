# USolve Growth Platform — Architecture Overview

## 1. System Vision & Architecture
The **USolve Growth Platform** is the unified technical foundation for **USolve**, a commercial technology and growth services agency providing:
- **Website Development** (Modern high-performance web platforms)
- **Software Development** (Custom SaaS, business automation, and multi-tenant architectures)
- **Digital Marketing** (Performance campaigns, SEO, and funnels)
- **Content Creation** (Corporate B2B editorial and video production)
- **Meta Advertising** (Enterprise paid social acquisition with ROAS optimization)

The platform unifies three distinct operational experiences over a single central database, shared design system, and unified codebase.

```
+-------------------------------------------------------------------------+
|                        USOLVE GROWTH PLATFORM                           |
+--------------------+--------------------------------+-------------------+
|   Public Website   |        Admin Dashboard         |  Associate Portal |
|  (Corporate/Lead)  | (Business Management Console)  | (Referral/Comms)  |
+--------------------+--------------------------------+-------------------+
|                  Shared Next.js 14 App Router (React 18)                |
|                  Tailwind CSS Design System + Dark Mode                 |
+-------------------------------------------------------------------------+
|                Supabase Auth (Persistent Sessions / RBAC)               |
+-------------------------------------------------------------------------+
|                Supabase PostgreSQL (Mumbai ap-south-1)                  |
|                Strict Row Level Security (RLS) Policies                 |
+-------------------------------------------------------------------------+
```

---

## 2. The Three Connected Experiences

### A. Public Website (`/`, `/services`, `/careers`)
- **Audience:** Prospective B2B enterprise clients and potential Growth Associate candidates.
- **Tone:** Premium editorial SaaS and high-end technology company aesthetic.
- **Design:** Clean typography, restrained blue accent palette, high contrast, accessible navigation, and responsive layouts.

### B. Admin Dashboard (`/admin/*`)
- **Audience:** USolve executives, department heads, and operations staff.
- **Tone:** Analytical, precise, business-oriented enterprise SaaS.
- **Capabilities (Phase 1 Foundational Structure):**
  1. Overview (`/admin`)
  2. Recruitment (`/admin/recruitment`)
  3. Employee Management (`/admin/employees`)
  4. Employee Performance (`/admin/performance`)
  5. Role & Permissions (`/admin/roles`)
  6. Client CRM (`/admin/crm`)
  7. Projects (`/admin/projects`)
  8. Services & Pricing (`/admin/services`)
  9. Revenue & Finance (`/admin/finance`)
  10. Commission Management (`/admin/commissions`)
  11. Expenses (`/admin/expenses`)
  12. Messages (`/admin/messages`)
  13. Reports & Analytics (`/admin/analytics`)
  14. Notifications (`/admin/notifications`)
  15. Audit Logs (`/admin/audit`)
  16. Settings (`/admin/settings`)

### C. Growth Associate Portal (`/portal/*`)
- **Audience:** Commission-based referral partners and growth affiliates.
- **Tone:** Welcoming, motivational, transparent, and easy to use.
- **Capabilities (Phase 1 Foundational Structure):**
  1. Dashboard (`/portal`)
  2. My Prospects (`/portal/prospects`)
  3. My Earnings (`/portal/earnings`)
  4. Messages (`/portal/messages`)
  5. Services & Pricing (`/portal/services`)
  6. My Profile (`/portal/profile`)
  7. Account Settings (`/portal/settings`)

---

## 3. Technology Stack & Selection Rationale

| Layer | Technology | Selection Rationale |
|---|---|---|
| **Framework** | Next.js 14 (App Router) | Leading React framework with proven static export support and strict TypeScript integration. |
| **Language** | TypeScript (Strict) | Enforces type safety, eliminates runtime reference errors, and ensures clean database entity mapping. |
| **Styling** | Tailwind CSS v3 | Utility-first CSS providing atomic styling, custom CSS variables, dark mode switching, and small bundle size. |
| **Component Primitives** | shadcn/ui + CVA | Accessible, headless, unstyled primitives with consistent border radii and focus management. |
| **Icons** | Lucide React | Tree-shakeable, clean, modern vector iconography. |
| **Database** | Supabase (PostgreSQL 15+) | Enterprise ACID database located in Mumbai (`ap-south-1`) with built-in RLS and Auth. |
| **Authentication** | Supabase Auth | Battle-tested session management, secure cookies/localStorage, and role mapping. |
| **Hosting Target** | Cloudflare Pages (`output: 'export'`) | Global CDN static delivery with zero cold starts and low operational overhead. |

---

## 4. Hosting Strategy & Static Export Implications

The platform is configured with `output: 'export'` in `next.config.mjs`.

### Implications & Design Choices:
1. **No Next.js Server Actions or Node.js API Middleware:**
   - Client routing performs dynamic data fetching directly via `@supabase/supabase-js`.
   - All authorization and data confidentiality are enforced at the PostgreSQL database level using **Row Level Security (RLS)**.
2. **Zero Backend Secret Leakage:**
   - Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are used in client bundles.
   - Neither `service_role` keys nor database passwords exist in frontend code.
3. **Future Scalability:**
   - Privileged operations in Phase 2 (such as commission calculations and payout disbursements) will be authored in secure Supabase PostgreSQL database functions and Supabase Edge Functions.
