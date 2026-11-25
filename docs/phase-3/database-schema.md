# Phase 3 Database Schema & Migrations
## PostgreSQL & Supabase Architecture

### 1. Migration File
- Location: `supabase/migrations/20250103000000_phase3_crm_and_portal.sql`
- Fully additive migration: preserves all existing Phase 1 & Phase 2 tables, views, and data.

### 2. Sequences
- `prospect_number_seq`: Generates sequential internal numbers for prospects.
- `referral_number_seq`: Generates sequential numbers for submitted referrals (`USV-REF-YYYY-000001`).
- `client_id_seq`: Generates sequential numbers for official clients (`USV-CL-YYYY-000001`).

### 3. Core Tables

1. **`services`**: Core service offerings, slug, short description, features, deliverables, and display order.
2. **`pricing_tiers`**: Standardized tiers (`starter`, `professional`, `enterprise`).
3. **`service_tier_prices`**: Multi-currency pricing matrix (`INR` and `USD`) per service tier.
4. **`prospects`**: Associate leads and submitted referrals with stage lifecycle, priority, and draft flags.
5. **`prospect_services`**: Junction mapping prospects to their requested service offerings.
6. **`referral_events`**: Audit log of all stage changes and actions for every referral.
7. **`crm_internal_notes`**: Private admin negotiation comments (strictly hidden from associates).
8. **`clients`**: Official converted corporate client accounts.
9. **`client_services`**: Junction mapping clients to their purchased service packages.
10. **`client_commercials`**: Confidential commercial contract amounts, currencies, and milestone targets.
11. **`crm_meetings`**: Scheduled pitch calls, video conferences, and agendas.
12. **`notifications`**: User alert inbox for referrals, stages, and administrative notices.
13. **`profile_change_requests`**: Audit requests from associates requesting updates to locked identity data.

### 4. Database Helper Functions
- `check_prospect_duplicate`: Validates email and normalized phone against clients and submitted referrals.
- `submit_referral_transaction`: Atomically converts a draft prospect into an official submitted referral with reference code.
- `approve_client_transaction`: Atomically converts a prospect into an active client record, logs commercial details, and updates referral stage.
