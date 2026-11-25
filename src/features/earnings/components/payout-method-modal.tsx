'use client';

import React, { useState, useEffect } from 'react';
import { X, CreditCard, CheckCircle2, AlertCircle, ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { AssociatePayoutMethod } from '@/types/database';

interface PayoutMethodModalProps {
  method: AssociatePayoutMethod | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function PayoutMethodModal({
  method,
  isOpen,
  onClose,
  onSaved,
}: PayoutMethodModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [methodType, setMethodType] = useState<'upi' | 'bank_transfer' | 'international_wire'>('upi');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [swiftBic, setSwiftBic] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (method) {
      setMethodType((method.method_type as any) || 'upi');
      setAccountHolderName(method.account_holder_name || '');
      setUpiId(method.upi_id || '');
      setBankName(method.bank_name || '');
      setAccountNumber('');
      setConfirmAccountNumber('');
      setIfscCode(method.ifsc_code || '');
      setSwiftBic(method.swift_bic || '');
    } else {
      setMethodType('upi');
      setAccountHolderName('');
      setUpiId('');
      setBankName('');
      setAccountNumber('');
      setConfirmAccountNumber('');
      setIfscCode('');
      setSwiftBic('');
    }
    setFeedback(null);
  }, [method, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    if (!accountHolderName.trim()) {
      setFeedback({ type: 'error', message: 'Account Holder Legal Name is required.' });
      return;
    }

    if (methodType === 'upi') {
      if (!upiId.trim() || !upiId.includes('@')) {
        setFeedback({ type: 'error', message: 'Please provide a valid UPI ID (e.g., yourname@okaxis).' });
        return;
      }
    } else if (methodType === 'bank_transfer') {
      if (!bankName.trim()) {
        setFeedback({ type: 'error', message: 'Bank name is required.' });
        return;
      }
      if (!ifscCode.trim() || ifscCode.trim().length !== 11) {
        setFeedback({ type: 'error', message: 'Valid 11-character Indian Bank IFSC code is required.' });
        return;
      }
      if (!method && (!accountNumber.trim() || accountNumber !== confirmAccountNumber)) {
        setFeedback({ type: 'error', message: 'Account numbers do not match or are empty.' });
        return;
      }
    }

    setIsSubmitting(true);    if (!supabase) return;
    try {
      let masked = method?.masked_account_number || null;
      if (accountNumber) {
        const clean = accountNumber.replace(/\s+/g, '');
        masked = `•••• •••• ${clean.slice(-4)}`;
      }

      const payload: Partial<AssociatePayoutMethod> = {
        associate_id: user.id,
        method_type: methodType,
        account_holder_name: accountHolderName.trim(),
        is_primary: true,
        country: 'India',
        updated_at: new Date().toISOString(),
      };

      if (methodType === 'upi') {
        payload.upi_id = upiId.trim();
        payload.bank_name = null;
        payload.account_number = null;
        payload.masked_account_number = null;
        payload.ifsc_code = null;
      } else {
        payload.upi_id = null;
        payload.bank_name = bankName.trim();
        if (accountNumber) {
          payload.account_number = accountNumber.trim();
          payload.masked_account_number = masked;
        }
        payload.ifsc_code = ifscCode.trim().toUpperCase();
        if (swiftBic) payload.swift_bic = swiftBic.trim().toUpperCase();
      }

      if (method) {
        const { error } = await supabase
          .from('associate_payout_methods')
          .update(payload)
          .eq('id', method.id);
        if (error) throw error;
      } else {
        // Unset any previous primary
        await supabase
          .from('associate_payout_methods')
          .update({ is_primary: false })
          .eq('associate_id', user.id);

        const { error } = await supabase
          .from('associate_payout_methods')
          .insert({
            associate_id: user.id,
            method_type: methodType,
            account_holder_name: accountHolderName.trim(),
            is_primary: true,
            country: 'India',
            upi_id: methodType === 'upi' ? upiId.trim() : null,
            bank_name: methodType === 'bank_transfer' ? bankName.trim() : null,
            account_number: methodType === 'bank_transfer' && accountNumber ? accountNumber.trim() : null,
            masked_account_number: masked,
            ifsc_code: methodType === 'bank_transfer' && ifscCode ? ifscCode.trim().toUpperCase() : null,
            swift_bic: methodType === 'bank_transfer' && swiftBic ? swiftBic.trim().toUpperCase() : null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        if (error) throw error;
      }

      setFeedback({
        type: 'success',
        message: 'Payout method saved successfully! Future weekly settlements and emergency transfers will route to this account.',
      });

      setTimeout(() => {
        onSaved();
        onClose();
      }, 1200);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save payout method.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/80 pb-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <CreditCard className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                {method ? 'Update Payout Account' : 'Set Up Payout Method'}
              </h3>
              <p className="text-xs text-muted-foreground">
                Official bank or UPI destination for commission settlements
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

        {/* Security Alert */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground flex items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
          <span>
            Banking details are protected under strict Row-Level Security and accessible only to authorized finance administrators.
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Method Type Selector */}
          <div>
            <label className="block font-medium text-foreground mb-1.5">
              Payout Destination Type <span className="text-destructive">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMethodType('upi')}
                className={`py-2 px-3 rounded-lg border text-xs font-medium transition-all ${
                  methodType === 'upi'
                    ? 'border-primary bg-primary/10 text-primary font-semibold'
                    : 'border-input hover:bg-muted/50 text-muted-foreground'
                }`}
              >
                Instant UPI (VPA)
              </button>
              <button
                type="button"
                onClick={() => setMethodType('bank_transfer')}
                className={`py-2 px-3 rounded-lg border text-xs font-medium transition-all ${
                  methodType === 'bank_transfer'
                    ? 'border-primary bg-primary/10 text-primary font-semibold'
                    : 'border-input hover:bg-muted/50 text-muted-foreground'
                }`}
              >
                NEFT / IMPS Bank Transfer
              </button>
            </div>
          </div>

          {/* Account Holder Name */}
          <div>
            <label className="block font-medium text-foreground mb-1">
              Account Holder Legal Name (as on Bank / PAN) <span className="text-destructive">*</span>
            </label>
            <Input
              value={accountHolderName}
              onChange={e => setAccountHolderName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              required
              className="text-xs"
            />
          </div>

          {methodType === 'upi' ? (
            <div>
              <label className="block font-medium text-foreground mb-1">
                Virtual Payment Address (UPI ID) <span className="text-destructive">*</span>
              </label>
              <Input
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                placeholder="e.g. rahulsharma@okhdfcbank or 9876543210@paytm"
                required
                className="text-xs font-mono"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Supports Google Pay, PhonePe, Paytm, BHIM, and bank UPI handles.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-foreground mb-1">
                    Bank Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    value={bankName}
                    onChange={e => setBankName(e.target.value)}
                    placeholder="e.g. HDFC Bank, SBI"
                    required
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium text-foreground mb-1">
                    IFSC Code <span className="text-destructive">*</span>
                  </label>
                  <Input
                    value={ifscCode}
                    onChange={e => setIfscCode(e.target.value.toUpperCase())}
                    placeholder="HDFC0001234"
                    maxLength={11}
                    required
                    className="text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-foreground mb-1">
                  Bank Account Number {method && <span className="text-muted-foreground font-normal">(Leave blank to keep existing)</span>} <span className="text-destructive">*</span>
                </label>
                <Input
                  type="password"
                  value={accountNumber}
                  onChange={e => setAccountNumber(e.target.value)}
                  placeholder={method?.masked_account_number || "Enter full account number"}
                  required={!method}
                  className="text-xs font-mono"
                />
              </div>

              {(!method || accountNumber) && (
                <div>
                  <label className="block font-medium text-foreground mb-1">
                    Confirm Bank Account Number <span className="text-destructive">*</span>
                  </label>
                  <Input
                    value={confirmAccountNumber}
                    onChange={e => setConfirmAccountNumber(e.target.value)}
                    placeholder="Re-type account number to prevent typo"
                    required={!method || Boolean(accountNumber)}
                    className="text-xs font-mono"
                  />
                </div>
              )}
            </>
          )}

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
              disabled={isSubmitting}
              className="gap-1.5 text-xs bg-primary hover:bg-primary/90"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving Account...
                </>
              ) : (
                'Save Payout Details'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}