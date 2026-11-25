-- ==============================================================================
-- USOLVE GROWTH PLATFORM — PHASE 4 DATABASE MIGRATION
-- Financial Management, Payment Verification, Commission Engine,
-- Weekly Settlements, Revenue, Expenses & Profit Analytics
-- ==============================================================================

-- 1. SEQUENCES & CODE GENERATORS
CREATE SEQUENCE IF NOT EXISTS public.payment_number_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.commission_number_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.payout_batch_number_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.payout_number_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.expense_number_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.ledger_entry_number_seq START WITH 1 INCREMENT BY 1;

-- 1.1 Helper functions for human-readable financial identifiers
CREATE OR REPLACE FUNCTION public.generate_payment_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.payment_number_seq');
BEGIN
    RETURN 'USV-PAY-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_commission_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.commission_number_seq');
BEGIN
    RETURN 'USV-COM-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_payout_batch_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.payout_batch_number_seq');
BEGIN
    RETURN 'USV-BATCH-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_payout_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.payout_number_seq');
BEGIN
    RETURN 'USV-PAYO-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_expense_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.expense_number_seq');
BEGIN
    RETURN 'USV-EXP-' || v_year || '-' || lpad(v_num::text, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_ledger_entry_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_year TEXT := to_char(CURRENT_DATE, 'YYYY');
    v_num INT := nextval('public.ledger_entry_number_seq');
BEGIN
    RETURN 'USV-TX-' || v_year || '-' || lpad(v_num::text, 7, '0');
END;
$$;

-- ==============================================================================
-- 2. CLIENT PAYMENTS (Manual Verification Ledger)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.client_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_number TEXT UNIQUE NOT NULL DEFAULT public.generate_payment_number(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
    commercial_id UUID REFERENCES public.client_commercials(id) ON DELETE SET NULL,
    amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    payment_method TEXT NOT NULL CHECK (payment_method IN ('upi', 'bank_transfer', 'cash', 'card', 'other')),
    transaction_reference TEXT NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    payment_notes TEXT,
    proof_attachment_url TEXT,
    status TEXT NOT NULL DEFAULT 'recorded' CHECK (status IN ('recorded', 'verified', 'rejected', 'reversed')),
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    rejection_reason TEXT,
    reversal_reason TEXT,
    reversed_at TIMESTAMPTZ,
    reversed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_payments_client ON public.client_payments(client_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.client_payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_received_at ON public.client_payments(received_at);

-- ==============================================================================
-- 3. COMMISSION POLICIES & MARKET CONFIGURATION
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.commission_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_code TEXT UNIQUE NOT NULL,
    policy_name TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'India',
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    standard_commission NUMERIC(14, 2) NOT NULL DEFAULT 1500.00,
    milestone_client_count INT NOT NULL DEFAULT 5,
    milestone_commission_per_client NUMERIC(14, 2) NOT NULL DEFAULT 2000.00,
    post_milestone_commission NUMERIC(14, 2) NOT NULL DEFAULT 2000.00,
    eligibility_percentage NUMERIC(5, 2) NOT NULL DEFAULT 50.00,
    milestone_scope TEXT NOT NULL DEFAULT 'lifetime' CHECK (milestone_scope IN ('lifetime', 'yearly', 'quarterly', 'monthly')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    effective_from TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    effective_to TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Associate policy assignment (allows custom international policies)
CREATE TABLE IF NOT EXISTS public.associate_commission_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    associate_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    policy_id UUID NOT NULL REFERENCES public.commission_policies(id) ON DELETE RESTRICT,
    assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_associate_policy UNIQUE(associate_id, policy_id)
);

-- ==============================================================================
-- 4. COMMISSION ENTITLEMENTS & LEDGER
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.commission_entitlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    commission_number TEXT UNIQUE NOT NULL DEFAULT public.generate_commission_number(),
    associate_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
    referral_id UUID REFERENCES public.prospects(id) ON DELETE SET NULL,
    policy_id UUID NOT NULL REFERENCES public.commission_policies(id) ON DELETE RESTRICT,
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    client_rank_at_qualification INT NOT NULL,
    base_entitlement NUMERIC(14, 2) NOT NULL,
    milestone_topup_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    total_entitlement NUMERIC(14, 2) NOT NULL,
    total_settled_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'earned' CHECK (status IN ('awaiting_qualification', 'earned', 'available', 'partially_settled', 'fully_settled', 'on_hold', 'adjusted')),
    qualified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_client_commission UNIQUE (client_id)
);

CREATE INDEX IF NOT EXISTS idx_entitlements_associate ON public.commission_entitlements(associate_id, status);
CREATE INDEX IF NOT EXISTS idx_entitlements_client ON public.commission_entitlements(client_id);

-- Commission ledger entries (Immutable financial transaction history)
CREATE TABLE IF NOT EXISTS public.commission_ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_number TEXT UNIQUE NOT NULL DEFAULT public.generate_ledger_entry_number(),
    entitlement_id UUID REFERENCES public.commission_entitlements(id) ON DELETE SET NULL,
    associate_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    entry_type TEXT NOT NULL CHECK (entry_type IN (
        'standard_commission',
        'milestone_topup',
        'special_bonus',
        'manual_adjustment',
        'settlement_payout',
        'payout_reservation',
        'reservation_release',
        'reversal'
    )),
    amount NUMERIC(14, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    description TEXT NOT NULL,
    reference_id TEXT,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ledger_associate ON public.commission_ledger_entries(associate_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ledger_entitlement ON public.commission_ledger_entries(entitlement_id);

-- Special Performance Bonuses
CREATE TABLE IF NOT EXISTS public.special_bonuses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    associate_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected', 'settled')),
    approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_bonuses_associate ON public.special_bonuses(associate_id, status);

-- ==============================================================================
-- 5. ASSOCIATE PAYOUT METHODS & EMERGENCY REQUESTS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.associate_payout_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    associate_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    method_type TEXT NOT NULL CHECK (method_type IN ('upi', 'bank_transfer', 'international_wire', 'paypal')),
    is_primary BOOLEAN NOT NULL DEFAULT true,
    upi_id TEXT,
    upi_phone TEXT,
    bank_name TEXT,
    account_holder_name TEXT,
    account_number TEXT,
    masked_account_number TEXT,
    ifsc_code TEXT,
    swift_bic TEXT,
    iban TEXT,
    country TEXT NOT NULL DEFAULT 'India',
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    is_verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_payout_methods_associate ON public.associate_payout_methods(associate_id, is_primary);

-- Emergency Payout Requests
CREATE TABLE IF NOT EXISTS public.payout_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number TEXT UNIQUE NOT NULL DEFAULT public.generate_payout_number(),
    associate_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    requested_amount NUMERIC(14, 2) NOT NULL CHECK (requested_amount > 0),
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    payout_method_id UUID REFERENCES public.associate_payout_methods(id) ON DELETE SET NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'paid', 'cancelled')),
    admin_notes TEXT,
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    transaction_reference TEXT,
    proof_attachment_url TEXT,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_payout_requests_associate ON public.payout_requests(associate_id, status);
CREATE INDEX IF NOT EXISTS idx_payout_requests_status ON public.payout_requests(status);

-- ==============================================================================
-- 6. WEEKLY PAYOUT BATCHES & SETTLEMENT ITEMS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.payout_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_number TEXT UNIQUE NOT NULL DEFAULT public.generate_payout_batch_number(),
    title TEXT NOT NULL,
    period_start_date DATE NOT NULL,
    period_end_date DATE NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    total_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    associate_count INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'processing', 'completed', 'cancelled')),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.payout_batch_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID NOT NULL REFERENCES public.payout_batches(id) ON DELETE CASCADE,
    associate_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    payout_method_id UUID REFERENCES public.associate_payout_methods(id) ON DELETE SET NULL,
    payable_amount NUMERIC(14, 2) NOT NULL CHECK (payable_amount > 0),
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'failed', 'on_hold')),
    transaction_reference TEXT,
    proof_attachment_url TEXT,
    paid_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_batch_associate UNIQUE(batch_id, associate_id)
);

