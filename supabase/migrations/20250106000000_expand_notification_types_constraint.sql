-- ==============================================================================
-- USOLVE GROWTH PLATFORM â€” EXPAND NOTIFICATION TYPES CONSTRAINT
-- ==============================================================================
-- Migration: 20250106000000_expand_notification_types_constraint.sql
-- Description: Updates public.notifications check constraint to permit financial
--              and operational events: 'success', 'milestone', 'commission',
--              'payout_settled', and 'payment_verified'.
-- ==============================================================================

ALTER TABLE public.notifications DROP CONSTRAINT IF EXISTS notifications_type_check;

ALTER TABLE public.notifications ADD CONSTRAINT notifications_type_check 
  CHECK (type IN (
    'referral_status', 
    'meeting_scheduled', 
    'client_approved', 
    'system', 
    'profile_update', 
    'success', 
    'milestone', 
    'commission', 
    'payout_settled', 
    'payment_verified'
  ));
