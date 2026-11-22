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

## Phase 1 Delivery Status
- **Public Website Foundation**: Live at `/`, `/services`, `/careers`
- **Corporate Login**: Live at `/login` with role-aware routing
- **Admin Dashboard**: Live at `/admin` with 16 structural modules
- **Associate Portal**: Live at `/portal` with 7 structural modules
- **Security & RLS**: 5 PostgreSQL tables protected with Row Level Security
- **Type Checking**: 100% strict TypeScript compliance (0 errors)
- **Static Export**: 31 pre-rendered static routes in `out/`
