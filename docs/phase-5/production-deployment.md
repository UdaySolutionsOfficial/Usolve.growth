# Production Deployment & Launch Guide

## 1. Cloudflare Pages Deployment
- **Framework Preset**: Next.js (Static HTML Export)
- **Build Command**: `npx next build` or `npm run build`
- **Build Output Directory**: `out`
- **Root Directory**: `/`

## 2. Environment Variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY` (optional for transactional emails)

## 3. Database Execution
- Single manual step: Execute `supabase/migrations/20250105000000_phase5_messaging_projects_audit.sql` in the Supabase SQL Editor.
