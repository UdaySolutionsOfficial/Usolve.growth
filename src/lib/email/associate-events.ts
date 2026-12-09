import type { SupabaseClient } from '@supabase/supabase-js';
import {
  getClientApprovedTemplate,
  getClientRejectedTemplate,
  getCommissionCreditedTemplate,
  getPayoutSettledTemplate,
} from './templates';

export type AssociateEmailEventType =
  | 'client_approved'
  | 'client_rejected'
  | 'commission_credited'
  | 'payout_settled';

export interface AssociateEventEmailPayload {
  eventType: AssociateEmailEventType;
  associateId?: string;
  associateEmail?: string;
  associateName?: string;
  clientId?: string;
  clientName?: string;
  referralNumber?: string;
  currency?: 'INR' | 'USD' | string;
  amount?: number;
  expectedReward?: number;
  milestoneUnlocked?: boolean;
  reasonNotes?: string;
  payoutType?: 'weekly_batch' | 'emergency_withdrawal' | 'direct_settlement';
  utrReference?: string;
  batchNumber?: string;
  methodLabel?: string;
  notes?: string;
}

function formatMoney(amount: number, currency: string): string {
  const symbol = currency === 'USD' ? '$' : '₹';
  return `${symbol}${Number(amount).toLocaleString('en-IN')}`;
}

export async function buildAssociateEventEmail(
  supabaseAdmin: SupabaseClient | null,
  payload: AssociateEventEmailPayload,
  origin: string
): Promise<{ to: string; subject: string; html: string } | { error: string; status: number }> {
  const currency = (payload.currency || 'INR').toUpperCase();
  let email = payload.associateEmail?.trim() || '';
  let associateName = payload.associateName?.trim() || '';

  if (supabaseAdmin && payload.associateId && (!email || !associateName)) {
    const { data: member } = await supabaseAdmin
      .from('team_members')
      .select('email, full_name')
      .eq('user_id', payload.associateId)
      .maybeSingle();

    if (member) {
      if (!email && member.email) email = member.email;
      if (!associateName && member.full_name) associateName = member.full_name;
    }

    if (!email || !associateName) {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('email, full_name')
        .eq('id', payload.associateId)
        .maybeSingle();

      if (profile) {
        if (!email && profile.email) email = profile.email;
        if (!associateName && profile.full_name) associateName = profile.full_name;
      }
    }

    if (!email) {
      const { data: authRes } = await supabaseAdmin.auth.admin.getUserById(payload.associateId);
      if (authRes?.user?.email) {
        email = authRes.user.email;
      }
    }
  }

  if (!email) {
    return { error: 'Associate email could not be resolved.', status: 400 };
  }

  if (!associateName) {
    associateName = email.split('@')[0] || 'Associate';
  }

  const portalUrl = origin.replace(/\/+$/, '');
  const clientName = payload.clientName?.trim() || 'Referred Client';

  switch (payload.eventType) {
    case 'client_approved': {
      let expected = typeof payload.expectedReward === 'number' ? payload.expectedReward : 0;
      if (!expected && supabaseAdmin && payload.associateId) {
        const [{ count }, { data: policy }] = await Promise.all([
          supabaseAdmin
            .from('commission_entitlements')
            .select('id', { count: 'exact', head: true })
            .eq('associate_id', payload.associateId)
            .eq('currency', currency),
          supabaseAdmin
            .from('commission_policies')
            .select('standard_commission, milestone_client_count, post_milestone_commission')
            .eq('currency', currency)
            .eq('is_active', true)
            .limit(1)
            .maybeSingle(),
        ]);

        const nextRank = (count || 0) + 1;
        if (policy) {
          expected =
            nextRank >= Number(policy.milestone_client_count || 5)
              ? Number(policy.post_milestone_commission || 2000)
              : Number(policy.standard_commission || 1500);
        } else if (currency === 'INR') {
          expected = nextRank >= 5 ? 2000 : 1500;
        }
      }

      const expectedRewardText = expected > 0 ? formatMoney(expected, currency) : 'Policy Reward';
      return {
        to: email,
        subject: `Client Approved: ${clientName} — Reward Ahead (${expectedRewardText})`,
        html: getClientApprovedTemplate({
          associateName,
          clientName,
          referralNumber: payload.referralNumber,
          expectedRewardText,
          portalUrl,
        }),
      };
    }

    case 'client_rejected': {
      return {
        to: email,
        subject: `Referral Status Update: ${clientName}${payload.referralNumber ? ` (${payload.referralNumber})` : ''}`,
        html: getClientRejectedTemplate({
          associateName,
          clientName,
          referralNumber: payload.referralNumber,
          reasonNotes: payload.reasonNotes,
          portalUrl,
        }),
      };
    }

    case 'commission_credited': {
      let creditedAmount = typeof payload.amount === 'number' ? payload.amount : 0;
      if (!creditedAmount && supabaseAdmin && payload.clientId) {
        const { data: ent } = await supabaseAdmin
          .from('commission_entitlements')
          .select('total_entitlement, base_entitlement')
          .eq('client_id', payload.clientId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (ent) {
          creditedAmount = Number(ent.total_entitlement || ent.base_entitlement || 0);
        }
      }
      if (!creditedAmount && currency === 'INR') {
        creditedAmount = 1500;
      }

      const amountText = creditedAmount > 0 ? formatMoney(creditedAmount, currency) : 'Commission';
      return {
        to: email,
        subject: `Commission Credited! +${amountText} for ${clientName}`,
        html: getCommissionCreditedTemplate({
          associateName,
          clientName,
          amountText,
          milestoneUnlocked: payload.milestoneUnlocked,
          portalUrl,
        }),
      };
    }

    case 'payout_settled': {
      const payoutType = payload.payoutType || 'weekly_batch';
      const amount = Number(payload.amount || 0);
      const amountText = amount > 0 ? formatMoney(amount, currency) : 'Settled';
      const utrReference = payload.utrReference?.trim() || 'Recorded in Portal';
      const typeLabel =
        payoutType === 'weekly_batch'
          ? 'Weekly Batch'
          : payoutType === 'emergency_withdrawal'
          ? 'Emergency Withdrawal'
          : 'Direct Settlement';

      return {
        to: email,
        subject: `Payout Settled: ${amountText} Transferred (${typeLabel})`,
        html: getPayoutSettledTemplate({
          associateName,
          payoutType,
          amountText,
          utrReference,
          batchNumber: payload.batchNumber,
          methodLabel: payload.methodLabel,
          notes: payload.notes,
          portalUrl,
        }),
      };
    }

    default:
      return { error: 'Unsupported associate email eventType.', status: 400 };
  }
}
