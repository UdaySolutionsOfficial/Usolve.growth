'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  Building2,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Receipt,
  FileText,
  DollarSign,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Client, ClientCommercial, PaymentMethod } from '@/types/database';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentRecorded: () => void;
  preselectedClientId?: string;
}

export function RecordPaymentModal({
  isOpen,
  onClose,
  onPaymentRecorded,
  preselectedClientId,
}: RecordPaymentModalProps) {
  const supabase = getSupabaseBrowserClient();

  const [clients, setClients] = useState<Array<Client & { commercial?: ClientCommercial }>>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>(preselectedClientId || '');
  const [amount, setAmount] = useState<string>('');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [transactionReference, setTransactionReference] = useState<string>('');
  const [receivedAt, setReceivedAt] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paymentNotes, setPaymentNotes] = useState<string>('');
  const [proofAttachmentUrl, setProofAttachmentUrl] = useState<string>('');

  const [isLoadingClients, setIsLoadingClients] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Load clients with commercial information
  useEffect(() => {
    if (!isOpen) return;

    async function fetchClients() {
      if (!supabase) return;
      setIsLoadingClients(true);
      try {
        const { data: clientsData, error: clientsErr } = await supabase
          .from('clients')
          .select('id, client_id, client_name, company_name, email, phone, status')
          .order('created_at', { ascending: false });

        if (clientsErr) throw clientsErr;

        const { data: commsData } = await supabase
          .from('client_commercials')
          .select('*');

        const commsMap = new Map((commsData || []).map((c) => [c.client_id, c]));

        const combined = (clientsData || []).map((client) => ({
          ...client,
          commercial: commsMap.get(client.id),
        }));

        setClients(combined as any);

        if (preselectedClientId) {
          setSelectedClientId(preselectedClientId);
          const matched = combined.find((c) => c.id === preselectedClientId);
          if (matched?.commercial?.currency) {
            setCurrency(matched.commercial.currency);
          }
        } else if (combined.length > 0 && !selectedClientId) {
          setSelectedClientId(combined[0].id);
          if (combined[0].commercial?.currency) {
            setCurrency(combined[0].commercial.currency);
          }
        }
      } catch (err: any) {
        console.error('Failed to load clients for payment modal:', err);
      } finally {
        setIsLoadingClients(false);
      }
    }

    fetchClients();
  }, [isOpen, preselectedClientId]);

  // When client changes, auto-match currency
  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    const matched = clients.find((c) => c.id === clientId);
    if (matched?.commercial?.currency) {
      setCurrency(matched.commercial.currency);
    }
  };

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setFeedback({ type: 'error', message: 'Please enter a valid payment amount greater than zero.' });
      return;
    }

    if (!transactionReference.trim()) {
      setFeedback({ type: 'error', message: 'Transaction reference (UTR / UPI Ref / Cheque No) is mandatory.' });
      return;
    }

    if (!selectedClientId) {
      setFeedback({ type: 'error', message: 'Please select a client account.' });
      return;
    }

    setIsSubmitting(true);    if (!supabase) return;
    try {
      const { error: insertErr } = await supabase.from('client_payments').insert({
        client_id: selectedClientId,
        commercial_id: selectedClient?.commercial?.id || null,
        amount: numAmount,
        currency,
        payment_method: paymentMethod,
        transaction_reference: transactionReference.trim(),
        received_at: new Date(receivedAt).toISOString(),
        payment_notes: paymentNotes.trim() || null,
        proof_attachment_url: proofAttachmentUrl.trim() || null,
        status: 'recorded', // Recorded pending admin verification
      });

      if (insertErr) throw insertErr;

      setFeedback({
        type: 'success',
        message: 'Payment successfully recorded in pending status. It must be verified before counting toward revenue.',
      });

      setTimeout(() => {
        onPaymentRecorded();
        onClose();
      }, 1200);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to record payment.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-xl rounded-2xl border border-border bg-card p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-base font-bold text-foreground">Record Client Payment</h2>
              <p className="text-xs text-muted-foreground">Manually log received customer transfers, UPI, or cash</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
          >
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
          {/* Client Selection */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Select Client Account *
            </label>
            {isLoadingClients ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                Loading clients...
              </div>
            ) : (
              <select
                value={selectedClientId}
                onChange={(e) => handleClientChange(e.target.value)}
                required
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">-- Choose a Client --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.client_name} {c.company_name ? `(${c.company_name})` : ''} — {c.client_id}
                  </option>
                ))}
              </select>
            )}

            {selectedClient?.commercial && (
              <div className="mt-2 rounded-lg bg-muted/50 p-2.5 text-[11px] text-muted-foreground flex items-center justify-between">
                <span>Agreed Contract Amount:</span>
                <span className="font-mono font-bold text-foreground">
                  {selectedClient.commercial.currency === 'INR' ? '₹' : '$'}
                  {Number(selectedClient.commercial.agreed_project_amount || 0).toLocaleString()} {selectedClient.commercial.currency}
                </span>
              </div>
            )}
          </div>

          {/* Amount & Currency Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Payment Amount *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-muted-foreground">
                  {currency === 'INR' ? '₹' : '$'}
                </span>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="e.g. 50000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-8 text-xs font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Currency *
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as 'INR' | 'USD')}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="INR">INR (₹ - Indian Rupee)</option>
                <option value="USD">USD ($ - US Dollar)</option>
              </select>
            </div>
          </div>

          {/* Payment Method & Transaction Reference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Payment Method *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="bank_transfer">Bank Transfer (IMPS / NEFT / RTGS)</option>
                <option value="upi">UPI (GPay / PhonePe / Paytm / BHIM)</option>
                <option value="card">Card / International Wire</option>
                <option value="cash">Cash Receipt</option>
                <option value="other">Other Official Channel</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Transaction Reference / UTR *
              </label>
              <Input
                type="text"
                required
                placeholder="e.g. UTR123456789012 or UPI-998877"
                value={transactionReference}
                onChange={(e) => setTransactionReference(e.target.value)}
                className="text-xs font-mono"
              />
            </div>
          </div>

          {/* Date Received & Proof Attachment URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Date Payment Received *
              </label>
              <Input
                type="date"
                required
                value={receivedAt}
                onChange={(e) => setReceivedAt(e.target.value)}
                className="text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Receipt / Screenshot URL (Optional)
              </label>
              <Input
                type="url"
                placeholder="https://..."
                value={proofAttachmentUrl}
                onChange={(e) => setProofAttachmentUrl(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Internal Verification Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Received 50% advance for Website Development milestone via HDFC Bank"
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 shadow-sm">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Recording...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Record Payment (Pending)
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}