'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Banknote,
  CreditCard,
  Percent,
  Receipt,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  Building2,
  DollarSign,
  Download,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  Layers,
  Sparkles,
  PieChart,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type {
  ClientPayment,
  ClientCommercial,
  CommissionLedgerEntry,
  BusinessExpense,
  PayoutRequest,
  PayoutBatch,
  Client,
} from '@/types/database';

export default function FinanceOverviewPage() {
  const supabase = getSupabaseBrowserClient();

  const [isLoading, setIsLoading] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState<'INR' | 'USD'>('INR');

  // Raw Financial Records
  const [payments, setPayments] = useState<ClientPayment[]>([]);
  const [commercials, setCommercials] = useState<ClientCommercial[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<CommissionLedgerEntry[]>([]);
  const [expenses, setExpenses] = useState<BusinessExpense[]>([]);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  const fetchFinancialData = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);
    try {
      const [payRes, comRes, ledRes, expRes, reqRes, cliRes] = await Promise.all([
        supabase.from('client_payments').select('*'),
        supabase.from('client_commercials').select('*'),
        supabase.from('commission_ledger_entries').select('*'),
        supabase.from('business_expenses').select('*'),
        supabase.from('payout_requests').select('*'),
        supabase.from('clients').select('*'),
      ]);

      setPayments(payRes.data || []);
      setCommercials(comRes.data || []);
      setLedgerEntries(ledRes.data || []);
      setExpenses(expRes.data || []);
      setPayoutRequests(reqRes.data || []);
      setClients(cliRes.data || []);
    } catch (err) {
      console.error('Error fetching financial overview data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchFinancialData();
  }, [fetchFinancialData]);

  // Calculations for current selected currency (INR or USD)
  const metrics = useMemo(() => {
    const cur = selectedCurrency;

    // 1. Contracted Total
    let totalContracted = 0;
    for (const c of commercials) {
      if (c.currency === cur) {
        totalContracted += Number(c.agreed_project_amount) || 0;
      }
    }

    // 2. Verified Collections & Refunds
    let verifiedCollections = 0;
    let pendingCollections = 0;
    let totalRefunds = 0;
    for (const p of payments) {
      if (p.currency === cur) {
        const amt = Number(p.amount) || 0;
        if (p.status === 'verified') {
          verifiedCollections += amt;
        } else if (p.status === 'recorded') {
          pendingCollections += amt;
        } else if (p.status === 'reversed') {
          totalRefunds += amt;
        }
      }
    }

    // 3. Outstanding Receivables
    const outstandingReceivables = Math.max(0, totalContracted - verifiedCollections);

    // 4. Commission Liabilities & Settlements
    let commissionEarned = 0;
    let commissionSettled = 0;
    for (const entry of ledgerEntries) {
      if (entry.currency === cur) {
        const amt = Number(entry.amount) || 0;
        if (entry.entry_type === 'standard_commission' || entry.entry_type === 'milestone_topup' || entry.entry_type === 'special_bonus') {
          commissionEarned += amt;
        } else if (entry.entry_type === 'settlement_payout') {
          commissionSettled += Math.abs(amt);
        }
      }
    }

    // Pending payout requests
    let pendingPayouts = 0;
    for (const req of payoutRequests) {
      if (req.currency === cur && (req.status === 'pending' || req.status === 'approved')) {
        pendingPayouts += Number(req.requested_amount) || 0;
      }
    }

    const outstandingCommissionLiability = Math.max(0, commissionEarned - commissionSettled);

    // 5. Business Expenses
    let directProjectExpenses = 0;
    let operatingExpenses = 0;
    for (const exp of expenses) {
      if (exp.currency === cur) {
        const amt = Number(exp.amount) || 0;
        if (exp.is_direct_project_cost) {
          directProjectExpenses += amt;
        } else {
          operatingExpenses += amt;
        }
      }
    }
    const totalExpenses = directProjectExpenses + operatingExpenses;

    // 6. Estimated Net Operating Profit
    // Net Operating Profit = Verified Collections - Direct Project Costs - Operating Overhead - Earned Commission Expense
    // (Note: Payout settlements do not double deduct because commission liability was already counted as an expense when earned)
    const netOperatingProfit = verifiedCollections - directProjectExpenses - operatingExpenses - commissionEarned;
    const profitMargin = verifiedCollections > 0 ? (netOperatingProfit / verifiedCollections) * 100 : 0;

    return {
      totalContracted,
      verifiedCollections,
      pendingCollections,
      totalRefunds,
      outstandingReceivables,
      commissionEarned,
      commissionSettled,
      pendingPayouts,
      outstandingCommissionLiability,
      directProjectExpenses,
      operatingExpenses,
      totalExpenses,
      netOperatingProfit,
      profitMargin,
    };
  }, [commercials, payments, ledgerEntries, expenses, payoutRequests, selectedCurrency]);

  // Client accounts summary
  const clientFinancialSummary = useMemo(() => {
    const clientsMap = new Map<string, {
      name: string;
      code: string;
      contracted: number;
      collected: number;
      pending: number;
      commissionEarned: number;
    }>();

    for (const cli of clients) {
      clientsMap.set(cli.id, {
        name: cli.client_name,
        code: cli.client_id,
        contracted: 0,
        collected: 0,
        pending: 0,
        commissionEarned: 0,
      });
    }

    for (const com of commercials) {
      if (com.currency === selectedCurrency && clientsMap.has(com.client_id)) {
        const item = clientsMap.get(com.client_id)!;
        item.contracted += Number(com.agreed_project_amount) || 0;
      }
    }

    for (const pay of payments) {
      if (pay.currency === selectedCurrency && clientsMap.has(pay.client_id)) {
        const item = clientsMap.get(pay.client_id)!;
        if (pay.status === 'verified') {
          item.collected += Number(pay.amount) || 0;
        } else if (pay.status === 'recorded') {
          item.pending += Number(pay.amount) || 0;
        }
      }
    }

    for (const entry of ledgerEntries) {
      if (entry.currency === selectedCurrency && entry.client_id && clientsMap.has(entry.client_id)) {
        const item = clientsMap.get(entry.client_id)!;
        if (entry.entry_type === 'standard_commission' || entry.entry_type === 'milestone_topup') {
          item.commissionEarned += Number(entry.amount) || 0;
        }
      }
    }

    return Array.from(clientsMap.values()).filter(c => c.contracted > 0 || c.collected > 0);
  }, [clients, commercials, payments, ledgerEntries, selectedCurrency]);

  const currencySymbol = selectedCurrency === 'INR' ? '₹' : '$';

  const exportFinancialReport = () => {
    const lines = [
      `USolve Growth Platform — Financial Executive Statement`,
      `Currency,${selectedCurrency}`,
      `Generated At,${new Date().toISOString()}`,
      ``,
      `METRIC,AMOUNT (${selectedCurrency})`,
      `Total Contracted Project Value,${metrics.totalContracted}`,
      `Verified Collections Received,${metrics.verifiedCollections}`,
      `Unverified Pending Payments,${metrics.pendingCollections}`,
      `Outstanding Client Receivables,${metrics.outstandingReceivables}`,
      `Direct Project Costs,${metrics.directProjectExpenses}`,
      `General Operating Overhead,${metrics.operatingExpenses}`,
      `Total Business Expenses,${metrics.totalExpenses}`,
      `Earned Associate Commission Expense,${metrics.commissionEarned}`,
      `Settled Associate Payouts,${metrics.commissionSettled}`,
      `Outstanding Commission Liability,${metrics.outstandingCommissionLiability}`,
      `Estimated Net Operating Profit,${metrics.netOperatingProfit}`,
      `Operating Profit Margin (%),${metrics.profitMargin.toFixed(2)}%`,
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + lines.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `usolve-financial-report-${selectedCurrency}-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Operating System & Profit Analytics"
        description="Executive revenue verification, operating cash flows, associate commission liabilities, and net operating profit analytics."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Finance' },
        ]}
        actions={
          <div className="flex items-center gap-3">
            {/* Currency selector toggle */}
            <div className="flex items-center rounded-lg border border-border p-0.5 bg-muted/40">
              <button
                onClick={() => setSelectedCurrency('INR')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  selectedCurrency === 'INR'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                INR (₹) India
              </button>
              <button
                onClick={() => setSelectedCurrency('USD')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  selectedCurrency === 'USD'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                USD ($) International
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={exportFinancialReport}
              className="gap-1.5 text-xs"
            >
              <Download className="h-4 w-4" />
              Export Statement
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchFinancialData}
              className="h-9 px-2.5 text-xs"
              title="Refresh financial data"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        }
      />

      {/* Quick Navigation Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/finance/payments" className="block group">
          <Card className="border-border/80 hover:border-primary/50 transition-all hover:shadow-md cursor-pointer">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-primary" />
                  Client Payments
                </span>
                <p className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                  Manual Verification
                </p>
                <p className="text-[11px] text-muted-foreground">Record & verify UPI/bank payments</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/commissions" className="block group">
          <Card className="border-border/80 hover:border-primary/50 transition-all hover:shadow-md cursor-pointer">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                  <Percent className="h-3.5 w-3.5 text-indigo-500" />
                  Commission Engine
                </span>
                <p className="text-base font-bold text-foreground group-hover:text-indigo-500 transition-colors">
                  Policies & Ledger
                </p>
                <p className="text-[11px] text-muted-foreground">5-client milestone & bonuses</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/finance/payouts" className="block group">
          <Card className="border-border/80 hover:border-primary/50 transition-all hover:shadow-md cursor-pointer">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                  <Banknote className="h-3.5 w-3.5 text-emerald-500" />
                  Payout Settlements
                </span>
                <p className="text-base font-bold text-foreground group-hover:text-emerald-500 transition-colors">
                  Weekly Batches & UTR
                </p>
                <p className="text-[11px] text-muted-foreground">Emergency requests & proofs</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/expenses" className="block group">
          <Card className="border-border/80 hover:border-primary/50 transition-all hover:shadow-md cursor-pointer">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                  <Receipt className="h-3.5 w-3.5 text-amber-500" />
                  Business Expenses
                </span>
                <p className="text-base font-bold text-foreground group-hover:text-amber-500 transition-colors">
                  Overhead & Project Costs
                </p>
                <p className="text-[11px] text-muted-foreground">SaaS tools, cloud & vendors</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-amber-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Verified Collections */}
        <Card className="border-border/80 bg-gradient-to-br from-emerald-500/5 to-transparent">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Verified Collections
              </span>
              <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-2xl font-bold font-mono text-foreground mt-2">
              {currencySymbol}{metrics.verifiedCollections.toLocaleString()}
            </h3>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2 pt-2 border-t border-border/40">
              <span>Contracted: {currencySymbol}{metrics.totalContracted.toLocaleString()}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                {metrics.totalContracted > 0
                  ? `${Math.round((metrics.verifiedCollections / metrics.totalContracted) * 100)}% collected`
                  : '—'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Outstanding Receivables */}
        <Card className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Outstanding Receivables
              </span>
              <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-2xl font-bold font-mono text-foreground mt-2">
              {currencySymbol}{metrics.outstandingReceivables.toLocaleString()}
            </h3>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2 pt-2 border-t border-border/40">
              <span>Pending Review: {currencySymbol}{metrics.pendingCollections.toLocaleString()}</span>
              <span className="text-amber-600 dark:text-amber-400 font-medium">Unpaid balance</span>
            </div>
          </CardContent>
        </Card>

        {/* Commission Liability */}
        <Card className="border-border/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Commission Liability
              </span>
              <div className="h-8 w-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                <Percent className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-2xl font-bold font-mono text-foreground mt-2">
              {currencySymbol}{metrics.outstandingCommissionLiability.toLocaleString()}
            </h3>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2 pt-2 border-t border-border/40">
              <span>Earned: {currencySymbol}{metrics.commissionEarned.toLocaleString()}</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                Settled: {currencySymbol}{metrics.commissionSettled.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Net Operating Profit */}
        <Card className={`border-border/80 ${metrics.netOperatingProfit >= 0 ? 'bg-gradient-to-br from-primary/5 to-transparent' : 'bg-destructive/5'}`}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Est. Net Operating Profit
              </span>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                metrics.netOperatingProfit >= 0 ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'
              }`}>
                {metrics.netOperatingProfit >= 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
              </div>
            </div>
            <h3 className={`text-2xl font-bold font-mono mt-2 ${
              metrics.netOperatingProfit >= 0 ? 'text-foreground' : 'text-destructive'
            }`}>
              {currencySymbol}{metrics.netOperatingProfit.toLocaleString()}
            </h3>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2 pt-2 border-t border-border/40">
              <span>Margin: {metrics.profitMargin.toFixed(1)}%</span>
              <span className="font-medium text-foreground">
                Expenses: {currencySymbol}{metrics.totalExpenses.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial Statement Walkthrough (Formula Transparency) */}
      <Card className="border-border/80 overflow-hidden">
        <CardHeader className="bg-muted/30 pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">Net Operating Profit Calculation Statement</CardTitle>
              <CardDescription className="text-xs">
                Auditable operating statement based on verified cash receipts and legitimate business accruals ({selectedCurrency})
              </CardDescription>
            </div>
            <Badge variant="outline" className="font-mono text-xs">
              GAAP Cash/Accrual Hybrid
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border/60 text-xs">
            {/* 1. Collections */}
            <div className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs">
                  +
                </div>
                <div>
                  <p className="font-semibold text-foreground">Verified Client Collections Received</p>
                  <p className="text-[11px] text-muted-foreground">
                    Only customer payments manually verified with bank reference numbers count toward cash receipts.
                  </p>
                </div>
              </div>
              <span className="font-mono font-bold text-foreground text-sm">
                +{currencySymbol}{metrics.verifiedCollections.toLocaleString()}
              </span>
            </div>

            {/* 2. Direct Project Expenses */}
            <div className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-xs">
                  -
                </div>
                <div>
                  <p className="font-semibold text-foreground">Direct Billable Project Expenses</p>
                  <p className="text-[11px] text-muted-foreground">
                    Third-party licenses, domains, APIs, templates, and contractor costs billed directly to client deliverables.
                  </p>
                </div>
              </div>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400 text-sm">
                -{currencySymbol}{metrics.directProjectExpenses.toLocaleString()}
              </span>
            </div>

            {/* 3. General Operating Overhead */}
            <div className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-xs">
                  -
                </div>
                <div>
                  <p className="font-semibold text-foreground">General Operating Overhead</p>
                  <p className="text-[11px] text-muted-foreground">
                    Server hosting, internal software SaaS tools, marketing/advertising spend, and office operations.
                  </p>
                </div>
              </div>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400 text-sm">
                -{currencySymbol}{metrics.operatingExpenses.toLocaleString()}
              </span>
            </div>

            {/* 4. Associate Commission Expense */}
            <div className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-xs">
                  -
                </div>
                <div>
                  <p className="font-semibold text-foreground">Earned Associate Commission Expense</p>
                  <p className="text-[11px] text-muted-foreground">
                    Standard ₹1,500/client commissions + 5-client milestone retroactive top-ups + discretionary special performance bonuses.
                  </p>
                </div>
              </div>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                -{currencySymbol}{metrics.commissionEarned.toLocaleString()}
              </span>
            </div>

            {/* Net Operating Profit Row */}
            <div className="p-4 flex items-center justify-between bg-muted/40">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded bg-primary/20 text-primary flex items-center justify-center font-bold text-xs">
                  =
                </div>
                <div>
                  <p className="font-bold text-foreground text-sm">Estimated Net Operating Profit</p>
                  <p className="text-[11px] text-muted-foreground">
                    Actual economic earnings retained by USolve after all direct, overhead, and referral commission expenses.
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className={`font-mono font-bold text-base ${
                  metrics.netOperatingProfit >= 0 ? 'text-primary' : 'text-destructive'
                }`}>
                  {currencySymbol}{metrics.netOperatingProfit.toLocaleString()}
                </span>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Operating Margin: {metrics.profitMargin.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Client Accounts & Revenue Breakdown */}
      <Card className="border-border/80">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">Client Commercial & Collections Summary</CardTitle>
              <CardDescription className="text-xs">
                Per-client contract realization and commission distribution in {selectedCurrency}
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs">
              {clientFinancialSummary.length} Active Accounts
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/80 bg-muted/40 text-muted-foreground">
                  <th className="py-3 px-4 text-left font-medium">Client Name</th>
                  <th className="py-3 px-4 text-left font-medium">Client Code</th>
                  <th className="py-3 px-4 text-right font-medium">Contract Value</th>
                  <th className="py-3 px-4 text-right font-medium">Verified Collections</th>
                  <th className="py-3 px-4 text-right font-medium">Uncollected</th>
                  <th className="py-3 px-4 text-right font-medium">Referral Commission</th>
                  <th className="py-3 px-4 text-right font-medium">Realization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground">
                      <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                      Loading client accounts...
                    </td>
                  </tr>
                ) : clientFinancialSummary.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground">
                      No client commercial accounts found in {selectedCurrency}.
                    </td>
                  </tr>
                ) : (
                  clientFinancialSummary.map(cli => {
                    const uncollected = Math.max(0, cli.contracted - cli.collected);
                    const realizationPct = cli.contracted > 0 ? Math.round((cli.collected / cli.contracted) * 100) : 0;

                    return (
                      <tr key={cli.code} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4 font-semibold text-foreground">
                          {cli.name}
                        </td>
                        <td className="py-3 px-4 font-mono text-muted-foreground">
                          {cli.code}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-medium text-foreground">
                          {currencySymbol}{cli.contracted.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {currencySymbol}{cli.collected.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-muted-foreground">
                          {currencySymbol}{uncollected.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-indigo-600 dark:text-indigo-400">
                          {currencySymbol}{cli.commissionEarned.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Badge
                            variant={realizationPct >= 50 ? 'default' : 'outline'}
                            className="text-[10px] px-1.5 py-0 font-mono"
                          >
                            {realizationPct}%
                          </Badge>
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
    </div>
  );
}
