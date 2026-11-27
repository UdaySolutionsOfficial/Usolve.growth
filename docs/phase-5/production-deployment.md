# Production Deployment & Launch Guide

## 1. Cloudflare Pages Deployment
- **Product Type**: Cloudflare **Pages** (Connect to Git -> `UdaySolutionsOfficial/Usolve.growth`)
- **Production Branch**: `main`
- **Framework Preset**: Next.js (Static HTML Export)
- **Build Command**: `npm run build`
- **Build Output Directory**: `out`
- **Root Directory**: `/`

## 2. Environment Variables
### Cloudflare Pages (Build-Time Public Variables)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` also supported)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (optional in dev; production Turnstile key for live)

### Supabase Edge Functions Secrets (NEVER add to Cloudflare Pages)
- `SUPABASE_SERVICE_ROLE_KEY` (auto-injected in Supabase Edge runtime)
- `RESEND_API_KEY` (optional for transactional emails)
- `TURNSTILE_SECRET_KEY` (server-side Turnstile verification)

## 3. Database Migrations
Ensure all SQL migrations in `supabase/migrations/` (`20250101000000` through `20250105000000`) have been executed in order in the Supabase SQL Editor.

