# Cloudflare Pages Static Deployment Guide — USolve Growth Platform

## 1. Root Cause Analysis of Previous Failure

### What Went Wrong
The previous deployment failed with:
```
ERROR Next.js version 14.2.35 is not supported by the Next.js team.
┌─────────────────────────────┐
│ OpenNext — Cloudflare build │
└─────────────────────────────┘
✘ [ERROR] Running custom build `npx opennextjs-cloudflare build` failed.
Failed: error occurred while running deploy command (npx wrangler deploy)
```

### Why It Happened
1. **Cloudflare Workers vs. Cloudflare Pages**: A Cloudflare **Workers** service was initialized instead of a Cloudflare **Pages** project.
2. **OpenNext Invocation**: When Cloudflare deploys a Worker from a Git repository containing Next.js, it automatically executes `npx wrangler deploy`, which triggers the `@opennextjs/cloudflare` adapter to attempt packaging Next.js server-side SSR functions into a V8 Worker.
3. **OpenNext Version Check**: OpenNext rejected Next.js `14.2.35` because it has a strict hardcoded compatibility check for SSR adapters.
4. **Incorrect Architecture**: USolve is explicitly designed as a **Static HTML Export (`output: 'export'`)**, not an SSR Worker. It does not need OpenNext, Node server runtimes, or `wrangler deploy`.

---

## 2. Project Inspection & Verification Audit

| Inspection Item | Verified Setting | Status |
| :--- | :--- | :--- |
| **Next.js Version** | `14.2.35` in `package.json` | **Preserved** (No upgrade needed) |
| **Build Script** | `"build": "next build"` | **Verified** |
| **Static Export Configuration** | `output: 'export'` in `next.config.mjs` | **Verified** |
| **Directory Routing** | `trailingSlash: true` in `next.config.mjs` | **Verified** |
| **Image Optimization** | `images: { unoptimized: true }` in `next.config.mjs` | **Verified** |
| **Wrangler / OpenNext Dependencies** | None in `package.json` | **Verified** (Clean standard Next.js) |
| **Server-Side Features** | Zero `'use server'`, zero `route.ts`, zero `middleware.ts` | **Verified** |
| **Static Output Generation** | `npm run build` compiles **43/43** static routes into `out/` | **Verified** |
| **Index File Presence** | `out/index.html` (139 KB) generated cleanly | **Verified** |
| **Production Git Branch** | `main` (commit `164d627`, up to date with `origin/main`) | **Verified** |

---

## 3. Verified Cloudflare Pages Configuration Settings

When setting up the deployment in the Cloudflare dashboard, use the following exact settings:

| Configuration Field | Exact Setting | Note |
| :--- | :--- | :--- |
| **Product Type** | **Pages** (NOT Workers) | Found under *Workers & Pages -> Create application -> Pages* |
| **Deployment Method** | **Connect to Git** | Select `UdaySolutionsOfficial/Usolve.growth` |
| **Production Branch** | `main` | Verified branch containing all Phase 2 code |
| **Framework Preset** | `Next.js (Static HTML Export)` | Cloudflare's official preset for static Next.js |
| **Build Command** | `npm run build` | Runs Next.js compiler with static export |
| **Build Output Directory** | `out` | Points directly to the exported static HTML folder |
| **Root Directory** | `/` | Root of the repository |
| **Deploy Command** | *None / Leave Empty* | Do NOT use `wrangler deploy` |

---

## 4. Environment Variables Configuration (Cloudflare Pages)

In the Cloudflare Pages project settings, navigate to **Settings** -> **Environment variables** (for both Production and Preview):

| Variable Name | Value | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<your-project-ref>.supabase.co` | Supabase API URL (Public safe) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `<your-supabase-publishable-key>` | Supabase Anon Key (Public safe) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | *(Optional in dev, production Turnstile key in live)* | Anti-spam widget key |

> [!IMPORTANT]
> **Zero Secret Leakage**:
> NEVER add `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, or `CLOUDFLARE_TURNSTILE_SECRET_KEY` to Cloudflare Pages environment variables.
> Privileged secrets belong strictly in **Supabase Dashboard -> Edge Functions -> Secrets**.

---

## 5. Step-by-Step Setup in Cloudflare Dashboard

1. Log in to [https://dash.cloudflare.com/](https://dash.cloudflare.com/).
2. Select your account.
3. In the left navigation, click **Workers & Pages**.
4. Click **Create application** (blue button).
5. **CRITICAL STEP**: Click on the **Pages** tab at the top (do **NOT** click "Create Worker").
6. Click **Connect to Git**.
7. Select your GitHub account (`UdaySolutionsOfficial`) and repository (`Usolve.growth`).
8. In the **Set up builds and deployments** screen:
   - **Project name**: `usolve-growth` (or your preferred name)
   - **Production branch**: `main`
   - **Framework preset**: Select **Next.js (Static HTML Export)** from the dropdown.
   - Verify that **Build command** is `npm run build`.
   - Verify that **Build output directory** is `out`.
   - Verify that **Root directory** is `/`.
9. Expand **Environment variables (advanced)**:
   - Add `NEXT_PUBLIC_SUPABASE_URL`
   - Add `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
10. Click **Save and Deploy**.