CREATE INDEX IF NOT EXISTS idx_batch_items_batch ON public.payout_batch_items(batch_id, status);
CREATE INDEX IF NOT EXISTS idx_batch_items_associate ON public.payout_batch_items(associate_id);

-- ==============================================================================
-- 7. EXPENSE MANAGEMENT
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.expense_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.business_expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    expense_number TEXT UNIQUE NOT NULL DEFAULT public.generate_expense_number(),
    category_id UUID NOT NULL REFERENCES public.expense_categories(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    description TEXT,
    amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('upi', 'bank_transfer', 'credit_card', 'debit_card', 'cash', 'other')),
    vendor_name TEXT,
    related_client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    receipt_url TEXT,
    recorded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_expenses_category ON public.business_expenses(category_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.business_expenses(payment_date);

-- ==============================================================================
-- 8. CORE FINANCIAL STORED PROCEDURES (Atomic & Transactional)
-- ==============================================================================

-- 8.1 FINANCIAL SUMMARY HELPER (Calculates live balances for an associate)
CREATE OR REPLACE FUNCTION public.get_associate_financial_summary(
    p_associate_id UUID,
    p_currency TEXT DEFAULT 'INR'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_total_earned NUMERIC(14, 2) := 0.00;
    v_total_settled NUMERIC(14, 2) := 0.00;
    v_pending_reservations NUMERIC(14, 2) := 0.00;
    v_available_balance NUMERIC(14, 2) := 0.00;
    v_qualifying_count INT := 0;
    v_milestone_target INT := 5;
    v_standard_earned NUMERIC(14, 2) := 0.00;
    v_milestone_bonuses NUMERIC(14, 2) := 0.00;
    v_special_bonuses NUMERIC(14, 2) := 0.00;
BEGIN
    -- 1. Qualifying clients count and standard/milestone commission
    SELECT 
        COALESCE(COUNT(*), 0),
        COALESCE(SUM(base_entitlement), 0.00),
        COALESCE(SUM(milestone_topup_amount), 0.00)
    INTO 
        v_qualifying_count,
        v_standard_earned,
        v_milestone_bonuses
    FROM public.commission_entitlements
    WHERE associate_id = p_associate_id
      AND currency = p_currency
      AND status NOT IN ('on_hold');

    -- 2. Special bonuses
    SELECT COALESCE(SUM(amount), 0.00)
    INTO v_special_bonuses
    FROM public.special_bonuses
    WHERE associate_id = p_associate_id
      AND currency = p_currency
      AND status IN ('approved', 'settled');

    v_total_earned := v_standard_earned + v_milestone_bonuses + v_special_bonuses;

    -- 3. Total settled (paid via batch or emergency)
    SELECT COALESCE(SUM(payable_amount), 0.00)
    INTO v_total_settled
    FROM public.payout_batch_items
    WHERE associate_id = p_associate_id
      AND currency = p_currency
      AND status = 'paid';

    -- Add paid emergency payouts not in batches
    SELECT v_total_settled + COALESCE(SUM(requested_amount), 0.00)
    INTO v_total_settled
    FROM public.payout_requests
    WHERE associate_id = p_associate_id
      AND currency = p_currency
      AND status = 'paid';

    -- 4. Active reservations (pending/approved emergency requests or draft batches)
    SELECT COALESCE(SUM(requested_amount), 0.00)
    INTO v_pending_reservations
    FROM public.payout_requests
    WHERE associate_id = p_associate_id
      AND currency = p_currency
      AND status IN ('pending', 'approved');

    -- Add pending batch reservations
    SELECT v_pending_reservations + COALESCE(SUM(pbi.payable_amount), 0.00)
    INTO v_pending_reservations
    FROM public.payout_batch_items pbi
    JOIN public.payout_batches pb ON pbi.batch_id = pb.id
    WHERE pbi.associate_id = p_associate_id
      AND pbi.currency = p_currency
      AND pb.status IN ('draft', 'processing')
      AND pbi.status IN ('pending', 'approved');

    -- 5. Available balance
    v_available_balance := v_total_earned - v_total_settled - v_pending_reservations;
    IF v_available_balance < 0 THEN
        v_available_balance := 0.00;
    END IF;

    RETURN jsonb_build_object(
        'currency', p_currency,
        'total_earned', v_total_earned,
        'standard_earned', v_standard_earned,
        'milestone_bonuses', v_milestone_bonuses,
        'special_bonuses', v_special_bonuses,
        'total_settled', v_total_settled,
        'pending_reservations', v_pending_reservations,
        'available_balance', v_available_balance,
        'qualifying_client_count', v_qualifying_count,
        'milestone_target', v_milestone_target,
        'milestone_achieved', (v_qualifying_count >= v_milestone_target)
    );
END;
$$;

-- 8.2 INTERNAL COMMISSION QUALIFICATION TRIGGER
CREATE OR REPLACE FUNCTION public.qualify_client_commission(
    p_client_id UUID,
    p_admin_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_client RECORD;
    v_policy RECORD;
    v_qualifying_count INT;
    v_rank INT;
    v_new_entitlement_id UUID;
    v_new_commission_num TEXT;
    v_base_amount NUMERIC(14, 2);
    v_topup_amount NUMERIC(14, 2);
    r_prev RECORD;
BEGIN
    -- 1. Check if client is already qualified (Idempotent: One client = ONE commission entitlement)
    IF EXISTS (SELECT 1 FROM public.commission_entitlements WHERE client_id = p_client_id) THEN
        RETURN jsonb_build_object('success', true, 'message', 'Client is already qualified.');
    END IF;

    -- 2. Fetch client details
    SELECT * INTO v_client FROM public.clients WHERE id = p_client_id;
    IF NOT FOUND OR v_client.referrer_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Client has no valid associate referrer.');
    END IF;

    -- 3. Fetch active policy for associate or fallback to default India policy
    SELECT cp.* INTO v_policy
    FROM public.commission_policies cp
    JOIN public.associate_commission_assignments aca ON cp.id = aca.policy_id
    WHERE aca.associate_id = v_client.referrer_id
      AND cp.is_active = true
    LIMIT 1;

    IF NOT FOUND THEN
        SELECT * INTO v_policy
        FROM public.commission_policies
        WHERE policy_code = 'INDIA_STANDARD' AND is_active = true
        LIMIT 1;
    END IF;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'No active commission policy found.');
    END IF;

    -- 4. Calculate cumulative lifetime qualifying count for this associate
    SELECT COUNT(*) INTO v_qualifying_count
    FROM public.commission_entitlements
    WHERE associate_id = v_client.referrer_id
      AND currency = v_policy.currency;

    v_rank := v_qualifying_count + 1;
    v_new_commission_num := public.generate_commission_number();

    -- 5. Determine entitlement amounts according to policy
    IF v_rank < v_policy.milestone_client_count THEN
        -- Clients 1 to 4: Standard commission (₹1,500)
        v_base_amount := v_policy.standard_commission;

        INSERT INTO public.commission_entitlements (
            commission_number,
            associate_id,
            client_id,
            referral_id,
            policy_id,
            currency,
            client_rank_at_qualification,
            base_entitlement,
            milestone_topup_amount,
            total_entitlement,
            status,
            qualified_at
        ) VALUES (
            v_new_commission_num,
            v_client.referrer_id,
            p_client_id,
            v_client.original_prospect_id,
            v_policy.id,
            v_policy.currency,
            v_rank,
            v_base_amount,
            0.00,
            v_base_amount,
            'available',
            timezone('utc'::text, now())
        ) RETURNING id INTO v_new_entitlement_id;

        -- Record ledger entry
        INSERT INTO public.commission_ledger_entries (
            entitlement_id,
            associate_id,
            client_id,
            entry_type,
            amount,
            currency,
            description,
            created_by
        ) VALUES (
            v_new_entitlement_id,
            v_client.referrer_id,
            p_client_id,
            'standard_commission',
            v_base_amount,
            v_policy.currency,
            'Standard referral commission for client ' || v_client.client_name || ' (Client #' || v_rank || ')',
            p_admin_id
        );

        -- Notify associate
        INSERT INTO public.notifications (recipient_id, title, message, type, related_prospect_id)
        VALUES (
            v_client.referrer_id,
            'Commission Qualified! (+' || v_policy.currency || ' ' || v_base_amount || ')',
            'Congratulations! Verified payments for client ' || v_client.client_name || ' have reached the 50% milestone. Your commission is now earned and available.',
            'success',
            v_client.original_prospect_id
        );

    ELSIF v_rank = v_policy.milestone_client_count THEN
        -- 5th Client! MILESTONE ACHIEVED (₹2,000 + Retroactive ₹500 across clients 1-4)
        v_base_amount := v_policy.milestone_commission_per_client; -- ₹2,000
        v_topup_amount := v_policy.milestone_commission_per_client - v_policy.standard_commission; -- ₹500

        -- A. Create 5th client entitlement
        INSERT INTO public.commission_entitlements (
            commission_number,
            associate_id,
            client_id,
            referral_id,
            policy_id,
            currency,
            client_rank_at_qualification,
            base_entitlement,
            milestone_topup_amount,
            total_entitlement,
            status,
            qualified_at
        ) VALUES (
            v_new_commission_num,
            v_client.referrer_id,
            p_client_id,
            v_client.original_prospect_id,
            v_policy.id,
            v_policy.currency,
            v_rank,
            v_base_amount,
            0.00,
            v_base_amount,
            'available',
            timezone('utc'::text, now())
        ) RETURNING id INTO v_new_entitlement_id;

        INSERT INTO public.commission_ledger_entries (
            entitlement_id,
            associate_id,
            client_id,
            entry_type,
            amount,
            currency,
            description,
            created_by
        ) VALUES (
            v_new_entitlement_id,
            v_client.referrer_id,
            p_client_id,
            'standard_commission',
            v_base_amount,
            v_policy.currency,
            '5-Client Milestone commission for ' || v_client.client_name || ' (Client #5)',
            p_admin_id
        );

        -- B. RETROACTIVE TOP-UP: Update previous 4 clients to carry additional ₹500 entitlement
        FOR r_prev IN 
            SELECT ce.id, ce.client_id, c.client_name, ce.client_rank_at_qualification
            FROM public.commission_entitlements ce
            JOIN public.clients c ON ce.client_id = c.id
            WHERE ce.associate_id = v_client.referrer_id
              AND ce.currency = v_policy.currency
              AND ce.client_rank_at_qualification < v_policy.milestone_client_count
        LOOP
            UPDATE public.commission_entitlements
            SET milestone_topup_amount = milestone_topup_amount + v_topup_amount,
                total_entitlement = total_entitlement + v_topup_amount,
                updated_at = timezone('utc'::text, now())
            WHERE id = r_prev.id;

            -- Record separate ledger entry for each retrospective top-up
            INSERT INTO public.commission_ledger_entries (
                entitlement_id,
                associate_id,
                client_id,
                entry_type,
                amount,
                currency,
                description,
                created_by
            ) VALUES (
                r_prev.id,
                v_client.referrer_id,
                r_prev.client_id,
                'milestone_topup',
                v_topup_amount,
                v_policy.currency,
                'Retroactive milestone top-up (Client #' || r_prev.client_rank_at_qualification || ' ' || r_prev.client_name || ')',
                p_admin_id
            );
        END LOOP;

        -- Celebratory Milestone Notification
        INSERT INTO public.notifications (recipient_id, title, message, type, related_prospect_id)
        VALUES (
            v_client.referrer_id,
            '5-Client Milestone Achieved! 🎉',
            'Outstanding achievement! Reaching 5 qualifying clients unlocked the ₹2,000 tier and a retroactive top-up across your first four clients. Total milestone entitlement: ' || v_policy.currency || ' 10,000.',
            'success',
            v_client.original_prospect_id
        );

    ELSE
        -- 6th Client and beyond: Post-milestone rate (₹2,000)
        v_base_amount := v_policy.post_milestone_commission;

        INSERT INTO public.commission_entitlements (
            commission_number,
            associate_id,
            client_id,
            referral_id,
            policy_id,
            currency,
            client_rank_at_qualification,
            base_entitlement,
            milestone_topup_amount,
            total_entitlement,
            status,
            qualified_at
        ) VALUES (
            v_new_commission_num,
            v_client.referrer_id,
            p_client_id,
            v_client.original_prospect_id,
            v_policy.id,
            v_policy.currency,
            v_rank,
            v_base_amount,
            0.00,
            v_base_amount,
            'available',
            timezone('utc'::text, now())
        ) RETURNING id INTO v_new_entitlement_id;

        INSERT INTO public.commission_ledger_entries (
            entitlement_id,
            associate_id,
            client_id,
            entry_type,
            amount,
            currency,
            description,
            created_by
        ) VALUES (
            v_new_entitlement_id,
            v_client.referrer_id,
            p_client_id,
            'standard_commission',
            v_base_amount,
            v_policy.currency,
            'Post-milestone referral commission for ' || v_client.client_name || ' (Client #' || v_rank || ')',
            p_admin_id
        );

        INSERT INTO public.notifications (recipient_id, title, message, type, related_prospect_id)
        VALUES (
            v_client.referrer_id,
            'Commission Earned! (+' || v_policy.currency || ' ' || v_base_amount || ')',
            'Client ' || v_client.client_name || ' has qualified at the top tier (' || v_policy.currency || ' ' || v_base_amount || ').',
            'success',
            v_client.original_prospect_id
        );
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'qualified', true,
        'client_rank', v_rank,
        'entitlement_amount', v_base_amount
    );
END;
$$;

-- 8.3 ATOMIC CLIENT PAYMENT VERIFICATION
CREATE OR REPLACE FUNCTION public.verify_client_payment_transaction(
    p_payment_id UUID,
    p_admin_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_payment RECORD;
    v_commercial RECORD;
    v_total_verified NUMERIC(14, 2);
    v_threshold NUMERIC(14, 2);
    v_qualify_result JSONB := NULL;
    v_newly_qualified BOOLEAN := false;
BEGIN
    -- 1. Verify caller has admin permission
    IF NOT (public.is_super_admin(p_admin_id) OR public.has_permission(p_admin_id, 'finance.manage') OR public.has_permission(p_admin_id, 'crm.manage')) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Finance admin permission required.');
    END IF;

    -- 2. Lock and fetch payment
    SELECT * INTO v_payment
    FROM public.client_payments
    WHERE id = p_payment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Payment record not found.');
    END IF;

    IF v_payment.status = 'verified' THEN
        RETURN jsonb_build_object('success', true, 'message', 'Payment was already verified.');
    END IF;

    -- 3. Mark payment as verified
    UPDATE public.client_payments
    SET status = 'verified',
        verified_at = timezone('utc'::text, now()),
        verified_by = p_admin_id,
        updated_at = timezone('utc'::text, now())
    WHERE id = p_payment_id;

    -- 4. Check linked client commercial details
    SELECT * INTO v_commercial
    FROM public.client_commercials
    WHERE client_id = v_payment.client_id;

    IF FOUND AND v_commercial.agreed_project_amount IS NOT NULL AND v_commercial.agreed_project_amount > 0 THEN
        -- Calculate total verified payments for this client in the agreed currency
        SELECT COALESCE(SUM(amount), 0.00) INTO v_total_verified
        FROM public.client_payments
        WHERE client_id = v_payment.client_id
          AND currency = v_commercial.currency
          AND status = 'verified';

        -- 50% Threshold check
        v_threshold := v_commercial.agreed_project_amount * 0.50;

        IF v_total_verified >= v_threshold THEN
            -- Trigger atomic commission qualification
            v_qualify_result := public.qualify_client_commission(v_payment.client_id, p_admin_id);
            v_newly_qualified := (v_qualify_result->>'qualified')::boolean;
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'payment_id', p_payment_id,
        'verified_total', v_total_verified,
        'threshold', v_threshold,
        'commission_qualified', v_newly_qualified
    );
END;
$$;

-- 8.4 ATOMIC EMERGENCY PAYOUT REQUEST
CREATE OR REPLACE FUNCTION public.request_emergency_payout_transaction(
    p_associate_id UUID,
    p_amount NUMERIC(14, 2),
    p_currency TEXT,
    p_reason TEXT,
    p_payout_method_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_summary JSONB;
    v_available NUMERIC(14, 2);
    v_request_id UUID;
    v_req_num TEXT;
BEGIN
    IF p_amount <= 0 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Requested amount must be greater than zero.');
    END IF;

    -- Fetch live available balance
    v_summary := public.get_associate_financial_summary(p_associate_id, p_currency);
    v_available := (v_summary->>'available_balance')::NUMERIC;

    IF p_amount > v_available THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Insufficient available balance. You have ' || p_currency || ' ' || v_available || ' eligible for settlement.'
        );
    END IF;

    v_req_num := public.generate_payout_number();

    -- Create payout request
    INSERT INTO public.payout_requests (
        request_number,
        associate_id,
        requested_amount,
        currency,
        payout_method_id,
        reason,
        status
    ) VALUES (
        v_req_num,
        p_associate_id,
        p_amount,
        p_currency,
        p_payout_method_id,
        p_reason,
        'pending'
    ) RETURNING id INTO v_request_id;

    -- Record ledger reservation entry
    INSERT INTO public.commission_ledger_entries (
        associate_id,
        entry_type,
        amount,
        currency,
        description,
        reference_id
    ) VALUES (
        p_associate_id,
        'payout_reservation',
        -p_amount,
        p_currency,
        'Reserved for emergency payout request ' || v_req_num,
        v_req_num
    );

    RETURN jsonb_build_object(
        'success', true,
        'request_id', v_request_id,
        'request_number', v_req_num,
        'amount', p_amount,
        'currency', p_currency
    );
END;
$$;

-- 8.5 ATOMIC PAYOUT APPROVAL / SETTLEMENT
CREATE OR REPLACE FUNCTION public.complete_payout_request_transaction(
    p_request_id UUID,
    p_admin_id UUID,
    p_tx_reference TEXT,
    p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_req RECORD;
BEGIN
    IF NOT (public.is_super_admin(p_admin_id) OR public.has_permission(p_admin_id, 'finance.manage')) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Finance admin permission required.');
    END IF;

    SELECT * INTO v_req FROM public.payout_requests WHERE id = p_request_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Payout request not found.');
    END IF;

    IF v_req.status = 'paid' THEN
        RETURN jsonb_build_object('success', true, 'message', 'Payout request was already marked as paid.');
    END IF;

    -- Mark as paid
    UPDATE public.payout_requests
    SET status = 'paid',
        transaction_reference = p_tx_reference,
        admin_notes = COALESCE(p_notes, admin_notes),
        reviewed_by = p_admin_id,
        reviewed_at = timezone('utc'::text, now()),
        paid_at = timezone('utc'::text, now()),
        updated_at = timezone('utc'::text, now())
    WHERE id = p_request_id;

    -- Record ledger settlement entry
    INSERT INTO public.commission_ledger_entries (
        associate_id,
        entry_type,
        amount,
        currency,
        description,
        reference_id,
        created_by
    ) VALUES (
        v_req.associate_id,
        'settlement_payout',
        -v_req.requested_amount,
        v_req.currency,
        'Emergency settlement paid (UTR: ' || p_tx_reference || ')',
        v_req.request_number,
        p_admin_id
    );

    -- Notify associate
    INSERT INTO public.notifications (recipient_id, title, message, type)
    VALUES (
        v_req.associate_id,
        'Payout Transferred! (' || v_req.currency || ' ' || v_req.requested_amount || ')',
        'Your emergency payout request ' || v_req.request_number || ' has been transferred via UTR: ' || p_tx_reference || '.',
        'success'
    );

    RETURN jsonb_build_object('success', true, 'message', 'Payout successfully completed.');
END;
$$;

-- ==============================================================================
-- 9. ROW LEVEL SECURITY (RLS) & ACCESS CONTROL
-- ==============================================================================
ALTER TABLE public.client_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.associate_commission_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.special_bonuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.associate_payout_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_batch_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_expenses ENABLE ROW LEVEL SECURITY;

-- 9.1 CLIENT PAYMENTS (CONFIDENTIAL: ADMIN ONLY!)
DROP POLICY IF EXISTS "client_payments_admin_only" ON public.client_payments;
CREATE POLICY "client_payments_admin_only"
    ON public.client_payments FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage') OR public.has_permission(auth.uid(), 'crm.view'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- 9.2 COMMISSION POLICIES (Read: Authenticated; Manage: Admin)
DROP POLICY IF EXISTS "policies_read_active" ON public.commission_policies;
CREATE POLICY "policies_read_active"
    ON public.commission_policies FOR SELECT
    TO authenticated
    USING (is_active = true OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "policies_admin_manage" ON public.commission_policies;
CREATE POLICY "policies_admin_manage"
    ON public.commission_policies FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- 9.3 COMMISSION ASSIGNMENTS
DROP POLICY IF EXISTS "assignments_read" ON public.associate_commission_assignments;
CREATE POLICY "assignments_read"
    ON public.associate_commission_assignments FOR SELECT
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "assignments_admin_manage" ON public.associate_commission_assignments;
CREATE POLICY "assignments_admin_manage"
    ON public.associate_commission_assignments FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- 9.4 COMMISSION ENTITLEMENTS (Strict Associate Isolation)
DROP POLICY IF EXISTS "entitlements_associate_read" ON public.commission_entitlements;
CREATE POLICY "entitlements_associate_read"
    ON public.commission_entitlements FOR SELECT
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "entitlements_admin_manage" ON public.commission_entitlements;
CREATE POLICY "entitlements_admin_manage"
    ON public.commission_entitlements FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- 9.5 COMMISSION LEDGER ENTRIES (Strict Associate Isolation)
DROP POLICY IF EXISTS "ledger_associate_read" ON public.commission_ledger_entries;
CREATE POLICY "ledger_associate_read"
    ON public.commission_ledger_entries FOR SELECT
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "ledger_admin_manage" ON public.commission_ledger_entries;
CREATE POLICY "ledger_admin_manage"
    ON public.commission_ledger_entries FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- 9.6 SPECIAL BONUSES
DROP POLICY IF EXISTS "bonuses_associate_read" ON public.special_bonuses;
CREATE POLICY "bonuses_associate_read"
    ON public.special_bonuses FOR SELECT
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "bonuses_admin_manage" ON public.special_bonuses;
CREATE POLICY "bonuses_admin_manage"
    ON public.special_bonuses FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- 9.7 ASSOCIATE PAYOUT METHODS (Owner can view/edit their own, Admin can view)
DROP POLICY IF EXISTS "payout_methods_owner_read" ON public.associate_payout_methods;
CREATE POLICY "payout_methods_owner_read"
    ON public.associate_payout_methods FOR SELECT
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "payout_methods_owner_insert" ON public.associate_payout_methods;
CREATE POLICY "payout_methods_owner_insert"
    ON public.associate_payout_methods FOR INSERT
    TO authenticated
    WITH CHECK (associate_id = auth.uid());

DROP POLICY IF EXISTS "payout_methods_owner_update" ON public.associate_payout_methods;
CREATE POLICY "payout_methods_owner_update"
    ON public.associate_payout_methods FOR UPDATE
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "payout_methods_owner_delete" ON public.associate_payout_methods;
CREATE POLICY "payout_methods_owner_delete"
    ON public.associate_payout_methods FOR DELETE
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()));

-- 9.8 PAYOUT REQUESTS (Emergency Payouts)
DROP POLICY IF EXISTS "payout_requests_associate_read" ON public.payout_requests;
CREATE POLICY "payout_requests_associate_read"
    ON public.payout_requests FOR SELECT
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "payout_requests_associate_insert" ON public.payout_requests;
CREATE POLICY "payout_requests_associate_insert"
    ON public.payout_requests FOR INSERT
    TO authenticated
    WITH CHECK (associate_id = auth.uid());

DROP POLICY IF EXISTS "payout_requests_admin_manage" ON public.payout_requests;
CREATE POLICY "payout_requests_admin_manage"
    ON public.payout_requests FOR UPDATE
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- 9.9 PAYOUT BATCHES & ITEMS (ADMIN ONLY!)
DROP POLICY IF EXISTS "payout_batches_admin_only" ON public.payout_batches;
CREATE POLICY "payout_batches_admin_only"
    ON public.payout_batches FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "payout_batch_items_read" ON public.payout_batch_items;
CREATE POLICY "payout_batch_items_read"
    ON public.payout_batch_items FOR SELECT
    TO authenticated
    USING (associate_id = auth.uid() OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "payout_batch_items_admin_manage" ON public.payout_batch_items;
CREATE POLICY "payout_batch_items_admin_manage"
    ON public.payout_batch_items FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- 9.10 EXPENSES (ADMIN ONLY!)
DROP POLICY IF EXISTS "expense_categories_read" ON public.expense_categories;
CREATE POLICY "expense_categories_read"
    ON public.expense_categories FOR SELECT
    TO authenticated
    USING (is_active = true OR public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "expense_categories_admin" ON public.expense_categories;
CREATE POLICY "expense_categories_admin"
    ON public.expense_categories FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "expenses_admin_only" ON public.business_expenses;
CREATE POLICY "expenses_admin_only"
    ON public.business_expenses FOR ALL
    TO authenticated
    USING (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'))
    WITH CHECK (public.is_super_admin(auth.uid()) OR public.has_permission(auth.uid(), 'finance.manage'));

-- ==============================================================================
-- 10. SEED DEFAULT COMMISSION POLICIES & EXPENSE CATEGORIES
-- ==============================================================================

-- 10.1 DEFAULT COMMISSION POLICIES (India Standard & US Standard)
INSERT INTO public.commission_policies (
    policy_code,
    policy_name,
    country,
    currency,
    standard_commission,
    milestone_client_count,
    milestone_commission_per_client,
    post_milestone_commission,
    eligibility_percentage,
    milestone_scope,
    is_active
) VALUES 
    (
        'INDIA_STANDARD',
        'India Standard Commission Policy',
        'India',
        'INR',
        1500.00,
        5,
        2000.00,
        2000.00,
        50.00,
        'lifetime',
        true
    ),
    (
        'US_STANDARD',
        'United States Commission Policy',
        'United States',
        'USD',
        50.00,
        5,
        75.00,
        75.00,
        50.00,
        'lifetime',
        true
    )
ON CONFLICT (policy_code) DO UPDATE SET
    standard_commission = EXCLUDED.standard_commission,
    milestone_commission_per_client = EXCLUDED.milestone_commission_per_client,
    post_milestone_commission = EXCLUDED.post_milestone_commission,
    eligibility_percentage = EXCLUDED.eligibility_percentage;

-- 10.2 SEED EXPENSE CATEGORIES
INSERT INTO public.expense_categories (name, slug, description, display_order)
VALUES
    ('Hosting & Cloud Infrastructure', 'hosting', 'Servers, databases, CDN, and storage services.', 1),
    ('Domains & SSL', 'domains', 'Domain registration and SSL certificates.', 2),
    ('Software Subscriptions', 'software', 'SaaS subscriptions, dev licenses, and tooling.', 3),
    ('Marketing & Meta Ads', 'marketing', 'Paid acquisition, Meta advertising, and campaigns.', 4),
    ('Development & Design Tools', 'tools', 'Figma, GitHub, IDE, and productivity tools.', 5),
    ('Office & Operations', 'operations', 'Administrative, utility, and operational costs.', 6),
    ('Travel & Client Meetings', 'travel', 'Travel, accommodation, and customer hospitality.', 7),
    ('Banking & Gateway Charges', 'banking', 'Bank transfer fees and foreign exchange transaction charges.', 8),
    ('General / Miscellaneous', 'other', 'Other operational and unforeseen expenses.', 9)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    display_order = EXCLUDED.display_order;

-- 10.3 SEED FINANCE PERMISSIONS
INSERT INTO public.permissions (permission_key, name, description)
VALUES
    ('finance.view', 'View Financial Records', 'Read-only access to company payments, revenues, and reports.'),
    ('finance.manage', 'Manage Finance & Payments', 'Full access to verify payments, manage policies, expenses, and payouts.'),
    ('commissions.view', 'View Commission Ledger', 'Access to employee commission records and payouts.'),
    ('payouts.manage', 'Process Payout Settlements', 'Generate settlement batches and execute associate payments.')
ON CONFLICT (permission_key) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

-- Link permissions to Super Admin role
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
    r.id,
    p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug = 'super_admin'
  AND p.permission_key IN ('finance.view', 'finance.manage', 'commissions.view', 'payouts.manage')
ON CONFLICT (role_id, permission_id) DO NOTHING;
