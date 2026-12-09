'use client';

import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Receipt,
  Building2,
  Calendar,
  CreditCard,
  ShieldCheck,
  ExternalLink,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { dispatchAssociateEmailEvent } from '@/lib/email/client-dispatch';
import type { ClientPayment, Client } from '@/types/database';

interface PaymentVerificationModalProps {
  payment: ClientPayment | null;
  client?: Client | null;
  isOpen: boolean;
  onClose: () => void;
  onActionComplete: () => void;
}

export function PaymentVerificationModal({
  payment,
  client,
  isOpen,
  onClose,
  onActionComplete,
}: PaymentVerificationModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [mode, setMode] = useState<'review' | 'reject' | 'reverse'>('review');
  const [reason, setReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'milestone'; message: string } | null>(null);

  if (!isOpen || !payment) return null;

  const handleVerify = async () => {
    if (!user || !supabase) return;
    setIsProcessing(true);
    setFeedback(null);

    try {
      const { data, error } = await supabase.rpc('verify_client_payment_transaction', {
        p_payment_id: payment.id,
        p_admin_id: user.id,
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.error || 'Failed to verify payment.');
      }

      if (data.commission_qualified) {
        if (client?.referrer_id) {
          void dispatchAssociateEmailEvent({
            eventType: 'commission_credited',
            associateId: client.referrer_id,
            clientId: payment.client_id,
            clientName: client.client_name,
            currency: payment.currency,
            milestoneUnlocked: Boolean((data as any).milestone_achieved),
          });
        }
        setFeedback({
          type: 'milestone',
          message: `Payment verified! This client has reached the 50% milestone! Standard associate commission has been qualified and credited to the referral partner.`,
        });
      } else {
        const thresholdMsg = data.threshold
          ? ` (Verified: ${payment.currency} ${data.verified_total} / 50% Milestone: ${payment.currency} ${data.threshold})`
          : '';
        setFeedback({
          type: 'success',
          message: `Payment successfully verified and credited to company collections${thresholdMsg}.`,
        });
      }

      setTimeout(() => {
        onActionComplete();
        onClose();
      }, 1500);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Verification failed.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !supabase || !reason.trim()) return;

    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from('client_payments')
        .update({
          status: 'rejected',
          rejection_reason: reason.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.id);

      if (error) throw error;

      setFeedback({
        type: 'success',
        message: 'Payment has been rejected. It will not contribute to collections or commission qualification.',
      });

      setTimeout(() => {
        onActionComplete();
        onClose();
      }, 1200);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to reject payment.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReverse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !supabase || !reason.trim()) return;

    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from('client_payments')
        .update({
          status: 'reversed',
          reversal_reason: reason.trim(),
          reversed_at: new Date().toISOString(),
          reversed_by: user.id,
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.id);

      if (error) throw error;

      setFeedback({
        type: 'success',
        message: 'Payment reversed. Reversal has been logged with full audit tracking.',
      });

      setTimeout(() => {
        onActionComplete();
        onClose();
      }, 1200);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to reverse payment.' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-base font-bold text-foreground">Payment Review & Audit</h2>
              <p className="text-xs font-mono text-muted-foreground">{payment.payment_number}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>

        {feedback && (
          <div
            className={`mt-4 rounded-xl p-3 text-xs flex items-center gap-2.5 ${
              feedback.type === 'milestone'
                ? 'bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400'
                : feedback.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                : 'bg-destructive/10 border border-destructive/20 text-destructive'
            }`}
          >
            {feedback.type === 'milestone' ? (
              <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
            ) : feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {mode === 'review' ? (
          <div className="mt-4 space-y-4">
            {/* Key Payment Meta */}
            <div className="rounded-xl border border-border/80 bg-muted/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Client:</span>
                <span className="text-xs font-bold text-foreground">
                  {client?.client_name || 'Client Account'} {client?.company_name ? `(${client.company_name})` : ''}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Amount:</span>
                <span className="text-base font-bold font-mono text-foreground">
                  {payment.currency === 'INR' ? '₹' : '$'}
                  {Number(payment.amount).toLocaleString()} {payment.currency}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Method:</span>
                <Badge variant="outline" className="text-[10px] uppercase font-mono">
                  {payment.payment_method.replace('_', ' ')}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Transaction Ref / UTR:</span>
                <span className="text-xs font-mono font-semibold text-primary">{payment.transaction_reference}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Received Date:</span>
                <span className="text-xs text-foreground font-mono">
                  {new Date(payment.received_at).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Current Status:</span>
                <Badge
                  className={`text-[10px] font-semibold uppercase ${
                    payment.status === 'verified'
                      ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                      : payment.status === 'rejected'
                      ? 'bg-destructive/10 text-destructive border border-destructive/20'
                      : payment.status === 'reversed'
                      ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                      : 'bg-primary/10 text-primary border border-primary/20'
                  }`}
                >
                  {payment.status}
                </Badge>
              </div>
            </div>

            {/* Proof Attachment Link */}
            {payment.proof_attachment_url && (
              <div className="flex items-center justify-between rounded-lg border border-border p-3 text-xs">
                <span className="text-muted-foreground">Proof Attachment:</span>
                <a
                  href={payment.proof_attachment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                >
                  View Receipt Document
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {/* Payment Notes */}
            {payment.payment_notes && (
              <div className="rounded-lg bg-muted/30 p-3 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Notes: </span>
                {payment.payment_notes}
              </div>
            )}

            {/* Actions Bar */}
            <div className="flex items-center justify-between gap-2 pt-4 border-t border-border/60">
              <div className="flex items-center gap-2">
                {payment.status === 'recorded' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => setMode('reject')}
                  >
                    Reject Payment
                  </Button>
                )}
                {payment.status === 'verified' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-amber-600 hover:bg-amber-500/10"
                    onClick={() => setMode('reverse')}
                  >
                    <RotateCcw className="h-3.5 w-3.5 mr-1" />
                    Reverse
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>
                  Close
                </Button>
                {payment.status === 'recorded' && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={isProcessing}
                    onClick={handleVerify}
                    className="gap-1.5 shadow-sm"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Verify Payment
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
        ) : mode === 'reject' ? (
          <form onSubmit={handleReject} className="mt-4 space-y-4">
            <div className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Payment Rejection: </span>
                This payment will be flagged as invalid. It will not contribute to client collections or associate commissions.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Reason for Rejection *
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. UTR not found on bank statement / Invalid account transfer"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
              <Button type="button" variant="outline" size="sm" onClick={() => setMode('review')}>
                Back
              </Button>
              <Button type="submit" variant="destructive" size="sm" disabled={isProcessing}>
                {isProcessing ? 'Rejecting...' : 'Confirm Rejection'}
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleReverse} className="mt-4 space-y-4">
            <div className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2">
              <RotateCcw className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Payment Reversal: </span>
                Log an official bank reversal, bounce, or correction. This action is recorded in the permanent audit ledger.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Reason for Reversal *
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Bank chargeback / Cheque returned by clearing house"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
              <Button type="button" variant="outline" size="sm" onClick={() => setMode('review')}>
                Back
              </Button>
              <Button type="submit" size="sm" disabled={isProcessing} className="bg-amber-600 hover:bg-amber-700 text-white">
                {isProcessing ? 'Processing Reversal...' : 'Confirm Reversal'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}