'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Wallet,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  CreditCard,
  Building2,
  Clock,
  ArrowRight,
  Download,
  RefreshCw,
  Plus,
  Banknote,
  DollarSign,
  Layers,
  Award,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { PayoutMethodModal } from '@/features/earnings/components/payout-method-modal';
import { EmergencyPayoutModal } from '@/features/earnings/components/emergency-payout-modal';
import type {
  CommissionEntitlement,
  CommissionLedgerEntry,
  PayoutRequest,
  AssociatePayoutMethod,
  AssociateFinancialSummary,
  Client,
} from '@/types/database';

export default function EarningsPage() {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [isLoading, setIsLoading] = useState(true);

  // Financial summary from RPC
  const [summary, setSummary] = useState<AssociateFinancialSummary>({
    currency: 'INR',
    total_earned: 0,
    standard_earned: 0,
    milestone_bonuses: 0,
    special_bonuses: 0,
    total_settled: 0,
    pending_reservations: 0,
    available_balance: 0,
    qualifying_client_count: 0,
    milestone_target: 5,
    milestone_achieved: false,
  });

  // Data states
  const [entitlements, setEntitlements] = useState<Array<CommissionEntitlement & { client?: Client }>>([]);
  const [ledgerEntries, setLedgerEntries] = useState<CommissionLedgerEntry[]>([]);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [batchItems, setBatchItems] = useState<any[]>([]);
  const [payoutMethods, setPayoutMethods] = useState<AssociatePayoutMethod[]>([]);
  const [approvedAwaitingClients, setApprovedAwaitingClients] = useState<Array<{
    id: string;
    name: string;
    code: string;
    created_at: string;
    expectedReward: number;
  }>>([]);

  // Modals
  const [isPayoutMethodModalOpen, setIsPayoutMethodModalOpen] = useState(false);
  const [selectedPayoutMethod, setSelectedPayoutMethod] = useState<AssociatePayoutMethod | null>(null);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleAccountIds, setVisibleAccountIds] = useState<Record<string, boolean>>({});

  const toggleAccountVisibility = (id: string) => {
    setVisibleAccountIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Active tab
  const [activeTab, setActiveTab] = useState<'ledger' | 'entitlements' | 'payouts' | 'methods'>('ledger');

  const fetchEarningsData = useCallback(async () => {
    if (!user || !supabase) return;
    setIsLoading(true);

    try {
      // 1. Fetch live financial summary via RPC
      const { data: summaryData, error: summaryErr } = await supabase.rpc('get_associate_financial_summary', {
        p_associate_id: user.id,
        p_currency: currency,
      });

      if (summaryErr) {
        console.error('Error fetching summary RPC:', summaryErr);
      } else if (summaryData) {
        setSummary(summaryData as unknown as AssociateFinancialSummary);
      }

      // 2. Fetch entitlements
      const { data: entData } = await supabase
        .from('commission_entitlements')
        .select('*')
        .eq('associate_id', user.id)
        .eq('currency', currency)
        .order('qualified_at', { ascending: false });

      // Fetch client names for entitlements
      const clientIds = (entData || []).map(e => e.client_id).filter(Boolean);
      let clientsMap = new Map<string, Client>();
      if (clientIds.length > 0) {
        const { data: clientsData } = await supabase
          .from('clients')
          .select('id, client_name, client_id')
          .in('id', clientIds);
        clientsMap = new Map((clientsData || []).map(c => [c.id, c as Client]));
      }

      const enrichedEntitlements = (entData || []).map(e => ({
        ...e,
        client: clientsMap.get(e.client_id),
      }));

      // 3. Fetch ledger entries
      const { data: ledData } = await supabase
        .from('commission_ledger_entries')
        .select('*')
        .eq('associate_id', user.id)
        .eq('currency', currency)
        .order('created_at', { ascending: false });

      // 4. Fetch payout requests
      const { data: reqData } = await supabase
        .from('payout_requests')
        .select('*')
        .eq('associate_id', user.id)
        .eq('currency', currency)
        .order('created_at', { ascending: false });

      // 4b. Fetch weekly batch payout items
      const { data: batchData } = await supabase
        .from('payout_batch_items')
        .select('*, payout_batches(batch_number, title)')
        .eq('associate_id', user.id)
        .eq('currency', currency)
        .order('created_at', { ascending: false });

      // 5. Fetch payout methods
      const { data: methodData } = await supabase
        .from('associate_payout_methods')
        .select('*')
        .eq('associate_id', user.id)
        .order('is_primary', { ascending: false });

      // 6. Fetch approved clients/prospects awaiting qualifying 50% payment ("Reward Ahead")
      const [allEntClientsRes, userClientsRes, approvedProspectsRes, policyRes] = await Promise.all([
        supabase
          .from('commission_entitlements')
          .select('client_id')
          .eq('associate_id', user.id),
        supabase
          .from('clients')
          .select('id, client_id, client_name, original_prospect_id, created_at')
          .eq('referrer_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('prospects')
          .select('id, prospect_number, referral_number, customer_name, company_name, created_at')
          .eq('referrer_id', user.id)
          .eq('status', 'approved')
          .order('created_at', { ascending: false }),
        supabase
          .from('commission_policies')
          .select('standard_commission, milestone_client_count, milestone_commission_per_client, post_milestone_commission')
          .eq('currency', currency)
          .eq('is_active', true)
          .limit(1)
          .maybeSingle(),
      ]);

      const qualifiedClientIdSet = new Set(
        (allEntClientsRes.data || []).map((e: any) => e.client_id).filter(Boolean)
      );
      const qualifiedCount = Number((summaryData as any)?.qualifying_client_count ?? 0);
      const policy = policyRes.data as any;
      const expectedRewardRate = policy
        ? qualifiedCount + 1 >= Number(policy.milestone_client_count || 5)
          ? Number(policy.post_milestone_commission || 2000)
          : Number(policy.standard_commission || 1500)
        : currency === 'INR'
        ? qualifiedCount + 1 >= 5
          ? 2000
          : 1500
        : 0;

      const userClients = (userClientsRes.data || []) as Array<{
        id: string;
        client_id: string;
        client_name: string;
        original_prospect_id: string | null;
        created_at: string;
      }>;
      const linkedProspectIds = new Set(userClients.map((c) => c.original_prospect_id).filter(Boolean));

      const awaitingFromClients = userClients
        .filter((c) => !qualifiedClientIdSet.has(c.id))
        .map((c) => ({
          id: c.id,
          name: c.client_name,
          code: c.client_id,
          created_at: c.created_at,
          expectedReward: expectedRewardRate,
        }));

      const awaitingFromProspects = ((approvedProspectsRes.data || []) as any[])
        .filter((p) => !linkedProspectIds.has(p.id))
        .map((p) => ({
          id: p.id,
          name: p.company_name ? `${p.customer_name} (${p.company_name})` : p.customer_name,
          code: p.referral_number || p.prospect_number,
          created_at: p.created_at,
          expectedReward: expectedRewardRate,
        }));

      setApprovedAwaitingClients([...awaitingFromClients, ...awaitingFromProspects]);

      setEntitlements(enrichedEntitlements);
      setLedgerEntries(ledData || []);
      setPayoutRequests(reqData || []);
      setBatchItems(batchData || []);
      setPayoutMethods(methodData || []);
    } catch (err) {
      console.error('Error loading associate earnings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, currency]);

  useEffect(() => {
    fetchEarningsData();
  }, [fetchEarningsData]);

  const symbol = currency === 'INR' ? '₹' : '$';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Associate Earnings & Commission Ledger"
        description="Transparent tracking of verified qualifying clients, milestone progression, available balances, and weekly bank settlements."
        breadcrumbs={[
          { label: 'Portal', href: '/portal' },
          { label: 'My Earnings' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {/* Currency selector toggle */}
            <div className="flex items-center rounded-lg border border-border p-0.5 bg-muted/40">
              <button
                onClick={() => setCurrency('INR')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  currency === 'INR'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                INR (₹) India
              </button>
              <button
                onClick={() => setCurrency('USD')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  currency === 'USD'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                USD ($) Intl
              </button>
            </div>

            <Button
              size="sm"
              onClick={() => setIsEmergencyModalOpen(true)}
              disabled={summary.available_balance <= 0}
              className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            >
              <Banknote className="h-4 w-4" />
              Request Payout
            </Button>
          </div>
        }
      />

      {/* Primary KPI Balance Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Available Balance */}
        <Card className="border-border/80 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/30">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                Available for Payout
              </span>
              <div className="h-8 w-8 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Wallet className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold font-mono text-foreground mt-2">
              {symbol}{summary.available_balance.toLocaleString()}
            </h3>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2 pt-2 border-t border-border/40">
              <span>Automatic Monday payout</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">Ready</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Earned */}
        <Card className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Lifetime Earned
              </span>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold font-mono text-foreground mt-2">
              {symbol}{summary.total_earned.toLocaleString()}
            </h3>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2 pt-2 border-t border-border/40">
              <span>Standard: {symbol}{summary.standard_earned.toLocaleString()}</span>
              <span>Milestone: +{symbol}{summary.milestone_bonuses.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Settled */}
        <Card className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Total Settled to Bank
              </span>
              <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold font-mono text-foreground mt-2">
              {symbol}{summary.total_settled.toLocaleString()}
            </h3>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2 pt-2 border-t border-border/40">
              <span>Transferred with UTR</span>
              <span className="text-blue-600 dark:text-blue-400 font-medium">Completed</span>
            </div>
          </CardContent>
        </Card>

        {/* Processing / In Reservation */}
        <Card className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                In Processing
              </span>
              <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold font-mono text-foreground mt-2">
              {symbol}{summary.pending_reservations.toLocaleString()}
            </h3>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2 pt-2 border-t border-border/40">
              <span>Mid-cycle / Batch queue</span>
              <span className="text-amber-600 dark:text-amber-400 font-medium">Reserved</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 5-Client Milestone Progress Tracker */}
      <Card className="border-primary/30 bg-gradient-to-r from-primary/5 via-background to-primary/5 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-border/60">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                <h3 className="text-base font-bold text-foreground">
                  5-Client Growth Milestone
                </h3>
                {summary.milestone_achieved && (
                  <Badge variant="default" className="bg-primary text-primary-foreground text-xs font-mono">
                    UNLOCKED: ₹2,000 / CLIENT
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground max-w-xl">
                Achieve 5 verified qualifying clients to unlock a <strong>retrospective ₹500 top-up on your first 4 clients</strong> (₹2,000 bonus total) and earn <strong>₹2,000 on every client</strong> from client 5 onward!
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-muted-foreground">Qualifying Progress</p>
              <p className="text-2xl font-bold font-mono text-primary">
                {summary.qualifying_client_count} / {summary.milestone_target} Clients
              </p>
            </div>
          </div>

          {/* Stepper Bar */}
          <div className="pt-6">
            <div className="grid grid-cols-5 gap-2 text-center">
              {[1, 2, 3, 4, 5].map(step => {
                const isPassed = summary.qualifying_client_count >= step;
                const isCurrent = summary.qualifying_client_count === step - 1;
                return (
                  <div key={step} className="space-y-2">
                    <div
                      className={`h-2.5 rounded-full transition-all ${
                        isPassed
                          ? 'bg-primary shadow-xs'
                          : isCurrent
                          ? 'bg-primary/40 animate-pulse'
                          : 'bg-muted'
                      }`}
                    />
                    <div className="text-xs font-medium">
                      <span className={isPassed ? 'text-primary font-bold' : 'text-muted-foreground'}>
                        Client #{step}
                      </span>
                      <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                        {step === 5 ? (
                          <span className="text-primary font-semibold">₹2,000 + ₹2k Retro!</span>
                        ) : isPassed && summary.milestone_achieved ? (
                          <span>₹2,000 (Top-Up)</span>
                        ) : (
                          <span>₹1,500</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reward Ahead: Approved Clients Awaiting Qualifying Payment */}
      {approvedAwaitingClients.length > 0 && (
        <Card className="border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-background to-emerald-500/5">
          <CardHeader className="py-3.5 px-5 border-b border-amber-500/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />
                <CardTitle className="text-sm font-bold text-foreground">
                  Reward Ahead — Approved Clients ({approvedAwaitingClients.length})
                </CardTitle>
              </div>
              <Badge
                variant="outline"
                className="w-fit text-[10px] font-semibold border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
              >
                Tracked &bull; Credited Soon Upon Client Payment
              </Badge>
            </div>
            <CardDescription className="text-xs text-muted-foreground mt-1">
              These referrals are officially approved by USolve. Your commission is recorded and will credit to your Available Balance automatically once the client completes their qualifying 50% payment.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {approvedAwaitingClients.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-card/80 p-3.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-foreground truncate">{item.name}</div>
                    <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                      {item.code} &bull; Approved {new Date(item.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge
                      variant="outline"
                      className="text-[10px] font-semibold border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    >
                      Reward Ahead
                    </Badge>
                    {item.expectedReward > 0 && (
                      <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400">
                        ~{symbol}{item.expectedReward.toLocaleString()} soon
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs Section */}
      <div className="space-y-4">
        {/* Tab Buttons */}
        <div className="flex items-center gap-2 border-b border-border pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'ledger'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            Earnings Ledger ({ledgerEntries.length})
          </button>
          <button
            onClick={() => setActiveTab('entitlements')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'entitlements'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            Qualified Clients ({entitlements.length})
          </button>
          <button
            onClick={() => setActiveTab('payouts')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'payouts'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            Payout History ({payoutRequests.length + batchItems.length})
          </button>
          <button
            onClick={() => setActiveTab('methods')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'methods'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            Bank & UPI Setup ({payoutMethods.length})
          </button>
        </div>

        {/* Tab 1: Ledger Entries */}
        {activeTab === 'ledger' && (
          <Card className="border-border/80 overflow-hidden">
            <CardHeader className="py-3 px-4 bg-muted/20 border-b border-border/60">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Immutable Financial Ledger
                </CardTitle>
                <span className="text-[11px] text-muted-foreground">
                  Audit-tracked credits and settlement debits
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/80 bg-muted/40 text-muted-foreground">
                      <th className="py-3 px-4 text-left font-medium">Transaction #</th>
                      <th className="py-3 px-4 text-left font-medium">Date</th>
                      <th className="py-3 px-4 text-left font-medium">Type</th>
                      <th className="py-3 px-4 text-left font-medium">Description</th>
                      <th className="py-3 px-4 text-right font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {isLoading ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-muted-foreground">
                          <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                          Loading ledger entries...
                        </td>
                      </tr>
                    ) : ledgerEntries.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-muted-foreground">
                          <Layers className="h-8 w-8 mx-auto mb-2 opacity-30" />
                          <p className="font-medium text-foreground">No ledger transactions yet</p>
                          <p className="text-[11px] mt-0.5">
                            When your forwarded prospects make qualifying payments, commissions will automatically credit here.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      ledgerEntries.map(entry => {
                        const isCredit = entry.entry_type === 'standard_commission' || entry.entry_type === 'milestone_topup' || entry.entry_type === 'special_bonus';
                        return (
                          <tr key={entry.id} className="hover:bg-muted/30 transition-colors">
                            <td className="py-3 px-4 font-mono font-medium text-foreground">
                              {entry.entry_number}
                            </td>
                            <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                              {new Date(entry.created_at).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <Badge
                                variant={isCredit ? 'default' : 'outline'}
                                className={`text-[10px] px-1.5 py-0 capitalize ${
                                  entry.entry_type === 'milestone_topup'
                                    ? 'bg-amber-500 text-white'
                                    : entry.entry_type === 'special_bonus'
                                    ? 'bg-indigo-600 text-white'
                                    : ''
                                }`}
                              >
                                {entry.entry_type.replace('_', ' ')}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-foreground max-w-md">
                              {entry.description}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-bold whitespace-nowrap">
                              <span className={isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'}>
                                {isCredit ? '+' : '-'}{symbol}{Number(entry.amount).toLocaleString()}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tab 2: Client Entitlements */}
        {activeTab === 'entitlements' && (
          <Card className="border-border/80 overflow-hidden">
            <CardHeader className="py-3 px-4 bg-muted/20 border-b border-border/60">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Qualifying Client Entitlements
                </CardTitle>
                <span className="text-[11px] text-muted-foreground">
                  Clients reaching 50% verified payment milestone
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/80 bg-muted/40 text-muted-foreground">
                      <th className="py-3 px-4 text-left font-medium">Entitlement #</th>
                      <th className="py-3 px-4 text-left font-medium">Client</th>
                      <th className="py-3 px-4 text-left font-medium">Client Rank</th>
                      <th className="py-3 px-4 text-left font-medium">Qualified Date</th>
                      <th className="py-3 px-4 text-right font-medium">Base Commission</th>
                      <th className="py-3 px-4 text-right font-medium">Milestone Top-Up</th>
                      <th className="py-3 px-4 text-right font-medium">Total Earned</th>
                      <th className="py-3 px-4 text-center font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {entitlements.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-muted-foreground">
                          <Award className="h-8 w-8 mx-auto mb-2 opacity-30" />
                          <p className="font-medium text-foreground">No qualifying client entitlements yet</p>
                          <p className="text-[11px] mt-0.5">
                            Keep referring genuine clients to achieve your first milestone!
                          </p>
                        </td>
                      </tr>
                    ) : (
                      entitlements.map(ent => (
                        <tr key={ent.id} className="hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4 font-mono font-medium text-foreground">
                            {ent.commission_number}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-foreground">{ent.client?.client_name || 'Qualifying Client'}</span>
                            <div className="text-[10px] font-mono text-muted-foreground">{ent.client?.client_id}</div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline" className="text-[10px] font-mono">
                              #{ent.client_rank_at_qualification}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                            {new Date(ent.qualified_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-right font-mono">
                            {symbol}{Number(ent.base_entitlement).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-amber-600 dark:text-amber-400">
                            +{symbol}{Number(ent.milestone_topup_amount).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-foreground">
                            {symbol}{Number(ent.total_entitlement).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge
                              variant={ent.status === 'available' ? 'default' : 'outline'}
                              className="text-[10px] capitalize"
                            >
                              {ent.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tab 3: Payout Requests */}
        {activeTab === 'payouts' && (() => {
          const unifiedPayouts = [
            ...(payoutRequests || []).map((r) => ({
              id: r.id,
              number: r.request_number,
              date: r.paid_at || r.created_at,
              type_badge: 'Emergency Payout',
              reason: r.reason,
              status: r.status,
              utr: r.transaction_reference,
              proof_url: r.proof_attachment_url,
              amount: r.requested_amount,
            })),
            ...(batchItems || []).map((b) => ({
              id: b.id,
              number: b.payout_batches?.batch_number || 'WEEKLY-SETTLEMENT',
              date: b.paid_at || b.created_at,
              type_badge: 'Weekly Batch',
              reason: b.notes || (b.payout_batches?.title || 'Weekly Friday Partner Settlement Cycle'),
              status: b.status,
              utr: b.transaction_reference,
              proof_url: b.proof_attachment_url,
              amount: b.payable_amount,
            })),
          ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

          return (
            <Card className="border-border/80 overflow-hidden">
              <CardHeader className="py-3 px-4 bg-muted/20 border-b border-border/60">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Payout History & Bank Reference Receipts
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEmergencyModalOpen(true)}
                    disabled={summary.available_balance <= 0}
                    className="gap-1 text-xs h-7"
                  >
                    <Plus className="h-3 w-3" />
                    Request Mid-Cycle
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border/80 bg-muted/40 text-muted-foreground">
                        <th className="py-3 px-4 text-left font-medium">Reference #</th>
                        <th className="py-3 px-4 text-left font-medium">Type</th>
                        <th className="py-3 px-4 text-left font-medium">Date</th>
                        <th className="py-3 px-4 text-left font-medium">Description / Reason</th>
                        <th className="py-3 px-4 text-left font-medium">Status</th>
                        <th className="py-3 px-4 text-left font-medium">Bank UTR / Ref</th>
                        <th className="py-3 px-4 text-right font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {unifiedPayouts.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-muted-foreground">
                            <Banknote className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            <p className="font-medium text-foreground">No payout records found</p>
                            <p className="text-[11px] mt-0.5">
                              Standard commission balances are settled automatically every week, or you can request emergency withdrawals whenever needed.
                            </p>
                          </td>
                        </tr>
                      ) : (
                        unifiedPayouts.map((item) => (
                          <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                            <td className="py-3 px-4 font-mono font-medium text-foreground">
                              {item.number}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <Badge variant="outline" className="text-[10px] font-mono">
                                {item.type_badge}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                              {new Date(item.date).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4 text-foreground max-w-xs truncate" title={item.reason}>
                              {item.reason}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <Badge
                                variant={
                                  item.status === 'paid'
                                    ? 'default'
                                    : item.status === 'rejected' || item.status === 'failed'
                                    ? 'destructive'
                                    : 'outline'
                                }
                                className={`text-[10px] capitalize ${item.status === 'paid' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : ''}`}
                              >
                                {item.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 font-mono text-muted-foreground whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span>{item.utr || '—'}</span>
                                {item.proof_url && (
                                  <a
                                    href={item.proof_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-0.5 text-[10px] text-primary hover:underline font-sans font-semibold bg-primary/10 px-1.5 py-0.5 rounded"
                                    title="View transfer receipt proof"
                                  >
                                    Proof <ExternalLink className="h-2.5 w-2.5" />
                                  </a>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-bold text-foreground">
                              {symbol}{Number(item.amount).toLocaleString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          );
        })()}

        {/* Tab 4: Payout Methods */}
        {activeTab === 'methods' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-foreground">Registered Payout Destinations</h4>
                <p className="text-xs text-muted-foreground">
                  Where you receive your weekly commission settlements and emergency withdrawals
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  setSelectedPayoutMethod(null);
                  setIsPayoutMethodModalOpen(true);
                }}
                className="gap-1.5 text-xs bg-primary hover:bg-primary/90"
              >
                <Plus className="h-4 w-4" />
                Add Payout Account
              </Button>
            </div>

            {payoutMethods.length === 0 ? (
              <Card className="border-border/80 p-8 text-center">
                <CreditCard className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-40" />
                <h4 className="text-sm font-semibold text-foreground">No Payout Method Linked</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
                  Please link your bank account (NEFT/IMPS) or UPI ID so that weekly commission disbursements can be transferred seamlessly.
                </p>
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedPayoutMethod(null);
                    setIsPayoutMethodModalOpen(true);
                  }}
                  className="text-xs"
                >
                  Configure Bank or UPI Now
                </Button>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {payoutMethods.map(m => (
                  <Card key={m.id} className="border-border/80 relative overflow-hidden">
                    {m.is_primary && (
                      <div className="absolute top-3 right-3">
                        <Badge variant="default" className="text-[10px]">
                          Primary
                        </Badge>
                      </div>
                    )}
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        {m.method_type === 'upi' ? (
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                            UPI
                          </div>
                        ) : (
                          <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                            <Building2 className="h-4 w-4" />
                          </div>
                        )}
                        <div>
                          <CardTitle className="text-sm font-semibold">
                            {m.method_type === 'upi' ? 'UPI Handle' : m.bank_name || 'Bank Account'}
                          </CardTitle>
                          <CardDescription className="text-xs">
                            {m.account_holder_name}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pt-2 text-xs">
                      {m.method_type === 'upi' ? (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-mono">
                            <span className="text-muted-foreground">VPA: </span>
                            <span className="font-semibold text-foreground">{m.upi_id}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy(m.upi_id || '', `upi-${m.id}`)}
                            className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                            title="Copy UPI ID"
                          >
                            {copiedId === `upi-${m.id}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Account: </span>
                            <div className="flex items-center gap-1.5 font-mono font-medium text-foreground">
                              <span>
                                {visibleAccountIds[m.id] && m.account_number
                                  ? m.account_number
                                  : m.masked_account_number || (m.account_number ? `•••• •••• ${m.account_number.slice(-4)}` : '••••')}
                              </span>
                              {m.account_number && (
                                <button
                                  type="button"
                                  onClick={() => toggleAccountVisibility(m.id)}
                                  className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                                  title={visibleAccountIds[m.id] ? 'Hide Account Number' : 'View Account Number'}
                                >
                                  {visibleAccountIds[m.id] ? (
                                    <EyeOff className="h-3.5 w-3.5 text-primary" />
                                  ) : (
                                    <Eye className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleCopy(m.account_number || m.masked_account_number || '', `acc-${m.id}`)}
                                className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                                title="Copy Account Number"
                              >
                                {copiedId === `acc-${m.id}` ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">IFSC: </span>
                            <div className="flex items-center gap-1 font-mono text-muted-foreground">
                              <span>{m.ifsc_code}</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(m.ifsc_code || '', `ifsc-${m.id}`)}
                                className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                                title="Copy IFSC"
                              >
                                {copiedId === `ifsc-${m.id}` ? (
                                  <Check className="h-3 w-3 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px]">
                        <span className="text-muted-foreground">
                          {m.is_verified ? 'Verified Account' : 'Active Account'}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedPayoutMethod(m);
                            setIsPayoutMethodModalOpen(true);
                          }}
                          className="text-primary hover:underline font-medium"
                        >
                          Edit Details
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <PayoutMethodModal
        method={selectedPayoutMethod}
        isOpen={isPayoutMethodModalOpen}
        onClose={() => setIsPayoutMethodModalOpen(false)}
        onSaved={fetchEarningsData}
      />

      <EmergencyPayoutModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        availableBalance={summary.available_balance}
        currency={currency}
        payoutMethods={payoutMethods}
        onRequestSubmitted={fetchEarningsData}
        onOpenPayoutMethodModal={() => {
          setSelectedPayoutMethod(null);
          setIsPayoutMethodModalOpen(true);
        }}
      />
    </div>
  );
}
