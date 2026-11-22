# Transactional Email Configuration (Resend) — USolve Growth Platform

## 1. Overview
All transactional emails across the platform (candidate application confirmations, associate onboarding invitations, and business inquiry alerts) are delivered through **Resend** via secure Supabase Edge Functions.

---

## 2. Security Architecture: Zero Secret Leakage

- **Zero Client Exposure**: The Resend API Key (`re_...`) is **never** included in client-side code, `.env.local`, or Next.js build bundles.
- **Edge Function Secrets**: The Resend API Key is stored exclusively inside the Supabase Edge runtime secret vault:
  ```bash
  # Supabase CLI or Dashboard
  supabase secrets set RESEND_API_KEY="re_your_api_key_here"
  supabase secrets set RESEND_FROM_EMAIL="USolve Team <team@usolve.in>"
  ```

---

## 3. Resend Domain Verification Guide

To achieve 100% email deliverability and avoid spam classification:

### Step 1: Create Resend Account & Add Domain
1. Sign up at [https://resend.com](https://resend.com).
2. Go to **Domains** -> **Add Domain**.
3. Enter your corporate sending domain: `usolve.in` (or subdomain `mail.usolve.in`).

### Step 2: Configure DNS Records at Domain Registrar
Resend will provide 3 DNS records:
1. **DKIM Record**: TXT record (e.g. `resend._domainkey.usolve.in`) for cryptographic signature verification.
2. **SPF Record**: MX and TXT records to authenticate Resend mail servers.
3. **DMARC Record**: TXT record (`_dmarc.usolve.in`) with `v=DMARC1; p=none;`.

### Step 3: Obtain API Key
1. In Resend Dashboard, go to **API Keys** -> **Create API Key**.
2. Name: `USolve Growth Platform Production`.
3. Permission: `Sending access`.
4. Copy the API Key (`re_...`).

---

## 4. Email Templates in Supabase Edge Functions

1. **Candidate Confirmation (`submit-application`)**:
   - Sent immediately upon application submission.
   - Includes official Application Number (`USV-APP-YYYY-000001`), candidate name, position, and next steps timeline.
2. **Associate Onboarding Invite (`invite-associate`)**:
   - Branded invitation sent to newly hired Growth Associates.
   - Includes their formal Employee ID (`USV-GA-YYYY-000001`), official company greeting, and single-use password activation link.
3. **Inquiry Notification (`submit-inquiry`)**:
   - Admin alert dispatched to USolve executive inbox whenever a client submits a corporate inquiry on `/contact`.
