# USolve Growth Platform

Enterprise Business Platform for **USolve** — unifies corporate public website, executive administration console, and Growth Associate referral portal over a shared technical foundation.

---

## Technical Stack
- **Frontend Framework**: Next.js 14 (App Router)
- **UI Library & Styling**: React 18, Tailwind CSS, shadcn/ui primitives, Lucide React
- **Architecture**: Next.js Static HTML Export (`output: 'export'`) optimized for Cloudflare Pages
- **Backend & Database**: Supabase (PostgreSQL 15+) hosted in Mumbai (`ap-south-1`)
- **Security**: PostgreSQL Row Level Security (RLS) policies, Role-Based Access Control (RBAC), and Supabase Auth

---

## Project Structure
```
usolve-growth-platform/
├── docs/                   # Architecture, database schema, security & setup guides
│   ├── architecture/       # System overview & technology choices
│   ├── database/           # PostgreSQL ERD, RLS policies & constraints
│   ├── development/        # Phase status & verification audits
│   ├── security/           # RBAC rules, secrets & admin bootstrap
│   └── setup/              # Installation & environment variable references
├── public/                 # Static web assets & icons
├── src/
│   ├── app/                # Next.js App Router (Public, Auth, Admin, Portal)
│   ├── components/         # UI primitives, shared controls & navigation
│   ├── config/             # Company details, services & metadata
│   ├── features/           # Authentication, themes & permission hooks
│   ├── lib/                # Supabase browser client, utils & constants
│   └── types/              # TypeScript database & auth interfaces
├── supabase/
│   ├── migrations/         # Version-controlled SQL migrations
│   └── seed/               # Initial system roles and permissions seeds
├── .env.example            # Environment variable template
├── next.config.mjs         # Static export configuration
├── package.json            # Scripts & dependencies
├── tailwind.config.js      # USolve corporate design tokens & dark mode
└── tsconfig.json           # Strict TypeScript configuration
```

---

## Platform Roadmap Status (Phases 1–5 Completed)

- **Phase 1: Foundation Architecture** — Supabase Auth, RBAC, theme engine, responsive layouts.
- **Phase 2: Corporate Website & Associate Recruitment** — Public website, service showcases, associate career portal, onboarding application flow.
- **Phase 3: Associate Portal & Client Acquisition CRM** — Lead capture, deal stages, service rate cards, meetings scheduling.
- **Phase 4: Financial Operating System & Commission Engine** — Multi-currency collections, 5-client milestone retrospective calculation, ₹10,000 threshold, payout batches, business expenses.
- **Phase 5: Messaging, Projects, Telemetry & Production Launch** — USolve Connect 1-to-1 messaging, project delivery operations (Kanban/table), unified notifications hub, central immutable audit trail, executive analytics & 10 exportable CSV reports.

---

## Quick Start

### 1. Install & Configure
```bash
# Navigate to project
cd C:\Users\DELL\.gemini\antigravity\scratch\usolve-growth-platform

# Copy environment template
cp .env.example .env.local
```

Configure `.env.local` with your Supabase project credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

### 2. Apply Database Migration
Open your Supabase SQL Editor and execute:
- `supabase/migrations/20250101000000_initial_schema.sql`
- `supabase/seed/seed.sql`

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### 4. Build for Production (Static Export)
```bash
npm run build
```
Generates static assets in `out/` ready for Cloudflare Pages deployment.

---

## Phase Delivery Status

### Phase 1: Architecture, Authentication & Design System
- Core Next.js 14 static export architecture configured for Cloudflare Pages.
- Mumbai (`ap-south-1`) Supabase PostgreSQL database with strict Row Level Security.
- Role-Based Access Control (Super Admin, Admin, Manager, Associate, Client).
- Dark/light responsive theme provider and shared design system tokens.

