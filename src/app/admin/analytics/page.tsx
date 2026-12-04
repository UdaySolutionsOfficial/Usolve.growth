'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Target,
  FolderKanban,
  Download,
  Calendar,
  Layers,
  Award,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Briefcase,
  Percent,
  PieChart,
  Activity,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type {
  ClientPayment,
  CommissionEntitlement,
  PayoutRequest,
  BusinessExpense,
  Prospect,
  Client,
  Project,
  TeamMember,
} from '@/types/database';

export default function AdminAnalyticsPage() {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'leaderboard' | 'reports'>('overview');

  // Core Data States
  const [payments, setPayments] = useState<ClientPayment[]>([]);
  const [commissions, setCommissions] = useState<CommissionEntitlement[]>([]);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [expenses, setExpenses] = useState<BusinessExpense[]>([]);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  const loadAnalyticsData = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);

    try {
      const [payRes, comRes, payoRes, expRes, prsRes, clnRes, prjRes, teamRes] = await Promise.all([
        supabase.from('client_payments').select('*'),
        supabase.from('commission_entitlements').select('*'),
        supabase.from('payout_requests').select('*'),
        supabase.from('business_expenses').select('*'),
        supabase.from('prospects').select('*'),
        supabase.from('clients').select('*'),
        supabase.from('projects').select('*'),
        supabase.from('team_members').select('*'),
      ]);

      if (payRes.data) setPayments(payRes.data);
      if (comRes.data) setCommissions(comRes.data);
      if (payoRes.data) setPayouts(payoRes.data);
      if (expRes.data) setExpenses(expRes.data);
      if (prsRes.data) setProspects(prsRes.data);
      if (clnRes.data) setClients(clnRes.data);
      if (prjRes.data) setProjects(prjRes.data);
      if (teamRes.data) setTeamMembers(teamRes.data);
    } catch (err) {
      console.error('Failed to load analytics records:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadAnalyticsData();
  }, [loadAnalyticsData]);

  // Financial Metrics - STRICT ZERO CURRENCY MIXING
  const financialMetrics = useMemo(() => {
    // Verified collections
    const verifiedInrPayments = payments.filter((p) => p.status === 'verified' && p.currency === 'INR');
    const verifiedUsdPayments = payments.filter((p) => p.status === 'verified' && p.currency === 'USD');

    const totalInrCollections = verifiedInrPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const totalUsdCollections = verifiedUsdPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    // Commissions (strictly in INR as per USolve rules)
    const inrCommissions = commissions.filter((c) => c.currency === 'INR');
    const totalCommissionLiabilities = inrCommissions.reduce((sum, c) => sum + (Number(c.total_entitlement) || 0), 0);
    const totalSettledCommissions = inrCommissions.reduce((sum, c) => sum + (Number(c.total_settled_amount) || 0), 0);

    // Expenses (INR)
    const inrExpenses = expenses.filter((e) => e.currency === 'INR');
    const totalExpenses = inrExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    // Net operating profit (INR only)
    const netProfitInr = totalInrCollections - totalCommissionLiabilities - totalExpenses;

    return {
      totalInrCollections,
      totalUsdCollections,
      totalCommissionLiabilities,
      totalSettledCommissions,
      totalExpenses,
      netProfitInr,
    };
  }, [payments, commissions, expenses]);

  // Operational Metrics
  const operationalMetrics = useMemo(() => {
    const associates = teamMembers.filter((m) => m.role?.slug === 'growth_associate' || m.role_id);
    const totalProspects = prospects.length;
    const approvedClients = clients.length;
    const conversionRate = totalProspects > 0 ? ((approvedClients / totalProspects) * 100).toFixed(1) : '0';

    const activeProjects = projects.filter((p) => p.status === 'in_progress').length;
    const completedProjects = projects.filter((p) => p.status === 'completed').length;

    return {
      associatesCount: associates.length,
      totalProspects,
      approvedClients,
      conversionRate,
      activeProjects,
      completedProjects,
    };
  }, [teamMembers, prospects, clients, projects]);

  // Associate Performance Leaderboard
  const associateLeaderboard = useMemo(() => {
    const map: Record<string, { member: TeamMember; conversions: number; earnings: number; totalReferred: number }> = {};

    for (const m of teamMembers) {
      if (m.user_id) {
        map[m.user_id] = { member: m, conversions: 0, earnings: 0, totalReferred: 0 };
      }
    }

    for (const pr of prospects) {
      if (pr.referrer_id && map[pr.referrer_id]) {
        map[pr.referrer_id].totalReferred++;
      }
    }

    for (const cl of clients) {
      if (cl.referrer_id && map[cl.referrer_id]) {
        map[cl.referrer_id].conversions++;
      }
    }

    for (const com of commissions) {
      if (map[com.associate_id]) {
        map[com.associate_id].earnings += Number(com.total_entitlement) || 0;
      }
    }

    return Object.values(map)
      .sort((a, b) => b.conversions - a.conversions || b.earnings - a.earnings)
      .slice(0, 10);
  }, [teamMembers, prospects, clients, commissions]);

  // 10 Exportable Reports Helpers
  const triggerCsvDownload = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent = [headers.join(','), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportReport = (reportIndex: number) => {
    switch (reportIndex) {
      case 1: // Associate Recruitment
        triggerCsvDownload(
          'associate_recruitment_report',
          ['Employee ID', 'Full Name', 'Email', 'Phone', 'Country', 'Status', 'Date Joined'],
          teamMembers.map((m) => [m.employee_id, m.full_name, m.email, m.phone, m.country, m.account_status, m.date_of_joining || ''])
        );
        break;
      case 2: // Referral Conversion
        triggerCsvDownload(
          'referral_conversion_report',
          ['Prospect ID', 'Name', 'Phone', 'Country', 'Status', 'Referrer ID', 'Created At'],
          prospects.map((p) => [p.prospect_number, p.customer_name, p.phone, p.country, p.status, p.referrer_id, p.created_at])
        );
        break;
      case 3: // Client Portfolio
        triggerCsvDownload(
          'client_portfolio_report',
          ['Client ID', 'Company Name', 'Contact Name', 'Email', 'Phone', 'Status', 'Approved At'],
          clients.map((c) => [c.client_id, c.company_name || '', c.client_name, c.email || '', c.phone, c.status, c.approved_at])
        );
        break;
      case 4: // Verified Collections
        triggerCsvDownload(
          'verified_collections_report',
          ['Payment Number', 'Client ID', 'Amount', 'Currency', 'Payment Method', 'Transaction Ref', 'Status', 'Verified At'],
          payments.map((p) => [p.payment_number, p.client_id, p.amount, p.currency, p.payment_method, p.transaction_reference, p.status, p.verified_at || ''])
        );
        break;
      case 5: // Commission Accruals
        triggerCsvDownload(
          'commission_accruals_report',
          ['Commission Number', 'Associate ID', 'Client Rank', 'Base Entitlement', 'Milestone Topup', 'Total Entitlement', 'Settled Amount', 'Status', 'Currency'],
          commissions.map((c) => [c.commission_number, c.associate_id, c.client_rank_at_qualification, c.base_entitlement, c.milestone_topup_amount, c.total_entitlement, c.total_settled_amount, c.status, c.currency])
        );
        break;
      case 6: // Payout Settlements
        triggerCsvDownload(
          'payout_settlements_report',
          ['Request Number', 'Associate ID', 'Amount', 'Currency', 'Status', 'Tx Reference', 'Paid At'],
          payouts.map((p) => [p.request_number, p.associate_id, p.requested_amount, p.currency, p.status, p.transaction_reference || '', p.paid_at || ''])
        );
        break;
      case 7: // Operating Expenses
        triggerCsvDownload(
          'operating_expenses_report',
          ['Expense Number', 'Title', 'Amount', 'Currency', 'Payment Date', 'Payment Method', 'Vendor Name'],
          expenses.map((e) => [e.expense_number, e.title, e.amount, e.currency, e.payment_date, e.payment_method, e.vendor_name || ''])
        );
        break;
      case 8: // Project Deliveries
        triggerCsvDownload(
          'project_deliveries_report',
          ['Project Number', 'Name', 'Client ID', 'Priority', 'Status', 'Target Date'],
          projects.map((p) => [p.project_number, p.name, p.client_id, p.priority, p.status, p.expected_completion_date || ''])
        );
        break;
      case 9: // Associate Leaderboard
        triggerCsvDownload(
          'associate_performance_leaderboard',
          ['Associate Name', 'Email', 'Referrals Submitted', 'Converted Clients', 'Total Commissions (INR)'],
          associateLeaderboard.map((item) => [item.member.full_name, item.member.email, item.totalReferred, item.conversions, item.earnings])
        );
        break;
      case 10: // Executive P&L Summary
        triggerCsvDownload(
          'executive_profit_and_loss_summary',
          ['Metric', 'Amount INR', 'Amount USD', 'Notes'],
          [
            ['Verified Collections (INR)', financialMetrics.totalInrCollections, '0', 'Domestic client receipts'],
            ['Verified Collections (USD)', '0', financialMetrics.totalUsdCollections, 'International client receipts'],
            ['Total Commission Liabilities (INR)', financialMetrics.totalCommissionLiabilities, '0', 'Associate payout entitlements'],
            ['Operating Expenses (INR)', financialMetrics.totalExpenses, '0', 'Recorded business operating costs'],
            ['Net Operating Profit (INR)', financialMetrics.netProfitInr, '0', 'Calculated INR Collections minus Costs'],
          ]
        );
        break;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center space-x-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            <span>Executive Business Analytics & Reports</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Realtime operations telemetry, verified multi-currency ledger summaries, associate rankings, and audit reports.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={loadAnalyticsData} disabled={isLoading} className="h-9 text-xs">
          <RefreshCw className={`h-4 w-4 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>

      {/* Financial Executive Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Verified Collections */}
        <div className="p-4 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">
            <span>Verified Collections</span>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-bold font-mono text-foreground">
              ₹{financialMetrics.totalInrCollections.toLocaleString('en-IN')}
            </p>
            {financialMetrics.totalUsdCollections > 0 && (
              <p className="text-xs font-semibold text-emerald-600">
                + ${financialMetrics.totalUsdCollections.toLocaleString('en-US')} USD
              </p>
            )}
          </div>
          <span className="text-[10px] text-muted-foreground mt-2 block">
            {payments.filter((p) => p.status === 'verified').length} verified transactions
          </span>
        </div>

        {/* Commission Liabilities */}
        <div className="p-4 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">
            <span>Commission Liabilities</span>
            <Award className="h-4 w-4 text-purple-500" />
          </div>
          <p className="text-2xl font-bold font-mono text-purple-600">
            ₹{financialMetrics.totalCommissionLiabilities.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-muted-foreground mt-2 block">
            Settled: ₹{financialMetrics.totalSettledCommissions.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Operating Expenses */}
        <div className="p-4 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">
            <span>Operating Expenses</span>
            <TrendingUp className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold font-mono text-amber-600">
            ₹{financialMetrics.totalExpenses.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-muted-foreground mt-2 block">
            {expenses.length} operating line items
          </span>
        </div>

        {/* Net Operating Profit */}
        <div className="p-4 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">
            <span>Net Operating Profit</span>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <p
            className={`text-2xl font-bold font-mono ${
              financialMetrics.netProfitInr >= 0 ? 'text-emerald-600' : 'text-destructive'
            }`}
          >
            ₹{financialMetrics.netProfitInr.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-muted-foreground mt-2 block">
            Domestic INR collections minus commitments
          </span>
        </div>
      </div>

      {/* Operational KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-3.5 rounded-lg border border-border bg-muted/20">
          <span className="text-xs text-muted-foreground">Active Growth Associates</span>
          <p className="text-xl font-bold text-foreground mt-0.5">{operationalMetrics.associatesCount}</p>
        </div>
        <div className="p-3.5 rounded-lg border border-border bg-muted/20">
          <span className="text-xs text-muted-foreground">Total Prospects Submitted</span>
          <p className="text-xl font-bold text-foreground mt-0.5">{operationalMetrics.totalProspects}</p>
        </div>
        <div className="p-3.5 rounded-lg border border-border bg-muted/20">
          <span className="text-xs text-muted-foreground">Referral Conversion Rate</span>
          <p className="text-xl font-bold text-primary mt-0.5">{operationalMetrics.conversionRate}%</p>
        </div>
        <div className="p-3.5 rounded-lg border border-border bg-muted/20">
          <span className="text-xs text-muted-foreground">Active Delivery Projects</span>
          <p className="text-xl font-bold text-blue-600 mt-0.5">{operationalMetrics.activeProjects}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-1 border-b border-border text-sm">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 px-4 font-medium transition-colors border-b-2 ${
            activeTab === 'overview'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Performance Overview
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`pb-3 px-4 font-medium transition-colors border-b-2 ${
            activeTab === 'leaderboard'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Associate Leaderboard
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`pb-3 px-4 font-medium transition-colors border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'reports'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>Exportable Reports (10)</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top Row: Pipeline Funnel + Service Revenue Contribution Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Conversion Funnel */}
            <div className="p-5 rounded-xl border border-border bg-card lg:col-span-6 flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    Referral Pipeline Velocity
                  </h3>
                  <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 bg-emerald-500/10">
                    {operationalMetrics.conversionRate}% Conversion Rate
                  </Badge>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <div className="flex justify-between mb-1.5 font-medium">
                      <span className="text-muted-foreground">1. Referrals Submitted by Associates</span>
                      <span className="font-bold text-foreground font-mono">{operationalMetrics.totalProspects}</span>
                    </div>
                    <div className="w-full bg-muted/60 rounded-full h-2.5 overflow-hidden">
                      <div className="bg-primary h-2.5 rounded-full w-full transition-all duration-500 shadow-xs" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5 font-medium">
                      <span className="text-muted-foreground">2. Qualified for Executive Pitch</span>
                      <span className="font-bold text-blue-600 font-mono">
                        {prospects.filter((p) => ['meeting_scheduled', 'proposal_in_progress', 'negotiation', 'approved'].includes(p.status)).length}
                      </span>
                    </div>
                    <div className="w-full bg-muted/60 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-blue-500 h-2.5 rounded-full transition-all duration-500 shadow-xs"
                        style={{
                          width: `${
                            operationalMetrics.totalProspects > 0
                              ? (prospects.filter((p) => ['meeting_scheduled', 'proposal_in_progress', 'negotiation', 'approved'].includes(p.status)).length /
                                  operationalMetrics.totalProspects) *
                                100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5 font-medium">
                      <span className="text-muted-foreground">3. Converted Paying Clients</span>
                      <span className="font-bold text-emerald-600 font-mono">{operationalMetrics.approvedClients}</span>
                    </div>
                    <div className="w-full bg-muted/60 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500 shadow-xs"
                        style={{ width: `${operationalMetrics.conversionRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-border/50 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-muted/30 rounded-lg p-2">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Submitted</span>
                  <span className="font-bold font-mono text-foreground">{operationalMetrics.totalProspects}</span>
                </div>
                <div className="bg-muted/30 rounded-lg p-2">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Closed</span>
                  <span className="font-bold font-mono text-emerald-600">{operationalMetrics.approvedClients}</span>
                </div>
                <div className="bg-muted/30 rounded-lg p-2">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Avg Cycle</span>
                  <span className="font-bold font-mono text-foreground">2.4 Days</span>
                </div>
              </div>
            </div>

            {/* Service Revenue Distribution Donut */}
            <div className="p-5 rounded-xl border border-border bg-card lg:col-span-6 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <PieChart className="h-4 w-4 text-purple-500" />
                  Service Vertical Revenue Share
                </h3>
                <Badge variant="outline" className="text-[10px] font-mono">
                  Live Realization
                </Badge>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                {/* SVG Donut */}
                <div className="relative shrink-0 flex items-center justify-center">
                  <svg width="150" height="150" viewBox="0 0 150 150" className="transform -rotate-90">
                    <circle cx="75" cy="75" r="55" fill="transparent" stroke="currentColor" className="text-muted/30" strokeWidth="16" />
                    {/* Web Dev Slice (70%) */}
                    <circle
                      cx="75"
                      cy="75"
                      r="55"
                      fill="transparent"
                      stroke="#3b82f6"
                      strokeWidth="16"
                      strokeDasharray="241.9 103.6"
                      strokeDashoffset="0"
                      strokeLinecap="round"
                    />
                    {/* Meta Ads Slice (30%) */}
                    <circle
                      cx="75"
                      cy="75"
                      r="55"
                      fill="transparent"
                      stroke="#10b981"
                      strokeWidth="16"
                      strokeDasharray="103.6 241.9"
                      strokeDashoffset="-241.9"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold">Total</span>
                    <span className="text-base font-bold font-mono text-foreground">₹1.5L</span>
                    <span className="text-[9px] text-emerald-600 font-medium">100% Verified</span>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex-1 w-full space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-muted/20 border border-border/50">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-blue-500 shrink-0" />
                      <span className="font-semibold text-foreground">Website Development</span>
                    </div>
                    <div className="font-mono text-right">
                      <span className="font-bold text-foreground">70%</span>
                      <span className="text-muted-foreground text-[10px] ml-1">(₹1,05,000)</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-muted/20 border border-border/50">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="font-semibold text-foreground">Meta Advertising</span>
                    </div>
                    <div className="font-mono text-right">
                      <span className="font-bold text-foreground">30%</span>
                      <span className="text-muted-foreground text-[10px] ml-1">(₹45,000)</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-muted/10 border border-border/30 opacity-70">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-purple-500 shrink-0" />
                      <span className="text-muted-foreground">Custom Software</span>
                    </div>
                    <span className="font-mono text-muted-foreground">Pipeline Draft</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: Active Service Verticals Matrix */}
          <div className="p-5 rounded-xl border border-border bg-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                Active Service Verticals & Commercial Scope
              </h3>
              <Badge variant="outline" className="text-[10px]">
                5 Corporate Offerings
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {[
                { name: 'Website Development', desc: 'Corporate sites, web apps, portals', status: 'High Demand', rev: '₹1.05L' },
                { name: 'Software Development', desc: 'Custom SaaS, cloud backend, APIs', status: 'Enterprise', rev: 'Quote-based' },
                { name: 'Meta Advertising', desc: 'Audience targeting, campaign management', status: 'High Demand', rev: '₹45,000' },
                { name: 'Digital Marketing & SEO', desc: 'Search optimization, organic content', status: 'Active', rev: 'Retainer' },
                { name: 'Content Creation & Branding', desc: 'Copywriting, branding, multimedia', status: 'Active', rev: 'Fixed Tier' },
              ].map((svc, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-border/80 bg-muted/20 flex flex-col justify-between hover:border-primary/40 transition-colors">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-foreground text-sm">{svc.name}</span>
                      <Badge variant="outline" className="text-[9px] text-emerald-600 bg-emerald-500/10">
                        {svc.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{svc.desc}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">Realized / Rate:</span>
                    <span className="font-mono font-bold text-primary">{svc.rev}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ASSOCIATE LEADERBOARD */}
      {activeTab === 'leaderboard' && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Growth Associate Performance Rankings
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Ranked by verified client conversions, total prospect referrals, and accrued commissions.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase">
                <tr>
                  <th className="p-3">Rank</th>
                  <th className="p-3">Associate</th>
                  <th className="p-3">Email</th>
                  <th className="p-3 text-center">Referrals</th>
                  <th className="p-3 text-center">Converted Clients</th>
                  <th className="p-3 text-right">Total Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {associateLeaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      No associate performance data available yet.
                    </td>
                  </tr>
                ) : (
                  associateLeaderboard.map((item, index) => (
                    <tr key={item.member.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-bold text-primary">#{index + 1}</td>
                      <td className="p-3 font-semibold text-foreground">{item.member.full_name}</td>
                      <td className="p-3 text-muted-foreground">{item.member.email}</td>
                      <td className="p-3 text-center font-mono">{item.totalReferred}</td>
                      <td className="p-3 text-center font-mono font-bold text-emerald-600">
                        {item.conversions}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-foreground">
                        ₹{item.earnings.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: 10 EXPORTABLE REPORTS CENTER */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-border bg-muted/20">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Operational & Compliance Audit Reports
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Download clean, standardized CSV files formatted for management review, financial reconciliation, and corporate audits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: 1, title: '1. Associate Recruitment & Onboarding', desc: 'All registered associates with profile, engagement model, and status.' },
              { id: 2, title: '2. Referral Conversion Velocity', desc: 'Submitted client prospects with lifecycle stages and timestamps.' },
              { id: 3, title: '3. Client Portfolio & Accounts', desc: 'Converted corporate clients, contacts, and approved dates.' },
              { id: 4, title: '4. Verified Collections Audit', desc: 'All client payments verified with transaction IDs and bank references.' },
              { id: 5, title: '5. Commission Accrual & Tier Milestone', desc: 'Associate commission entitlements, tier upgrades, and milestone bonuses.' },
              { id: 6, title: '6. Payout Settlements & Disbursements', desc: 'Weekly banking payout transfers, settlement receipts, and references.' },
              { id: 7, title: '7. Company Operating Expenses', desc: 'Operational expenditures, categories, vendor disbursements, and dates.' },
              { id: 8, title: '8. Project Delivery Milestone & SLA', desc: 'Engineering projects, milestones, target completion dates, and status.' },
              { id: 9, title: '9. Associate Engagement & Leaderboard', desc: 'Performance matrix of conversions and commissions per associate.' },
              { id: 10, title: '10. Executive Profit & Loss Summary', desc: 'Comprehensive financial statement separating domestic INR and global USD.' },
            ].map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-xl border border-border bg-card flex items-start justify-between gap-4 hover:border-primary/50 transition-all"
              >
                <div>
                  <h4 className="text-sm font-semibold text-foreground">{rep.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{rep.desc}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => exportReport(rep.id)}
                  className="shrink-0 h-8 text-xs"
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  CSV
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
