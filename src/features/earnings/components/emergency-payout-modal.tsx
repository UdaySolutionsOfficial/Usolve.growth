'use client';

import React, { useState } from 'react';
import { X, Banknote, AlertCircle, CheckCircle2, ShieldAlert, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { AssociatePayoutMethod } from '@/types/database';

interface EmergencyPayoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
  currency: 'INR' | 'USD';
  payoutMethods: AssociatePayoutMethod[];
  onRequestSubmitted: () => void;
  onOpenPayoutMethodModal: () => void;
}

export function EmergencyPayoutModal({
  isOpen,
  onClose,
  availableBalance,
  currency,
  payoutMethods,
  onRequestSubmitted,
  onOpenPayoutMethodModal,
}: EmergencyPayoutModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [selectedMethodId, setSelectedMethodId] = useState<string>(
    payoutMethods.find(m => m.is_primary)?.id || (payoutMethods[0]?.id || '')
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  const symbol = currency === 'INR' ? '₹' : '$';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setFeedback({ type: 'error', message: 'Please enter a valid requested payout amount.' });
      return;
    }

    if (numericAmount > availableBalance) {
      setFeedback({
        type: 'error',
        message: `Requested amount (${symbol}${numericAmount.toLocaleString()}) exceeds your currently available unlocked balance of ${symbol}${availableBalance.toLocaleString()}.`,
      });
      return;
    }

    if (!reason.trim()) {
      setFeedback({ type: 'error', message: 'A brief justification for the mid-cycle payout request is required.' });
      return;
    }

    setIsSubmitting(true);    if (!supabase) return;
    try {
      const { data, error } = await supabase.rpc('request_emergency_payout_transaction', {
        p_associate_id: user.id,
        p_amount: numericAmount,
        p_currency: currency,
        p_reason: reason.trim(),
        p_payout_method_id: selectedMethodId || null,
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to submit payout request.');

      // Notify administrators in real time
      try {
        const { data: superRole } = await supabase
          .from('roles')
          .select('id')
          .eq('slug', 'super_admin')
          .single();

        if (superRole) {
          const { data: userRoles } = await supabase
            .from('user_roles')
            .select('user_id')
            .eq('role_id', superRole.id);

          const adminUserIds = (userRoles || [])
            .map((ur) => ur.user_id)
            .filter((id): id is string => Boolean(id));

          if (adminUserIds.length > 0) {
            const adminNotifications = adminUserIds.map((adminId) => ({
              recipient_id: adminId,
              title: `🚨 Emergency Payout: ${symbol}${numericAmount.toLocaleString()}`,
              message: `Associate requested an emergency withdrawal of ${symbol}${numericAmount.toLocaleString()}. Reason: "${reason.trim()}". Request #${data.request_number || ''}`,
              type: 'system' as const,
            }));
            await supabase.from('notifications').insert(adminNotifications);
          }
        }
      } catch (notifErr) {
        console.error('Failed to dispatch admin notification:', notifErr);
      }

      setFeedback({
        type: 'success',
        message: `Emergency payout request (${data.request_number || 'Submitted'}) has been recorded. ${symbol}${numericAmount.toLocaleString()} has been reserved from your available balance pending finance review.`,
      });

      setTimeout(() => {
        onRequestSubmitted();
        onClose();
      }, 1500);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to request emergency payout.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/80 pb-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <Banknote className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Request Emergency Payout</h3>
              <p className="text-xs text-muted-foreground">
                Mid-cycle disbursement from verified commission balance
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Available Balance Box */}
        <div className="rounded-xl border border-border bg-muted/40 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Available Unlocked Balance</p>
            <p className="text-2xl font-bold font-mono text-foreground mt-0.5">
              {symbol}{availableBalance.toLocaleString()}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAmount(String(availableBalance))}
            disabled={availableBalance <= 0}
            className="text-xs h-8"
          >
            Withdraw Full
          </Button>
        </div>

        {payoutMethods.length === 0 ? (
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400 space-y-2">
            <div className="flex items-center gap-2 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>No Payout Method Configured</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Before submitting an emergency withdrawal, you must link your bank account or UPI ID.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onClose();
                onOpenPayoutMethodModal();
              }}
              className="text-xs bg-amber-600 hover:bg-amber-700 text-white w-full"
            >
              Configure Payout Method Now
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Amount */}
            <div>
              <label className="block font-medium text-foreground mb-1">
                Requested Amount ({symbol}) <span className="text-destructive">*</span>
              </label>
              <Input
                type="number"
                min="1"
                max={availableBalance}
                step="any"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="e.g. 3000"
                required
                className="text-xs font-mono"
              />
            </div>

            {/* Select Payout Method */}
            <div>
              <label className="block font-medium text-foreground mb-1">
                Disbursement Destination <span className="text-destructive">*</span>
              </label>
              <select
                value={selectedMethodId}
                onChange={e => setSelectedMethodId(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-primary"
                required
              >
                {payoutMethods.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.method_type === 'upi' ? `UPI: ${m.upi_id}` : `Bank: ${m.bank_name} (${m.masked_account_number || 'Linked'})`} {m.is_primary ? '(Primary)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Justification Reason */}
            <div>
              <label className="block font-medium text-foreground mb-1">
                Reason for Mid-Cycle Withdrawal <span className="text-destructive">*</span>
              </label>
              <Input
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="e.g. Personal travel expense, urgent bill payment"
                required
                className="text-xs"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Regular weekly settlements happen automatically every Monday with zero processing friction.
              </p>
            </div>

            {/* Feedback */}
            {feedback && (
              <div
                className={`rounded-lg border p-3 text-xs flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'border-destructive/20 bg-destructive/10 text-destructive'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/80">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isSubmitting}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting || availableBalance <= 0}
                className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Payout Request'
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}