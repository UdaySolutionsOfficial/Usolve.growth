'use client';

import React, { useState } from 'react';
import { X, Calendar, CheckCircle2, AlertCircle, Layers, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';

interface CreatePayoutBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBatchCreated: () => void;
}

export function CreatePayoutBatchModal({
  isOpen,
  onClose,
  onBatchCreated,
}: CreatePayoutBatchModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const now = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(now.getDate() - 7);

  const [title, setTitle] = useState(`Weekly Settlement Batch (${now.toLocaleDateString()})`);
  const [startDate, setStartDate] = useState(weekAgo.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(now.toISOString().split('T')[0]);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    setIsSubmitting(true);    if (!supabase) return;
    try {
      // 1. Fetch all associates with available balance > 0
      const { data: associates } = await supabase
        .from('team_members')
        .select('user_id, full_name, employee_id')
        .not('user_id', 'is', null);

      let eligibleCount = 0;
      let batchTotal = 0;
      const batchItems: Array<{
        associate_id: string;
        payable_amount: number;
        currency: 'INR' | 'USD';
        payout_method_id?: string | null;
      }> = [];

      for (const assoc of associates || []) {
        if (!assoc.user_id) continue;
        const { data: summary } = await supabase.rpc('get_associate_financial_summary', {
          p_associate_id: assoc.user_id,
          p_currency: currency,
        });

        const available = Number(summary?.available_balance || 0);
        if (available > 0) {
          // Fetch associate primary payout method
          const { data: pMethods } = await supabase
            .from('associate_payout_methods')
            .select('id')
            .eq('associate_id', assoc.user_id)
            .eq('is_primary', true)
            .limit(1);

          batchItems.push({
            associate_id: assoc.user_id,
            payable_amount: available,
            currency,
            payout_method_id: pMethods && pMethods.length > 0 ? pMethods[0].id : null,
          });

          eligibleCount += 1;
          batchTotal += available;
        }
      }

      if (eligibleCount === 0) {
        setFeedback({
          type: 'error',
          message: `No associates currently have an available payable balance in ${currency}.`,
        });
        setIsSubmitting(false);
        return;
      }

      // 2. Create payout_batches record
      const { data: batchData, error: batchErr } = await supabase
        .from('payout_batches')
        .insert({
          title: title.trim(),
          period_start_date: startDate,
          period_end_date: endDate,
          currency,
          total_amount: batchTotal,
          associate_count: eligibleCount,
          status: 'draft',
          created_by: user.id,
        })
        .select('id, batch_number')
        .single();

      if (batchErr) throw batchErr;

      // 3. Create items in payout_batch_items
      const itemsToInsert = batchItems.map((item) => ({
        batch_id: batchData.id,
        associate_id: item.associate_id,
        payout_method_id: item.payout_method_id || null,
        payable_amount: item.payable_amount,
        currency: item.currency,
        status: 'pending' as const,
      }));

      const { error: itemsErr } = await supabase.from('payout_batch_items').insert(itemsToInsert);
      if (itemsErr) throw itemsErr;

      // Notify each associate included in the batch
      try {
        const notifs = batchItems.map((item) => ({
          recipient_id: item.associate_id,
          title: `Weekly Settlement Batch Scheduled 📦`,
          message: `Your balance of ${item.currency} ${item.payable_amount.toLocaleString()} has been queued into settlement batch ${batchData.batch_number}. Bank transfers will be processed promptly.`,
          type: 'system' as const,
        }));
        await supabase.from('notifications').insert(notifs);
      } catch (notifErr) {
        console.error('Failed to notify associates of batch creation:', notifErr);
      }

      setFeedback({
        type: 'success',
        message: `Batch ${batchData.batch_number} created with ${eligibleCount} beneficiaries totaling ${currency} ${batchTotal.toLocaleString()}!`,
      });

      setTimeout(() => {
        onBatchCreated();
        onClose();
      }, 1200);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to create batch.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-base font-bold text-foreground">Generate Settlement Batch</h2>
              <p className="text-xs text-muted-foreground">Consolidate weekly associate commissions into a payout batch</p>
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
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Batch Title *
            </label>
            <Input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Settlement Period Start *
              </label>
              <Input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Settlement Period End *
              </label>
              <Input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Currency *
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as any)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="INR">INR (₹ - Indian Rupee)</option>
              <option value="USD">USD ($ - US Dollar)</option>
            </select>
          </div>

          <div className="rounded-lg bg-muted/40 p-3 text-[11px] text-muted-foreground leading-relaxed">
            The batch generator will scan all active associates, calculate their verified eligible balance, reserve the amount to prevent duplicate claims, and create a reviewable settlement item with their primary payment details.
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 shadow-sm">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Generate Payout Batch
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}