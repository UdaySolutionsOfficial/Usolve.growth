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

## Phase 1 & Phase 2 Delivery Status
- **Public Corporate Website**: 11-section corporate homepage, 5 service pillars (`/services`), authentic philosophy (`/about`), verified case studies (`/work`), transparent associate recruitment (`/join-us`), 9-step journey (`/how-it-works`), categorized FAQ (`/faq`), corporate inquiries (`/contact`), legal compliance (`/privacy-policy`, `/terms`, `/associate-terms`).
- **Recruitment Engine**: Candidate application form with Turnstile spam protection, duplicate checks, sequential Application ID (`USV-APP-YYYY-000001`), and confirmation email dispatch.
- **Admin Recruitment Console**: Live at `/admin/recruitment` with real-time status filtering, search, candidate review modal, interviewer notes, status audit trail, and interview booking.
- **Employee & Associate Console**: Live at `/admin/employees` with sequential Employee ID (`USV-GA-YYYY-000001`), candidate prefill, invitation dispatch via Resend, and status lifecycle management.
- **Role-Based Access Control**: Live at `/admin/roles` with domain-based permission matrix, Super Admin protections, and custom role creation.
- **Associate Onboarding Setup**: Live at `/setup-account` for secure password establishment.
- **Security & RLS**: 7 new tables protected with strict PostgreSQL Row Level Security policies.
- **Edge Functions**: 3 Supabase Edge Functions (`submit-application`, `submit-inquiry`, `invite-associate`) with zero client secret exposure.
- **Type Checking**: 100% strict TypeScript compliance (`tsc --noEmit` exits with 0 errors).
- **Static Export**: 43 pre-rendered static routes compiled in `out/` for Cloudflare Pages.
