# Cloudflare Turnstile Spam Protection — USolve Growth Platform

## 1. Overview
To protect public forms (`/join-us` candidate application form and `/contact` inquiry form) from spam bots, credential stuffing, and automated abuse without annoying users with CAPTCHA puzzles, the platform integrates **Cloudflare Turnstile**.

---

## 2. Test Keys for Offline & Local Development

For seamless local development, testing, and continuous integration, Turnstile supports dummy keys:
- **Always Pass Sitekey**: `1x00000000000000000000AA`
- **Always Pass Secret Key**: `1x0000000000000000000000000000000AA`

If `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is omitted from `.env.local`, the client component `TurnstileWidget` gracefully defaults to the Cloudflare always-pass test key in non-production environments.

---

## 3. Production Cloudflare Turnstile Setup

### Step 1: Create Turnstile Widget in Cloudflare
1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com).
2. Navigate to **Turnstile** in the left sidebar.
3. Click **Add Site**.
4. Configure widget settings:
   - **Site name**: `USolve Growth Platform`
   - **Domain**: `usolve.in` (and your preview domains, e.g. `*.pages.dev`, `localhost`)
   - **Widget Mode**: `Managed` (Cloudflare automatically decides when non-interactive challenge is sufficient).
5. Click **Create**.

### Step 2: Retrieve Keys
Cloudflare displays:
- **Site Key**: Public identifier safe for frontend browser code (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`).
- **Secret Key**: Privileged token used strictly for server-side verification.

### Step 3: Configure Environment Variables
1. **Frontend (`.env.local`)**:
   ```bash
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4AAAAAAA...
   ```
2. **Supabase Edge Functions Vault**:
   ```bash
   supabase secrets set CLOUDFLARE_TURNSTILE_SECRET_KEY="0x4AAAAAAA..."
   ```

---

## 4. Verification Workflow

```mermaid
sequenceDiagram
    autonumber
    actor User as Candidate / Client
    participant Browser as Next.js Browser Client
    participant Cloudflare as Cloudflare Turnstile Service
    participant Edge as Supabase Edge Function
    participant DB as PostgreSQL Database

    User->>Browser: Enters form details
    Browser->>Cloudflare: Renders Turnstile widget
    Cloudflare-->>Browser: Generates cf-turnstile-response token
    User->>Browser: Clicks Submit
    Browser->>Edge: POST request with form payload + turnstileToken
    Edge->>Cloudflare: POST https://challenges.cloudflare.com/turnstile/v0/siteverify
    Cloudflare-->>Edge: Returns { success: true }
    Edge->>DB: Inserts record & triggers Resend email
    Edge-->>Browser: HTTP 200 OK
    Browser-->>User: Displays success confirmation
```
