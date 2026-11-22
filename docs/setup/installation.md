# USolve Growth Platform — Installation & Developer Guide

## 1. Prerequisites
Ensure your local development machine has the following tools installed:
- **Node.js**: v18.17.0+ or v20.x / v24.x (Tested on Node v24.13.1)
- **npm**: v9.x or v10.x / v11.x (Tested on npm 11.8.0)
- **Git**: v2.30+ (Tested on Git 2.50.0.windows.1)

---

## 2. Quick Setup

### Step 1: Navigate to Project Directory
```bash
cd C:\Users\DELL\.gemini\antigravity\scratch\usolve-growth-platform
```

### Step 2: Configure Environment Variables
Copy the environment template:
```bash
cp .env.example .env.local
```
Open `.env.local` and enter your Supabase project credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

### Step 3: Run Database Migrations
Open your Supabase Dashboard SQL Editor and execute:
1. `supabase/migrations/20250101000000_initial_schema.sql`
2. `supabase/seed/seed.sql`

### Step 4: Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 3. Available NPM Scripts

| Command | Action |
|---|---|
| `npm run dev` | Starts local Next.js development server at `localhost:3000` with hot reloading. |
| `npm run typecheck` | Executes TypeScript strict compiler checking (`tsc --noEmit`). |
| `npm run build` | Compiles an optimized production build with static export to `out/`. |
| `npm run lint` | Runs ESLint analysis for code quality and syntax standards. |

---

## 4. Production Deployment to Cloudflare Pages

1. Push your repository to GitHub.
2. In the **Cloudflare Dashboard**, navigate to **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git**.
3. Configure the build parameters:
   - **Framework preset**: `Next.js (Static HTML Export)`
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
   - **Node.js version**: `20.x` or `24.x`
4. Add your environment variables in the Cloudflare Pages settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
5. Click **Save and Deploy**.
