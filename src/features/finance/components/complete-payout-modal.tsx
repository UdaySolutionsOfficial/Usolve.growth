'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, Banknote, ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { PayoutRequest, TeamMember, AssociatePayoutMethod } from '@/types/database';

interface CompletePayoutModalProps {
  request: (PayoutRequest & { associate?: TeamMember; payout_method?: AssociatePayoutMethod }) | null;
  isOpen: boolean;
  onClose: () => void;
  onCompleted: () => void;
}

export function CompletePayoutModal({
  request,
  isOpen,
  onClose,
  onCompleted,
}: CompletePayoutModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [txReference, setTxReference] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen || !request) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    if (!txReference.trim()) {
      setFeedback({ type: 'error', message: 'Bank transfer reference (UTR / IMPS Ref) is mandatory.' });
      return;
    }

    setIsSubmitting(true);    if (!supabase) return;
    try {
      const { data, error } = await supabase.rpc('complete_payout_request_transaction', {
        p_request_id: request.id,
        p_admin_id: user.id,
        p_tx_reference: txReference.trim(),
        p_notes: adminNotes.trim() || null,
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to complete payout.');

      setFeedback({
        type: 'success',
        message: 'Payout marked as paid! The associate has been notified with the UTR reference.',
      });

      setTimeout(() => {
        onCompleted();
        onClose();
      }, 1200);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to complete payout.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-emerald-500" />
            <div>
              <h2 className="text-base font-bold text-foreground">Record Payout Settlement</h2>
              <p className="text-xs font-mono text-muted-foreground">{request.request_number}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>

        {feedback && (
          <div
            className={`mt-4 rounded-xl p-3 text-xs flex items-center gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                : 'bg-destructive/10 border border-destructive/20 text-destructive'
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="rounded-xl border border-border/80 bg-muted/40 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Associate:</span>
              <span className="font-bold text-foreground">
                {request.associate?.full_name || 'Associate'} ({request.associate?.employee_id})
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Settlement Amount:</span>
              <span className="text-base font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {request.currency === 'INR' ? '₹' : '$'}
                {Number(request.requested_amount).toLocaleString()} {request.currency}
              </span>
            </div>

            {request.payout_method && (
              <div className="border-t border-border/60 pt-2 flex flex-col gap-1">
                <span className="text-muted-foreground">Destination Account:</span>
                <div className="font-mono text-[11px] font-semibold text-foreground">
                  {request.payout_method.method_type === 'upi' ? (
                    <>UPI ID: {request.payout_method.upi_id}</>
                  ) : (
                    <>
                      {request.payout_method.bank_name || 'Bank'} — {request.payout_method.masked_account_number || '•••• ••••'} ({request.payout_method.ifsc_code})
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
              <span className="font-semibold text-foreground">Associate Reason: </span>
              {request.reason}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Bank Transfer Reference / UTR Number *
            </label>
            <Input
              type="text"
              required
              placeholder="e.g. UTR2026112599887766 or IMPS-443322"
              value={txReference}
              onChange={(e) => setTxReference(e.target.value)}
              className="text-xs font-mono font-bold"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Execute the bank transfer or UPI payment manually, then record the real bank reference here.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Administrative Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Transferred via HDFC Corporate NetBanking"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 shadow-sm bg-emerald-600 hover:bg-emerald-700 text-white">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Recording...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm & Mark as Paid
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}