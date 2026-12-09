'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, Banknote, ShieldCheck, Loader2, Copy, Check, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { dispatchAssociateEmailEvent } from '@/lib/email/client-dispatch';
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
  const [proofAttachmentUrl, setProofAttachmentUrl] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [showFullAccount, setShowFullAccount] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen || !request) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    if (!txReference.trim()) {
      setFeedback({ type: 'error', message: 'Bank transfer reference (UTR / IMPS Ref) is mandatory.' });
      return;
    }

    setIsSubmitting(true);
    if (!supabase) return;
    try {
      const { data, error } = await supabase.rpc('complete_payout_request_transaction', {
        p_request_id: request.id,
        p_admin_id: user.id,
        p_tx_reference: txReference.trim(),
        p_notes: adminNotes.trim() || null,
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to complete payout.');

      // Update associate's available entitlements to fully_settled
      await supabase
        .from('commission_entitlements')
        .update({
          status: 'fully_settled',
          total_settled_amount: Number(request.requested_amount),
        })
        .eq('associate_id', request.associate_id)
        .eq('currency', request.currency)
        .eq('status', 'available');

      // Also persist proof_attachment_url if provided
      if (proofAttachmentUrl.trim()) {
        await supabase
          .from('payout_requests')
          .update({ proof_attachment_url: proofAttachmentUrl.trim() })
          .eq('id', request.id);
      }

      void dispatchAssociateEmailEvent({
        eventType: 'payout_settled',
        payoutType: 'emergency_withdrawal',
        associateId: request.associate_id,
        associateEmail: request.associate?.email,
        associateName: request.associate?.full_name,
        currency: request.currency,
        amount: Number(request.requested_amount),
        utrReference: txReference.trim(),
        methodLabel:
          request.payout_method?.method_type === 'upi'
            ? `UPI (${request.payout_method.upi_id})`
            : request.payout_method?.bank_name || undefined,
        notes: adminNotes.trim() || undefined,
      });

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
              <div className="border-t border-border/60 pt-2 space-y-2">
                <span className="text-muted-foreground font-semibold">Destination Account:</span>

                {request.payout_method.method_type === 'upi' || request.payout_method.upi_id ? (
                  <div className="rounded-lg bg-background p-2 border border-border flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-muted-foreground font-semibold">UPI ID:</span>
                      <div className="font-mono text-xs font-bold text-foreground">{request.payout_method.upi_id}</div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-6 text-[10px] gap-1"
                      onClick={() => handleCopy(request.payout_method?.upi_id || '', 'upi')}
                    >
                      {copiedKey === 'upi' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedKey === 'upi' ? 'Copied' : 'Copy'}</span>
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-lg bg-background p-2 border border-border space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground font-semibold">Bank:</span>
                      <span className="text-xs font-semibold text-foreground">{request.payout_method.bank_name || 'Bank'}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-muted-foreground font-semibold">Account No:</span>
                        <div className="font-mono text-xs font-bold text-foreground">
                          {showFullAccount
                            ? (request.payout_method.account_number || request.payout_method.masked_account_number)
                            : (request.payout_method.masked_account_number || '•••• •••• ••••')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 text-muted-foreground"
                          onClick={() => setShowFullAccount(!showFullAccount)}
                        >
                          {showFullAccount ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-6 text-[10px] gap-1"
                          onClick={() => handleCopy(request.payout_method?.account_number || request.payout_method?.masked_account_number || '', 'acc')}
                        >
                          {copiedKey === 'acc' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedKey === 'acc' ? 'Copied' : 'Copy'}</span>
                        </Button>
                      </div>
                    </div>

                    {request.payout_method.ifsc_code && (
                      <div className="flex items-center justify-between pt-1 border-t border-border/40">
                        <div>
                          <span className="text-[10px] text-muted-foreground font-semibold">IFSC:</span>
                          <div className="font-mono text-xs font-bold text-foreground">{request.payout_method.ifsc_code}</div>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-6 text-[10px] gap-1"
                          onClick={() => handleCopy(request.payout_method?.ifsc_code || '', 'ifsc')}
                        >
                          {copiedKey === 'ifsc' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedKey === 'ifsc' ? 'Copied' : 'Copy'}</span>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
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
              Payment Receipt Proof / Screenshot URL (Optional / Recommended)
            </label>
            <Input
              type="url"
              placeholder="https://drive.google.com/... or image link"
              value={proofAttachmentUrl}
              onChange={(e) => setProofAttachmentUrl(e.target.value)}
              className="text-xs"
            />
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