### Phase 2: Corporate Website, Recruitment & Employee Management
- 11-section corporate homepage, service pages, portfolio case studies, and legal documents.
- Recruitment engine (`/join-us`) with Cloudflare Turnstile protection and email confirmation.
- Admin recruitment console (`/admin/recruitment`) with interview booking and applicant tracking.
- Associate employee directory (`/admin/employees`) with `USV-GA-YYYY-000001` ID generation.
- Role & permissions management console (`/admin/roles`).
- Account invitation and onboarding flow (`/setup-account`).

### Phase 3: Employee Portal, Prospect Management, Client CRM, Services & Pricing
- **Growth Associate Portal (`/portal`)**: Live dashboard with personalized greeting, real-time pipeline metrics, settlement schedule overview, and activity audit feed.
- **Prospects Management (`/portal/prospects`)**: Lead capture modal with draft saving, pitch notes, service selection, and formal forwarding to USolve.
- **Client Collision Prevention**: Phone normalization and lowercase email collision engine against active clients and ongoing referrals.
- **Admin Client Acquisition CRM (`/admin/crm`)**: Stage pipeline tracker, deal desk review modal, meeting scheduler, internal team notes, and CSV pipeline exports.
- **Official Client Conversion**: Sequential Client ID generation (`USV-CL-YYYY-000001`), commercial contract recording, and associate referral closure.
- **Commercial Confidentiality Fortress**: Strict RLS isolating `client_commercials` and `crm_internal_notes` so associates never see confidential contract values or company margins.
- **Services & Dynamic Pricing (`/admin/services` & `/portal/services`)**: Full service catalogue CRUD, multi-tier pricing matrix (`INR` / `USD`), and interactive associate pitch kit.
- **Profile & Settings (`/portal/profile` & `/portal/settings`)**: Immutable employee IDs, contact detail management, identity change audit requests, and Supabase password updates.
- **Notifications Hub**: Live topbar notification center alerting associates and admins of meetings and stage changes.
- **100% Quality & Build Verification**: TypeScript typecheck passes with 0 errors; production static export compiles all 43 pages cleanly into `out/`.

### Phase 4: Financial Management, Commission Engine, Weekly Settlements & Profit Analytics
- **Financial Operating System (`/admin/finance`)**: Real-time revenue realization, collection tracking, operating expenses, commission liabilities, and estimated Net Operating Profit analytics in separate `INR` and `USD` domains.
- **Client Payment Management (`/admin/finance/payments`)**: Manual entry of client payments (UPI, bank transfer, cash, card), bank receipt verification, 50% qualifying threshold trigger, rejections, and audit-logged reversals.
- **Commission Engine & Policies (`/admin/commissions`)**: Versioned commission policies (`INDIA_STANDARD` with ₹1,500 standard commission, ₹2,000 for client #5 with retrospective ₹500 top-ups across clients 1-4, and ₹2,000 post-milestone).
- **Special Performance Bonuses**: Discretionary management awards recorded in `special_bonuses` and credited to associate statements without disturbing tier counts.
- **Weekly Settlement Batches (`/admin/finance/payouts`)**: Automated draft batch compilation, review of associate banking methods, manual bank transfer execution, and bank UTR tracking.
- **Emergency Mid-Cycle Withdrawals**: Associates request on-demand disbursements up to their available balance; procedure locks reservations and clears via manual UTR completion.
- **Business Expense Management (`/admin/expenses`)**: Categorized operating overhead (SaaS subscriptions, cloud hosting, marketing) and direct billable project disbursements.
- **Associate Earnings Portal (`/portal/earnings`)**: Live available balance, 5-client milestone progress stepper, qualifying clients, immutable transaction statements, and bank/UPI destination setup.
- **Financial Confidentiality Fortress**: 24 Row-Level Security policies strictly sealing customer payment records, commercial contracts, and profit margins from Growth Associates.
- **Comprehensive Quality Verification**: 13/13 automated business integrity test scenarios passed; 0 TypeScript errors; 45 static pages cleanly prerendered into `out/`.
