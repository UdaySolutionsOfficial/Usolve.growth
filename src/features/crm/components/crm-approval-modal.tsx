'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, DollarSign, ShieldAlert, AlertCircle, Building2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Prospect } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { dispatchAssociateEmailEvent } from '@/lib/email/client-dispatch';

interface CrmApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  prospect: Prospect;
  onSuccess: () => void;
}

export function CrmApprovalModal({
  isOpen,
  onClose,
  prospect,
  onSuccess,
}: CrmApprovalModalProps) {
  const { user } = useAuth();
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [proposedAmount, setProposedAmount] = useState('');
  const [agreedAmount, setAgreedAmount] = useState('');
  const [commercialNotes, setCommercialNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);

    const agreedNum = agreedAmount.trim() ? parseFloat(agreedAmount) : null;
    if (agreedNum === null || isNaN(agreedNum) || agreedNum <= 0) {
      setErrorMsg('Please specify a valid agreed contract amount for official client approval.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client unavailable.');

      const { data, error } = await supabase.rpc('approve_client_transaction', {
        p_prospect_id: prospect.id,
        p_admin_id: user.id,
        p_currency: currency,
        p_agreed_amount: agreedNum,
        p_commercial_notes: commercialNotes.trim() || null,
      });

      if (error) throw error;
      if (data && !(data as any).success) {
        setErrorMsg((data as any).error || 'Failed to approve client.');
        return;
      }

      void dispatchAssociateEmailEvent({
        eventType: 'client_approved',
        associateId: prospect.referrer_id,
        associateName: prospect.referrer_name || undefined,
        clientName: prospect.company_name
          ? `${prospect.customer_name} (${prospect.company_name})`
          : prospect.customer_name,
        referralNumber: prospect.referral_number || prospect.prospect_number,
        currency,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during client approval.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Approve Client & Convert</h2>
              <p className="text-xs text-muted-foreground">
                Convert referral to active USolve account & record commercial contract
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Lead & Attribution Summary */}
        <div className="mt-4 p-3.5 rounded-xl bg-muted/40 border border-border/60 text-xs space-y-1.5">
          <div className="flex items-center justify-between font-semibold text-foreground">
            <span>{prospect.customer_name}</span>
            <Badge variant="outline" className="font-mono text-[10px]">
              {prospect.referral_number || prospect.prospect_number}
            </Badge>
          </div>
          {prospect.company_name && (
            <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
              <Building2 className="h-3 w-3" />
              <span>{prospect.company_name}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] pt-1 border-t border-border/40">
            <User className="h-3 w-3 text-primary" />
            <span>
              Attributed Associate: <strong>{prospect.referrer_name || 'USolve Growth Associate'}</strong>
              {prospect.referrer_employee_id && ` (${prospect.referrer_employee_id})`}
            </span>
          </div>
        </div>

        {/* Commercial Privacy Disclaimer */}
        <div className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            <strong>Strict Confidentiality:</strong> Commercial contract amounts and internal notes entered below are strictly confidential to USolve management and are NEVER exposed to the referral associate.
          </span>
        </div>

        <form onSubmit={handleApprove} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-foreground">Billing Currency *</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <button
                type="button"
                onClick={() => setCurrency('INR')}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold text-center transition-all ${
                  currency === 'INR'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:bg-muted'
                }`}
              >
                ₹ INR (Domestic India)
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold text-center transition-all ${
                  currency === 'USD'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:bg-muted'
                }`}
              >
                $ USD (International)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-foreground">Estimated Project Value</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder={currency === 'INR' ? 'e.g. 50000' : 'e.g. 1000'}
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                className="mt-1 text-xs font-mono"
              />
            </div>
            <div>
              <label className="font-semibold text-foreground">Agreed Contract Amount *</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder={currency === 'INR' ? 'e.g. 45000' : 'e.g. 850'}
                value={agreedAmount}
                onChange={(e) => setAgreedAmount(e.target.value)}
                className="mt-1 text-xs font-mono font-bold"
                required
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-foreground">Confidential Commercial Notes</label>
            <textarea
              value={commercialNotes}
              onChange={(e) => setCommercialNotes(e.target.value)}
              rows={2}
              placeholder="Payment terms: 50% advance, milestone 2 on delivery..."
              className="mt-1 w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} size="sm">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              size="sm"
              className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <CheckCircle2 className="h-4 w-4" />
              {isSubmitting ? 'Approving...' : 'Confirm Approval & Create Client'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
