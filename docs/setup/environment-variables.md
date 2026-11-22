# USolve Growth Platform — Environment Variables Guide

This document provides a clear, beginner-friendly reference for all configuration variables required by the USolve Growth Platform in Phase 1.

---

## 1. Environment Variable Catalog

| Variable Name | Exposure | Required in Phase 1 | Purpose | Location |
|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | **Public** (Browser-safe) | **Yes** | Connects the application to your central Supabase PostgreSQL project. | Supabase Dashboard -> Project Settings -> API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Public** (Browser-safe) | **Yes** | Client API key used to query tables permitted by PostgreSQL Row Level Security. | Supabase Dashboard -> Project Settings -> API |

> [!IMPORTANT]
> **No Secret Keys in Phase 1:**
> You do **NOT** need `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` in your `.env.local` file. Never prefix secret keys with `NEXT_PUBLIC_` or commit them to source control.

---

## 2. Beginner Step-by-Step Configuration Guide

Follow these steps one by one to obtain and configure your Supabase project credentials.

### Step 1: Open Supabase
1. Go to [https://supabase.com](https://supabase.com) in your browser.
2. Sign in to your Supabase account (or create a free account if you do not have one).

### Step 2: Create or Select Your Project
1. In the Supabase Dashboard, click **New Project**.
2. Set the project name to: `USolve Growth Platform`
3. Set a strong database password (store it securely in your password manager).
4. Select the **Region**: **South Asia (Mumbai) — ap-south-1** (chosen for optimal latency for India operations).
5. Select the **Free Tier** plan.
6. Click **Create new project** and wait 1–2 minutes for the database to provision.

### Step 3: Locate Your API Credentials
1. In your project dashboard, click the **Settings** (gear icon) in the bottom-left sidebar.
2. Click **API** under Project Settings.
3. Locate the **Project URL**:
   - Format: `https://[project-ref].supabase.co`
   - Copy this value. This is your `NEXT_PUBLIC_SUPABASE_URL`.
4. Locate the **Project API keys**:
   - Look for the key labeled `anon` / `public` (or modern `publishable`).
   - Copy this key string. This is your `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

### Step 4: Configure `.env.local`
1. In your project folder `usolve-growth-platform`, open or create a file named `.env.local`.
2. Paste the following lines, substituting your actual values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-actual-anon-key-here
   ```
3. Save the file.
4. Restart your development server (`npm run dev`) or refresh your browser.
