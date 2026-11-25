'use client';

import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { TeamMember, Client } from '@/types/database';

interface SpecialBonusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBonusAwarded: () => void;
}

export function SpecialBonusModal({ isOpen, onClose, onBonusAwarded }: SpecialBonusModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [associates, setAssociates] = useState<TeamMember[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedAssociateId, setSelectedAssociateId] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [reason, setReason] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    async function fetchData() {
      setIsLoading(true);    if (!supabase) return;
      try {
        const { data: tmData } = await supabase
          .from('team_members')
          .select('*')
          .not('user_id', 'is', null)
          .order('full_name');

        const { data: clientsData } = await supabase
          .from('clients')
          .select('*')
          .order('client_name');

        setAssociates(tmData || []);
        setClients(clientsData || []);

        if (tmData && tmData.length > 0) {
          setSelectedAssociateId(tmData[0].user_id!);
        }
      } catch (err: any) {
        console.error('Failed to load associates/clients for bonus modal:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setFeedback({ type: 'error', message: 'Please enter a valid bonus amount greater than zero.' });
      return;
    }

    if (!selectedAssociateId) {
      setFeedback({ type: 'error', message: 'Please select an associate.' });
      return;
    }

    if (!reason.trim()) {
      setFeedback({ type: 'error', message: 'Please provide an official business reason for this performance bonus.' });
      return;
    }

    setIsSubmitting(true);    if (!supabase) return;
    try {
      // 1. Insert into special_bonuses
      const { data: bonusData, error: bonusErr } = await supabase
        .from('special_bonuses')
        .insert({
          associate_id: selectedAssociateId,
          client_id: selectedClientId || null,
          amount: numAmount,
          currency,
          reason: reason.trim(),
          status: 'approved',
          approved_by: user.id,
          approved_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (bonusErr) throw bonusErr;

      // 2. Insert into commission_ledger_entries so it's credited in associate's available balance
      const { error: ledgerErr } = await supabase.from('commission_ledger_entries').insert({
        associate_id: selectedAssociateId,
        client_id: selectedClientId || null,
        entry_type: 'special_bonus',
        amount: numAmount,
        currency,
        description: `Special performance bonus: ${reason.trim()}`,
        reference_id: bonusData.id,
        created_by: user.id,
      });

      if (ledgerErr) throw ledgerErr;

      // 3. Notify associate
      await supabase.from('notifications').insert({
        recipient_id: selectedAssociateId,
        title: `Special Performance Bonus Awarded! (+${currency} ${numAmount.toLocaleString()})`,
        message: `Management has awarded you a discretionary performance bonus: "${reason.trim()}". This amount is immediately available for payout.`,
        type: 'system',
      });

      setFeedback({
        type: 'success',
        message: 'Special bonus successfully awarded and credited to the associate!',
      });

      setTimeout(() => {
        onBonusAwarded();
        onClose();
      }, 1200);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to award bonus.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            <div>
              <h2 className="text-base font-bold text-foreground">Award Special Performance Bonus</h2>
              <p className="text-xs text-muted-foreground">Discretionary reward for strategic clients or multi-service conversions</p>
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
              Select Growth Associate *
            </label>
            {isLoading ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                Loading associates...
              </div>
            ) : (
              <select
                value={selectedAssociateId}
                onChange={(e) => setSelectedAssociateId(e.target.value)}
                required
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">-- Choose Associate --</option>
                {associates.map((tm) => (
                  <option key={tm.id} value={tm.user_id || ''}>
                    {tm.full_name} ({tm.employee_id}) — {tm.email}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Related Client (Optional)
            </label>
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">-- No Specific Client (General Bonus) --</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.client_name} {c.company_name ? `(${c.company_name})` : ''} — {c.client_id}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Bonus Amount *
              </label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="e.g. 3000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Currency *</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as 'INR' | 'USD')}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Official Award Reason *
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Exceptional multi-service conversion bonus for enterprise corporate client account."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 shadow-sm bg-amber-600 hover:bg-amber-700 text-white">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Awarding...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Award Bonus
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}