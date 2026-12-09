'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Banknote,
  Copy,
  Check,
  Eye,
  EyeOff,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { dispatchAssociateEmailEvent } from '@/lib/email/client-dispatch';
import type {
  CommissionEntitlement,
  TeamMember,
  Client,
  AssociatePayoutMethod,
} from '@/types/database';

interface DirectSettlementModalProps {
  entitlement: (CommissionEntitlement & { associate?: TeamMember; client?: Client }) | null;
  isOpen: boolean;
  onClose: () => void;
  onSettled: () => void;
}

export function DirectSettlementModal({
  entitlement,
  isOpen,
  onClose,
  onSettled,
}: DirectSettlementModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [payoutMethod, setPayoutMethod] = useState<AssociatePayoutMethod | null>(null);
  const [isLoadingMethod, setIsLoadingMethod] = useState(false);
  const [txReference, setTxReference] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [showFullAccount, setShowFullAccount] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!isOpen || !entitlement || !supabase) return;

    const fetchMethod = async () => {
      setIsLoadingMethod(true);
      try {
        const { data } = await supabase
          .from('associate_payout_methods')
          .select('*')
          .eq('associate_id', entitlement.associate_id)
          .order('is_primary', { ascending: false })
          .limit(1);

        if (data && data.length > 0) {
          setPayoutMethod(data[0] as AssociatePayoutMethod);
        } else {
          setPayoutMethod(null);
        }
      } catch (err) {
        console.error('Failed to load payout method:', err);
      } finally {
        setIsLoadingMethod(false);
      }
    };

    fetchMethod();
    setTxReference('');
    setProofUrl('');
    setAdminNotes('');
    setFeedback(null);
  }, [isOpen, entitlement, supabase]);

  if (!isOpen || !entitlement) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !supabase) return;
    setFeedback(null);

    const utr = txReference.trim();
    if (!utr) {
      setFeedback({ type: 'error', message: 'Bank transfer reference (UTR / IMPS / UPI ref) is mandatory.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const amount = Number(entitlement.total_entitlement);

      // 1. Mark commission entitlement as fully_settled
      const { error: entErr } = await supabase
        .from('commission_entitlements')
        .update({
          status: 'fully_settled',
          total_settled_amount: amount,
          updated_at: new Date().toISOString(),
        })
        .eq('id', entitlement.id);

      if (entErr) throw entErr;

      // 2. Post negative settlement debit to commission ledger
      await supabase.from('commission_ledger_entries').insert({
        entitlement_id: entitlement.id,
        associate_id: entitlement.associate_id,
        client_id: entitlement.client_id,
        entry_type: 'settlement_payout',
        amount: -amount,
        currency: entitlement.currency,
        description: `Direct instant settlement paid for client ${entitlement.client?.client_name || ''} (UTR: ${utr})`,
        reference_id: utr,
        created_by: user.id,
      });

      // 3. Create a completed payout_requests record for settlement audit history
      await supabase.from('payout_requests').insert({
        associate_id: entitlement.associate_id,
        requested_amount: amount,
        currency: entitlement.currency,
        payout_method_id: payoutMethod?.id || null,
        reason: `Direct Instant Settlement (Client: ${entitlement.client?.client_name || ''})`,
        status: 'paid',
        admin_notes: adminNotes.trim() || 'Direct settlement issued by admin',
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        transaction_reference: utr,
        proof_attachment_url: proofUrl.trim() || null,
        paid_at: new Date().toISOString(),
      });

      // 4. Send celebratory notification to associate in real time
      await supabase.from('notifications').insert({
        recipient_id: entitlement.associate_id,
        title: `Direct Payout Settled! (+${entitlement.currency === 'INR' ? '₹' : '$'}${amount.toLocaleString()})`,
        message: `Your commission for client ${entitlement.client?.client_name || ''} has been directly transferred to your account via UTR: ${utr}.${proofUrl.trim() ? ' Payment receipt proof is available in your history.' : ''}`,
        type: 'payout_settled',
      });

      void dispatchAssociateEmailEvent({
        eventType: 'payout_settled',
        payoutType: 'direct_settlement',
        associateId: entitlement.associate_id,
        associateEmail: entitlement.associate?.email,
        associateName: entitlement.associate?.full_name,
        currency: entitlement.currency,
        amount,
        utrReference: utr,
        methodLabel:
          payoutMethod?.method_type === 'upi'
            ? `UPI (${payoutMethod.upi_id})`
            : payoutMethod?.bank_name || undefined,
        notes: adminNotes.trim() || undefined,
      });

      setFeedback({
        type: 'success',
        message: 'Direct payment recorded! Commission entitlement marked as fully settled.',
      });

      setTimeout(() => {
        onSettled();
        onClose();
      }, 1200);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to complete direct settlement.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBank = payoutMethod?.method_type === 'bank_transfer' || (!payoutMethod?.upi_id && payoutMethod?.account_number);
  const isUpi = payoutMethod?.method_type === 'upi' || !!payoutMethod?.upi_id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Direct Instant Settlement</h2>
              <p className="text-xs font-mono text-muted-foreground">{entitlement.commission_number}</p>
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
          {/* Summary Box */}
          <div className="rounded-xl border border-border/80 bg-muted/40 p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-muted-foreground">Associate Partner:</span>
                <div className="font-bold text-foreground text-sm">
                  {entitlement.associate?.full_name || 'Associate'}
                </div>
                <div className="text-[11px] font-mono text-muted-foreground">
                  {entitlement.associate?.employee_id} • Client: {entitlement.client?.client_name || 'Client'}
                </div>
              </div>
              <div className="text-right">
                <span className="text-muted-foreground">Immediate Settlement:</span>
                <div className="text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                  {entitlement.currency === 'INR' ? '₹' : '$'}
                  {Number(entitlement.total_entitlement).toLocaleString()}
                </div>
              </div>
            </div>

            {/* Destination Payout Coordinates */}
            <div className="border-t border-border/60 pt-3 space-y-2">
              <span className="font-semibold text-foreground text-[11px] uppercase tracking-wider block">
                Destination Transfer Coordinates:
              </span>

              {isLoadingMethod ? (
                <div className="text-xs text-muted-foreground py-2 text-center">Loading bank coordinates...</div>
              ) : isUpi && payoutMethod?.upi_id ? (
                <div className="rounded-lg bg-background p-2.5 border border-border/60 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold">UPI VPA:</span>
                    <div className="font-mono font-bold text-foreground text-xs">{payoutMethod.upi_id}</div>
                    {payoutMethod.account_holder_name && (
                      <div className="text-[10px] text-muted-foreground">Beneficiary: {payoutMethod.account_holder_name}</div>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1"
                    onClick={() => handleCopy(payoutMethod.upi_id || '', 'upi')}
                  >
                    {copiedKey === 'upi' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedKey === 'upi' ? 'Copied' : 'Copy'}</span>
                  </Button>
                </div>
              ) : isBank && payoutMethod ? (
                <div className="rounded-lg bg-background p-2.5 border border-border/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold">Bank Name:</span>
                      <div className="font-semibold text-foreground text-xs">{payoutMethod.bank_name || 'Bank'}</div>
                    </div>
                    {payoutMethod.account_holder_name && (
                      <div className="text-right">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">Holder:</span>
                        <div className="font-medium text-foreground text-xs">{payoutMethod.account_holder_name}</div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-border/40">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold">Account Number:</span>
                      <div className="font-mono font-bold text-foreground text-xs tracking-wider">
                        {showFullAccount
                          ? (payoutMethod.account_number || payoutMethod.masked_account_number)
                          : (payoutMethod.masked_account_number || '•••• •••• ••••')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-muted-foreground"
                        title={showFullAccount ? 'Hide account number' : 'Show full account number'}
                        onClick={() => setShowFullAccount(!showFullAccount)}
                      >
                        {showFullAccount ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        onClick={() => handleCopy(payoutMethod.account_number || payoutMethod.masked_account_number || '', 'acc')}
                      >
                        {copiedKey === 'acc' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedKey === 'acc' ? 'Copied' : 'Copy'}</span>
                      </Button>
                    </div>
                  </div>

                  {payoutMethod.ifsc_code && (
                    <div className="flex items-center justify-between pt-1 border-t border-border/40">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">IFSC Code:</span>
                        <div className="font-mono font-bold text-foreground text-xs">{payoutMethod.ifsc_code}</div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        onClick={() => handleCopy(payoutMethod.ifsc_code || '', 'ifsc')}
                      >
                        {copiedKey === 'ifsc' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedKey === 'ifsc' ? 'Copied' : 'Copy'}</span>
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-[11px] text-amber-600 dark:text-amber-400">
                  No verified payment method linked. Associate will be notified.
                </div>
              )}
            </div>
          </div>

          {/* Form Inputs: UTR Reference */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Bank Transfer Reference / UTR Number <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="e.g. UTR-987654321098 or IMPS-443322"
              value={txReference}
              onChange={(e) => setTxReference(e.target.value)}
              className="text-xs font-mono"
            />
          </div>

          {/* Form Inputs: Payment Proof Link */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Payment Receipt Proof / Screenshot Link (Optional)
            </label>
            <Input
              type="url"
              placeholder="https://drive.google.com/... or image link"
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              className="text-xs"
            />
          </div>

          {/* Form Inputs: Admin Notes */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Internal Audit Notes (Optional)
            </label>
            <textarea
              placeholder="e.g. Instant direct settlement upon customer milestone receipt."
              value={adminNotes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setAdminNotes(e.target.value)}
              className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 h-16"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting || !txReference.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-sm"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isSubmitting ? 'Recording Settlement...' : 'Disburse & Settle Instantly'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
