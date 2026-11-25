'use client';

import React, { useState, useEffect } from 'react';
import { X, Layers, CheckCircle2, AlertCircle, Percent, DollarSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { CommissionPolicy } from '@/types/database';

interface CommissionPolicyModalProps {
  policy: CommissionPolicy | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function CommissionPolicyModal({
  policy,
  isOpen,
  onClose,
  onSaved,
}: CommissionPolicyModalProps) {
  const supabase = getSupabaseBrowserClient();

  const [policyCode, setPolicyCode] = useState('');
  const [policyName, setPolicyName] = useState('');
  const [country, setCountry] = useState('India');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [standardCommission, setStandardCommission] = useState('1500');
  const [milestoneClientCount, setMilestoneClientCount] = useState('5');
  const [milestoneCommissionPerClient, setMilestoneCommissionPerClient] = useState('2000');
  const [postMilestoneCommission, setPostMilestoneCommission] = useState('2000');
  const [eligibilityPercentage, setEligibilityPercentage] = useState('50');
  const [milestoneScope, setMilestoneScope] = useState<'lifetime' | 'yearly' | 'quarterly' | 'monthly'>('lifetime');
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (policy) {
      setPolicyCode(policy.policy_code);
      setPolicyName(policy.policy_name);
      setCountry(policy.country);
      setCurrency(policy.currency);
      setStandardCommission(String(policy.standard_commission));
      setMilestoneClientCount(String(policy.milestone_client_count));
      setMilestoneCommissionPerClient(String(policy.milestone_commission_per_client));
      setPostMilestoneCommission(String(policy.post_milestone_commission));
      setEligibilityPercentage(String(policy.eligibility_percentage));
      setMilestoneScope(policy.milestone_scope);
      setIsActive(policy.is_active);
    } else {
      setPolicyCode('');
      setPolicyName('');
      setCountry('India');
      setCurrency('INR');
      setStandardCommission('1500');
      setMilestoneClientCount('5');
      setMilestoneCommissionPerClient('2000');
      setPostMilestoneCommission('2000');
      setEligibilityPercentage('50');
      setMilestoneScope('lifetime');
      setIsActive(true);
    }
    setFeedback(null);
  }, [policy, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const stdComm = parseFloat(standardCommission);
    const msCount = parseInt(milestoneClientCount, 10);
    const msComm = parseFloat(milestoneCommissionPerClient);
    const postMsComm = parseFloat(postMilestoneCommission);
    const eligPct = parseFloat(eligibilityPercentage);

    if (isNaN(stdComm) || stdComm < 0 || isNaN(msComm) || msComm < 0) {
      setFeedback({ type: 'error', message: 'Commission amounts must be valid non-negative numbers.' });
      return;
    }

    setIsSubmitting(true);    if (!supabase) return;
    try {
      if (policy) {
        // Update existing policy
        const { error } = await supabase
          .from('commission_policies')
          .update({
            policy_name: policyName.trim(),
            country: country.trim(),
            currency,
            standard_commission: stdComm,
            milestone_client_count: msCount,
            milestone_commission_per_client: msComm,
            post_milestone_commission: postMsComm,
            eligibility_percentage: eligPct,
            milestone_scope: milestoneScope,
            is_active: isActive,
            updated_at: new Date().toISOString(),
          })
          .eq('id', policy.id);

        if (error) throw error;
      } else {
        // Insert new policy
        const { error } = await supabase.from('commission_policies').insert({
          policy_code: policyCode.trim().toUpperCase(),
          policy_name: policyName.trim(),
          country: country.trim(),
          currency,
          standard_commission: stdComm,
          milestone_client_count: msCount,
          milestone_commission_per_client: msComm,
          post_milestone_commission: postMsComm,
          eligibility_percentage: eligPct,
          milestone_scope: milestoneScope,
          is_active: isActive,
        });

        if (error) throw error;
      }

      setFeedback({ type: 'success', message: 'Commission policy successfully saved!' });
      setTimeout(() => {
        onSaved();
        onClose();
      }, 1000);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save policy.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Percent className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-base font-bold text-foreground">
                {policy ? 'Edit Commission Policy' : 'Create Commission Policy'}
              </h2>
              <p className="text-xs text-muted-foreground">Configure market rates, milestone bonuses, and qualification thresholds</p>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Policy Code *
              </label>
              <Input
                type="text"
                required
                disabled={!!policy}
                placeholder="e.g. INDIA_STANDARD"
                value={policyCode}
                onChange={(e) => setPolicyCode(e.target.value)}
                className="text-xs font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Policy Name *
              </label>
              <Input
                type="text"
                required
                placeholder="e.g. India Standard Policy"
                value={policyName}
                onChange={(e) => setPolicyName(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Country / Market</label>
              <Input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="text-xs"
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

          {/* Rates Grid */}
          <div className="rounded-xl border border-border/80 bg-muted/40 p-4 space-y-3">
            <div className="text-xs font-bold text-foreground">Commission Rates & Tiers</div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Standard Commission (Clients 1 to 4) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={standardCommission}
                  onChange={(e) => setStandardCommission(e.target.value)}
                  className="text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Milestone Target Client Count *
                </label>
                <Input
                  type="number"
                  min="1"
                  required
                  value={milestoneClientCount}
                  onChange={(e) => setMilestoneClientCount(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Milestone Rate / Client (Retroactive) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={milestoneCommissionPerClient}
                  onChange={(e) => setMilestoneCommissionPerClient(e.target.value)}
                  className="text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Post-Milestone Rate (6th Client Onward) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={postMilestoneCommission}
                  onChange={(e) => setPostMilestoneCommission(e.target.value)}
                  className="text-xs font-mono font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Qualification Revenue Threshold (%) *
                </label>
                <Input
                  type="number"
                  step="1"
                  min="1"
                  max="100"
                  required
                  value={eligibilityPercentage}
                  onChange={(e) => setEligibilityPercentage(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Milestone Scope
                </label>
                <select
                  value={milestoneScope}
                  onChange={(e) => setMilestoneScope(e.target.value as any)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="lifetime">Lifetime Cumulative (Default)</option>
                  <option value="yearly">Yearly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActivePolicy"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <label htmlFor="isActivePolicy" className="text-xs font-medium text-foreground">
              Policy is active and available for associate assignments
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 shadow-sm">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Policy'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}