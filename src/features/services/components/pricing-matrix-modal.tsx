'use client';

import React, { useState, useEffect } from 'react';
import { X, DollarSign, CheckCircle2, Layers, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Service, PricingTier, ServiceTierPrice } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

interface PricingMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: Service;
  tiers: PricingTier[];
  onSuccess: () => void;
}

export function PricingMatrixModal({
  isOpen,
  onClose,
  service,
  tiers,
  onSuccess,
}: PricingMatrixModalProps) {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [prices, setPrices] = useState<Record<string, { amount: string; customQuote: boolean; customLabel: string; notes: string }>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && service) {
      fetchExistingPrices();
    }
  }, [isOpen, service, currency]);

  const fetchExistingPrices = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const { data, error } = await supabase
        .from('service_tier_prices')
        .select('*')
        .eq('service_id', service.id)
        .eq('currency', currency);

      if (error) throw error;

      const initialPrices: Record<string, { amount: string; customQuote: boolean; customLabel: string; notes: string }> = {};

      tiers.forEach((t) => {
        const found = data?.find((p) => p.tier_id === t.id);
        initialPrices[t.id] = {
          amount: found?.amount ? String(found.amount) : '',
          customQuote: t.is_custom_quote || (found?.amount === null && found?.custom_quote_label !== null),
          customLabel: found?.custom_quote_label || 'Custom quotation — Contact USolve',
          notes: found?.notes || '',
        };
      });

      setPrices(initialPrices);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load existing tier prices.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePriceChange = (tierId: string, val: string) => {
    setPrices((prev) => ({
      ...prev,
      [tierId]: {
        ...prev[tierId],
        amount: val,
      },
    }));
  };

  const handleCustomQuoteToggle = (tierId: string, checked: boolean) => {
    setPrices((prev) => ({
      ...prev,
      [tierId]: {
        ...prev[tierId],
        customQuote: checked,
        amount: checked ? '' : prev[tierId]?.amount || '',
      },
    }));
  };

  const handleCustomLabelChange = (tierId: string, val: string) => {
    setPrices((prev) => ({
      ...prev,
      [tierId]: {
        ...prev[tierId],
        customLabel: val,
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client not configured.');

      const upsertRows = tiers.map((tier) => {
        const current = prices[tier.id] || { amount: '', customQuote: tier.is_custom_quote, customLabel: '', notes: '' };
        const numAmount = current.amount && !current.customQuote ? parseFloat(current.amount) : null;

        return {
          service_id: service.id,
          tier_id: tier.id,
          currency,
          amount: numAmount,
          custom_quote_label: current.customQuote ? (current.customLabel || 'Custom quotation — Contact USolve') : null,
          is_active: true,
          updated_at: new Date().toISOString(),
        };
      });

      for (const row of upsertRows) {
        // Upsert by unique constraint (service_id, tier_id, currency)
        const { error } = await supabase
          .from('service_tier_prices')
          .upsert(row, { onConflict: 'service_id,tier_id,currency' });
        if (error) throw error;
      }

      setSuccessMsg(`Pricing for ${service.name} (${currency}) saved successfully.`);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update pricing rates.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-foreground">Package Pricing & Tiers</h2>
                <Badge variant="outline" className="text-[11px] capitalize">
                  {service.category}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Configure rates for <strong className="text-foreground">{service.name}</strong> across all standard tiers.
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

        {/* Currency Switcher */}
        <div className="flex items-center justify-between mt-4 p-3 rounded-xl bg-muted/40 border border-border/60">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Billing Market:</span>
            <span>Configure domestic INR or international USD rate cards.</span>
          </div>
          <div className="flex gap-1.5 bg-background border border-border rounded-lg p-1">
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                currency === 'INR' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              ₹ INR (India)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                currency === 'USD' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              $ USD (International)
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="space-y-3">
            {tiers.map((tier) => {
              const current = prices[tier.id] || { amount: '', customQuote: tier.is_custom_quote, customLabel: '', notes: '' };
              const isCustom = current.customQuote;

              return (
                <div
                  key={tier.id}
                  className="rounded-xl border border-border/80 bg-background/50 p-4 transition-all hover:border-primary/30"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/40">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">{tier.name} Tier</span>
                        {tier.is_custom_quote && (
                          <Badge variant="secondary" className="text-[10px]">
                            Custom Scope
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {tier.description || 'Standard package tier'}
                      </p>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isCustom}
                        onChange={(e) => handleCustomQuoteToggle(tier.id, e.target.checked)}
                        className="rounded border-input text-primary focus:ring-primary h-3.5 w-3.5"
                      />
                      Custom Quote / No Fixed Price
                    </label>
                  </div>

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {!isCustom ? (
                      <div>
                        <label className="text-xs font-medium text-foreground">
                          Package Price ({currency === 'INR' ? '₹ INR' : '$ USD'}) *
                        </label>
                        <div className="relative mt-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-semibold">
                            {currency === 'INR' ? '₹' : '$'}
                          </span>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="e.g. 24999.00"
                            value={current.amount}
                            onChange={(e) => handlePriceChange(tier.id, e.target.value)}
                            className="pl-8 text-xs font-mono font-medium"
                            required={!isCustom}
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="text-xs font-medium text-foreground">
                          Custom Quote Label for Associates *
                        </label>
                        <Input
                          value={current.customLabel}
                          onChange={(e) => handleCustomLabelChange(tier.id, e.target.value)}
                          placeholder="e.g. Custom quote — Contact USolve for estimate"
                          className="mt-1 text-xs"
                          required={isCustom}
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-xs font-medium text-foreground">Tier Inclusions / Notes</label>
                      <Input
                        value={current.notes}
                        onChange={(e) =>
                          setPrices((prev) => ({
                            ...prev,
                            [tier.id]: { ...prev[tier.id], notes: e.target.value },
                          }))
                        }
                        placeholder="e.g. Includes 5 responsive pages + CMS"
                        className="mt-1 text-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border/60">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Associates see standard package prices. Client-specific negotiations remain confidential.</span>
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={onClose} size="sm" disabled={isSaving}>
                Close
              </Button>
              <Button type="submit" size="sm" disabled={isSaving || isLoading} className="gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                {isSaving ? 'Saving...' : `Save ${currency} Prices`}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
