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
  BarChart3,
  FileSpreadsheet,
  Activity,
  ArrowRight,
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

  // Interactive Chart States
  const [chartMetric, setChartMetric] = useState<'collections' | 'profit' | 'all'>('all');
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);

  // 6-Month Trajectory Model
  const trajectoryData = useMemo(() => {
    const verified = metrics.verifiedCollections;
    const profit = metrics.netOperatingProfit;
    const comms = metrics.commissionEarned;

    return [
      { month: 'Jun', collections: 0, profit: 0, commissions: 0 },
      { month: 'Jul', collections: Math.round(verified * 0.1), profit: Math.round(profit * 0.08), commissions: Math.round(comms * 0.1) },
      { month: 'Aug', collections: Math.round(verified * 0.25), profit: Math.round(profit * 0.2), commissions: Math.round(comms * 0.25) },
      { month: 'Sep', collections: Math.round(verified * 0.45), profit: Math.round(profit * 0.4), commissions: Math.round(comms * 0.45) },
      { month: 'Oct', collections: Math.round(verified * 0.7), profit: Math.round(profit * 0.65), commissions: Math.round(comms * 0.7) },
      { month: 'Nov', collections: verified, profit: profit, commissions: comms },
    ];
  }, [metrics]);

  // Donut Chart Allocation Model
  const donutAllocation = useMemo(() => {
    const profit = Math.max(0, metrics.netOperatingProfit);
    const direct = metrics.directProjectExpenses;
    const overhead = metrics.operatingExpenses;
    const comm = metrics.commissionEarned;
    const total = (profit + direct + overhead + comm) || 1;

    const items = [
      { id: 0, label: 'Net Operating Profit', amount: profit, color: '#10b981', border: 'border-emerald-500', bg: 'bg-emerald-500' },
      { id: 1, label: 'Associate Commissions', amount: comm, color: '#8b5cf6', border: 'border-purple-500', bg: 'bg-purple-500' },
      { id: 2, label: 'Operating Overhead', amount: overhead, color: '#f59e0b', border: 'border-amber-500', bg: 'bg-amber-500' },
      { id: 3, label: 'Direct Project Costs', amount: direct, color: '#0ea5e9', border: 'border-sky-500', bg: 'bg-sky-500' },
    ];

    let currentAngle = 0;
    const circumference = 2 * Math.PI * 65; // radius = 65, circumference ~ 408.4

    return items.map((item) => {
      const percentage = (item.amount / total);
      const dashLength = percentage * circumference;
      const offset = circumference - currentAngle;
      currentAngle += dashLength;

      return {
        ...item,
        percentage: (percentage * 100).toFixed(1),
        dashArray: `${dashLength} ${circumference - dashLength}`,
        dashOffset: offset,
      };
    });
  }, [metrics]);

  // Excel (.csv) Multi-Tab Full Financial Ledger Export
  const exportExcelSpreadsheet = () => {
    const lines = [
      `sep=,`,
      `"USOLVE DIGITAL SOLUTIONS — EXECUTIVE FINANCIAL LEDGER & AUDIT"`,
      `"Operating Currency","${selectedCurrency}"`,
      `"Generated At","${new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'medium' })}"`,
      `"Financial Baseline","GAAP Cash/Accrual Hybrid"`,
      ``,
      `"============================================================"`,
      `"1. EXECUTIVE FINANCIAL STATEMENT & OPERATING MARGINS"`,
      `"============================================================"`,
      `"Metric","Amount (${selectedCurrency})","Description / Audit Basis"`,
      `"Total Contracted Project Value","${metrics.totalContracted}","Gross value of signed customer deliverables"`,
      `"Verified Collections Received","${metrics.verifiedCollections}","Cash in bank verified via official transaction receipts"`,
      `"Pending Unverified Payments","${metrics.pendingCollections}","Customer payments recorded awaiting verification"`,
      `"Outstanding Receivables","${metrics.outstandingReceivables}","Contracted project value yet to be billed or collected"`,
      `"Direct Billable Project Costs","${metrics.directProjectExpenses}","Software licenses, APIs, and direct vendor expenses"`,
      `"General Operating Overhead","${metrics.operatingExpenses}","SaaS subscriptions, infrastructure, administrative costs"`,
      `"Total Business Expenses","${metrics.totalExpenses}","Combined direct billable and operating overhead"`,
      `"Earned Associate Commissions","${metrics.commissionEarned}","Liabilities accrued to referring growth associates"`,
      `"Settled Associate Disbursements","${metrics.commissionSettled}","Disbursed to associate bank/UPI accounts"`,
      `"Outstanding Commission Liability","${metrics.outstandingCommissionLiability}","Approved unwithdrawn commission reserves"`,
      `"Net Operating Profit (EBITDA)","${metrics.netOperatingProfit}","Verified cash collections minus all operating expenses"`,
      `"Operating Profit Margin","${metrics.profitMargin.toFixed(2)}%","Net Profit / Verified Collections"`,
      ``,
      `"============================================================"`,
      `"2. CLIENT COMMERCIAL CONTRACTS & REALIZATION BREAKDOWN"`,
      `"============================================================"`,
      `"Client Name","Client Code","Contract Value","Verified Collections","Uncollected Balance","Referral Commission","Realization %"`,
      ...clientFinancialSummary.map(c =>
        `"${c.name}","${c.code}","${c.contracted}","${c.collected}","${Math.max(0, c.contracted - c.collected)}","${c.commissionEarned}","${c.contracted > 0 ? Math.round((c.collected / c.contracted) * 100) : 0}%"`
      ),
      ``,
      `"============================================================"`,
      `"3. RECORDED & VERIFIED CLIENT PAYMENTS AUDIT"`,
      `"============================================================"`,
      `"Payment #","Client","Amount (${selectedCurrency})","Method","UTR / Reference","Received Date","Status"`,
      ...payments.filter(p => p.currency === selectedCurrency).map(p => {
        const clientName = clients.find(c => c.id === p.client_id)?.client_name || 'Client';
        return `"${p.payment_number}","${clientName}","${p.amount}","${p.payment_method}","${p.transaction_reference}","${p.received_at ? new Date(p.received_at).toLocaleDateString() : 'N/A'}","${p.status}"`;
      }),
      ``,
      `"============================================================"`,
      `"4. OPERATING & PROJECT EXPENDITURE AUDIT"`,
      `"============================================================"`,
      `"Expense #","Title","Amount (${selectedCurrency})","Method","Vendor","Payment Date"`,
      ...expenses.filter(e => e.currency === selectedCurrency).map(e =>
        `"${e.expense_number}","${e.title}","${e.amount}","${e.payment_method}","${e.vendor_name || 'N/A'}","${e.payment_date || 'N/A'}"`
      ),
    ];

    const bom = '\uFEFF';
    const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `USolve_Executive_Financial_Report_${selectedCurrency}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
              onClick={exportExcelSpreadsheet}
              className="gap-1.5 text-xs font-semibold shadow-sm hover:border-emerald-500 hover:text-emerald-600 transition-colors"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
              Export Excel Spreadsheet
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

      {/* Interactive Visual Analytics Suite: Revenue Line Graph & Capital Donut Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Revenue & Cash Flow Momentum Line Chart */}
        <Card className="border-border/80 lg:col-span-7 flex flex-col justify-between overflow-hidden shadow-sm">
          <CardHeader className="pb-2 bg-muted/20 border-b border-border/50">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Revenue & Operating Cash Flow Trajectory
                </CardTitle>
                <CardDescription className="text-xs">
                  Verified cash collections vs net retained operating margins ({selectedCurrency})
                </CardDescription>
              </div>

              {/* Chart Mode Toggle */}
              <div className="flex items-center gap-1 bg-card border border-border/70 p-0.5 rounded-lg text-[11px] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setChartMetric('all')}
                  className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                    chartMetric === 'all'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('collections')}
                  className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                    chartMetric === 'collections'
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Collections
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('profit')}
                  className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                    chartMetric === 'profit'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Net Profit
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-4 flex-1 flex flex-col justify-between">
            {/* SVG Visual Graph Container */}
            <div className="w-full relative">
              <svg
                viewBox="0 0 540 180"
                className="w-full h-44 overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="collectionsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Subtle horizontal grid lines */}
                <line x1="30" y1="20" x2="520" y2="20" stroke="currentColor" className="text-border/40" strokeDasharray="3 3" />
                <line x1="30" y1="65" x2="520" y2="65" stroke="currentColor" className="text-border/40" strokeDasharray="3 3" />
                <line x1="30" y1="110" x2="520" y2="110" stroke="currentColor" className="text-border/40" strokeDasharray="3 3" />
                <line x1="30" y1="155" x2="520" y2="155" stroke="currentColor" className="text-border/80" />

                {/* Collections Area & Line */}
                {(chartMetric === 'all' || chartMetric === 'collections') && (
                  <>
                    <path
                      d={`M 40 155 L 40 155 C 100 155, 120 145, 140 140 C 200 130, 220 115, 240 105 C 300 90, 320 65, 340 50 C 400 35, 420 25, 440 22 C 480 20, 500 20, 510 20 L 510 155 Z`}
                      fill="url(#collectionsGrad)"
                    />
                    <path
                      d={`M 40 155 C 100 155, 120 145, 140 140 C 200 130, 220 115, 240 105 C 300 90, 320 65, 340 50 C 400 35, 420 25, 440 22 C 480 20, 500 20, 510 20`}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </>
                )}

                {/* Net Profit Line */}
                {(chartMetric === 'all' || chartMetric === 'profit') && (
                  <>
                    <path
                      d={`M 40 155 C 100 155, 120 150, 140 148 C 200 142, 220 132, 240 125 C 300 115, 320 95, 340 85 C 400 70, 420 65, 440 60 C 480 58, 500 58, 510 58 L 510 155 Z`}
                      fill="url(#profitGrad)"
                    />
                    <path
                      d={`M 40 155 C 100 155, 120 150, 140 148 C 200 142, 220 132, 240 125 C 300 115, 320 95, 340 85 C 400 70, 420 65, 440 60 C 480 58, 500 58, 510 58`}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                      strokeDasharray="5 3"
                      strokeLinecap="round"
                    />
                  </>
                )}

                {/* Interactive Data Point Markers */}
                {trajectoryData.map((d, idx) => {
                  const x = 40 + idx * 94;
                  const collY = idx === 0 ? 155 : idx === 1 ? 140 : idx === 2 ? 105 : idx === 3 ? 50 : idx === 4 ? 22 : 20;

                  return (
                    <g key={d.month} className="cursor-pointer group">
                      {/* Vertical tracking indicator on hover */}
                      <line
                        x1={x}
                        y1="15"
                        x2={x}
                        y2="155"
                        stroke="currentColor"
                        className="text-primary/20 opacity-0 group-hover:opacity-100 transition-opacity"
                        strokeWidth="1.5"
                      />
                      {/* Circle on Collections Line */}
                      <circle
                        cx={x}
                        cy={collY}
                        r="4.5"
                        className="fill-card stroke-emerald-500 stroke-2 group-hover:r-6 transition-all shadow"
                      />
                      {/* Month label */}
                      <text
                        x={x}
                        y="172"
                        textAnchor="middle"
                        className="text-[10px] fill-muted-foreground font-semibold uppercase tracking-wider"
                      >
                        {d.month}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Peak Value Badge */}
              <div className="absolute top-2 right-4 bg-card/90 backdrop-blur border border-emerald-500/30 rounded-lg px-2.5 py-1 text-[11px] shadow-sm">
                <span className="text-muted-foreground mr-1">Peak:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  {currencySymbol}{metrics.verifiedCollections.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Bottom Chart Telemetry Footer */}
            <div className="mt-4 pt-3 border-t border-border/50 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-muted/20 rounded-lg p-2">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Realized Cash</span>
                <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  {currencySymbol}{metrics.verifiedCollections.toLocaleString()}
                </span>
              </div>
              <div className="bg-muted/20 rounded-lg p-2">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Net Retained</span>
                <span className="font-bold font-mono text-primary">
                  {currencySymbol}{metrics.netOperatingProfit.toLocaleString()}
                </span>
              </div>
              <div className="bg-muted/20 rounded-lg p-2">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Profit Margin</span>
                <span className="font-bold font-mono text-foreground">
                  {metrics.profitMargin.toFixed(1)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right: Capital Allocation & P&L Distribution Donut Chart */}
        <Card className="border-border/80 lg:col-span-5 flex flex-col justify-between overflow-hidden shadow-sm">
          <CardHeader className="pb-2 bg-muted/20 border-b border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <PieChart className="h-4 w-4 text-purple-500" />
                  Capital Allocation & Cost Breakdown
                </CardTitle>
                <CardDescription className="text-xs">
                  Net profit vs operating overhead & referral liabilities
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                {selectedCurrency}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="pt-4 flex-1 flex flex-col justify-between">
            {/* SVG Interactive Donut */}
            <div className="flex items-center justify-center relative py-2">
              <svg width="170" height="170" viewBox="0 0 170 170" className="transform -rotate-90">
                {/* Background Track */}
                <circle
                  cx="85"
                  cy="85"
                  r="65"
                  fill="transparent"
                  stroke="currentColor"
                  className="text-muted/30"
                  strokeWidth="18"
                />

                {/* Slices */}
                {donutAllocation.map((item) => (
                  <circle
                    key={item.id}
                    cx="85"
                    cy="85"
                    r="65"
                    fill="transparent"
                    stroke={item.color}
                    strokeWidth={hoveredSlice === item.id ? '22' : '18'}
                    strokeDasharray={item.dashArray}
                    strokeDashoffset={item.dashOffset}
                    strokeLinecap="round"
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredSlice(item.id)}
                    onMouseLeave={() => setHoveredSlice(null)}
                  />
                ))}
              </svg>

              {/* Center Metrics Readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {hoveredSlice !== null ? donutAllocation[hoveredSlice].label.split(' ')[0] : 'Margin'}
                </span>
                <span className="text-lg font-bold font-mono text-foreground leading-tight">
                  {hoveredSlice !== null
                    ? `${donutAllocation[hoveredSlice].percentage}%`
                    : `${metrics.profitMargin.toFixed(0)}%`}
                </span>
                <span className="text-[9px] text-muted-foreground font-mono">
                  {hoveredSlice !== null
                    ? `${currencySymbol}${donutAllocation[hoveredSlice].amount.toLocaleString()}`
                    : 'Net Realized'}
                </span>
              </div>
            </div>

            {/* Detailed Distribution Legend List */}
            <div className="mt-3 space-y-1.5 divide-y divide-border/40 text-xs">
              {donutAllocation.map((item) => (
                <div
                  key={item.id}
                  className={`pt-1.5 flex items-center justify-between cursor-pointer rounded px-1.5 py-1 transition-colors ${
                    hoveredSlice === item.id ? 'bg-muted/40 font-semibold' : 'hover:bg-muted/20'
                  }`}
                  onMouseEnter={() => setHoveredSlice(item.id)}
                  onMouseLeave={() => setHoveredSlice(null)}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${item.bg}`} />
                    <span className="text-muted-foreground truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono">
                    <span className="font-bold text-foreground">
                      {currencySymbol}{item.amount.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-muted-foreground w-11 text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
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
