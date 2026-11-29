'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Percent,
  Plus,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  ArrowUpDown,
  TrendingUp,
  Receipt,
  FileText,
  DollarSign,
  RefreshCw,
  Edit2,
  Calendar,
  Zap,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { CommissionPolicyModal } from '@/features/commissions/components/commission-policy-modal';
import { SpecialBonusModal } from '@/features/commissions/components/special-bonus-modal';
import { DirectSettlementModal } from '@/features/finance/components/direct-settlement-modal';
import type {
  CommissionEntitlement,
  CommissionLedgerEntry,
  CommissionPolicy,
  SpecialBonus,
  TeamMember,
  Client,
} from '@/types/database';

export default function AdminCommissionsPage() {
  const supabase = getSupabaseBrowserClient();

  const [activeTab, setActiveTab] = useState<'entitlements' | 'ledger' | 'policies' | 'bonuses'>('entitlements');
  const [isLoading, setIsLoading] = useState(true);

  // Data states
  const [entitlements, setEntitlements] = useState<Array<CommissionEntitlement & { associate?: TeamMember; client?: Client }>>([]);
  const [ledgerEntries, setLedgerEntries] = useState<Array<CommissionLedgerEntry & { associate?: TeamMember }>>([]);
  const [policies, setPolicies] = useState<CommissionPolicy[]>([]);
  const [bonuses, setBonuses] = useState<Array<SpecialBonus & { associate?: TeamMember; client?: Client }>>([]);

  // Modals
  const [selectedPolicy, setSelectedPolicy] = useState<CommissionPolicy | null>(null);
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [isBonusModalOpen, setIsBonusModalOpen] = useState(false);
  const [selectedEntitlementForDirectSettle, setSelectedEntitlementForDirectSettle] = useState<(CommissionEntitlement & { associate?: TeamMember; client?: Client }) | null>(null);
  const [isDirectSettleModalOpen, setIsDirectSettleModalOpen] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState<'all' | 'INR' | 'USD'>('all');

  const fetchCommissionsData = useCallback(async () => {
    setIsLoading(true);    if (!supabase) return;
    try {
      // 1. Fetch team members for name mapping
      const { data: tmData } = await supabase.from('team_members').select('*');
      const tmMap = new Map((tmData || []).map((tm) => [tm.user_id, tm]));

      // 2. Fetch clients for client name mapping
      const { data: clientsData } = await supabase.from('clients').select('id, client_id, client_name, company_name');
      const clientMap = new Map((clientsData || []).map((c) => [c.id, c]));

      // 3. Entitlements
      const { data: entData, error: entErr } = await supabase
        .from('commission_entitlements')
        .select('*')
        .order('qualified_at', { ascending: false });

      if (entErr) throw entErr;

      const combinedEnt = (entData || []).map((e) => ({
        ...e,
        associate: tmMap.get(e.associate_id),
        client: clientMap.get(e.client_id),
      }));
      setEntitlements(combinedEnt as any);

      // 4. Ledger
      const { data: ledData } = await supabase
        .from('commission_ledger_entries')
        .select('*')
        .order('created_at', { ascending: false });

      const combinedLed = (ledData || []).map((l) => ({
        ...l,
        associate: tmMap.get(l.associate_id),
      }));
      setLedgerEntries(combinedLed as any);

      // 5. Policies
      const { data: polData } = await supabase
        .from('commission_policies')
        .select('*')
        .order('display_order', { ascending: true } as any);

      setPolicies(polData || []);

      // 6. Special Bonuses
      const { data: bonData } = await supabase
        .from('special_bonuses')
        .select('*')
        .order('created_at', { ascending: false });

      const combinedBon = (bonData || []).map((b) => ({
        ...b,
        associate: tmMap.get(b.associate_id),
        client: b.client_id ? clientMap.get(b.client_id) : undefined,
      }));
      setBonuses(combinedBon as any);
    } catch (err: any) {
      console.error('Error fetching commission data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCommissionsData();
  }, [fetchCommissionsData]);

  // Derived KPIs
  const totalCommissionINR = entitlements
    .filter((e) => e.currency === 'INR')
    .reduce((acc, e) => acc + Number(e.total_entitlement || 0), 0);

  const totalMilestoneBonusesINR = entitlements
    .filter((e) => e.currency === 'INR')
    .reduce((acc, e) => acc + Number(e.milestone_topup_amount || 0), 0);

  const totalSpecialBonusesINR = bonuses
    .filter((b) => b.currency === 'INR' && b.status === 'approved')
    .reduce((acc, b) => acc + Number(b.amount || 0), 0);

  // Filtered Entitlements
  const filteredEntitlements = entitlements.filter((e) => {
    if (currencyFilter !== 'all' && e.currency !== currencyFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNum = e.commission_number.toLowerCase().includes(q);
      const matchAssoc = e.associate?.full_name?.toLowerCase().includes(q) || false;
      const matchClient = e.client?.client_name?.toLowerCase().includes(q) || false;
      if (!matchNum && !matchAssoc && !matchClient) return false;
    }
    return true;
  });

  // Filtered Ledger Entries
  const filteredLedger = ledgerEntries.filter((l) => {
    if (currencyFilter !== 'all' && l.currency !== currencyFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNum = l.entry_number.toLowerCase().includes(q);
      const matchDesc = l.description.toLowerCase().includes(q);
      const matchAssoc = l.associate?.full_name?.toLowerCase().includes(q) || false;
      if (!matchNum && !matchDesc && !matchAssoc) return false;
    }
    return true;
  });

  // Export CSV
  const handleExportCSV = () => {
    if (activeTab === 'entitlements') {
      const headers = ['Commission #', 'Associate', 'Client', 'Rank', 'Base Amount', 'Milestone Top-up', 'Total Entitlement', 'Settled Amount', 'Status', 'Currency', 'Qualified Date'];
      const rows = filteredEntitlements.map((e) => [
        e.commission_number,
        `"${e.associate?.full_name || ''}"`,
        `"${e.client?.client_name || ''}"`,
        e.client_rank_at_qualification,
        e.base_entitlement,
        e.milestone_topup_amount,
        e.total_entitlement,
        e.total_settled_amount,
        e.status,
        e.currency,
        new Date(e.qualified_at).toLocaleDateString(),
      ]);

      const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const link = document.createElement('a');
      link.setAttribute('href', encodeURI(csv));
      link.setAttribute('download', `usolve-commissions-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const headers = ['Entry #', 'Associate', 'Type', 'Amount', 'Currency', 'Description', 'Date'];
      const rows = filteredLedger.map((l) => [
        l.entry_number,
        `"${l.associate?.full_name || ''}"`,
        l.entry_type,
        l.amount,
        l.currency,
        `"${l.description}"`,
        new Date(l.created_at).toLocaleDateString(),
      ]);

      const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const link = document.createElement('a');
      link.setAttribute('href', encodeURI(csv));
      link.setAttribute('download', `usolve-ledger-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commission Engine & Partner Settlements"
        description="Automated 5-client milestone calculations, retrospective bonuses, financial ledger auditing, and special performance awards."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Finance', href: '/admin/finance' },
          { label: 'Commissions' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="gap-1.5 text-xs shadow-sm"
              disabled={filteredEntitlements.length === 0}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsBonusModalOpen(true)}
              className="gap-1.5 text-xs shadow-sm text-amber-600 hover:bg-amber-500/10 border-amber-500/30"
            >
              <Sparkles className="h-4 w-4 text-amber-500" />
              Award Special Bonus
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setSelectedPolicy(null);
                setIsPolicyModalOpen(true);
              }}
              className="gap-1.5 text-xs shadow-sm"
            >
              <Plus className="h-4 w-4" />
              New Policy
            </Button>
          </div>
        }
      />

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Total Commission Entitlement</span>
              <Percent className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              ₹{totalCommissionINR.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Total lifetime earned by associates
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Milestone Top-Up Bonuses</span>
              <Sparkles className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
              ₹{totalMilestoneBonusesINR.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              From 5-client retroactive unlocks (₹500 top-ups)
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Special Discretionary Bonuses</span>
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              ₹{totalSpecialBonusesINR.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Strategic enterprise conversion bonuses
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Active Commission Policies</span>
              <Layers className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              {policies.filter((p) => p.is_active).length}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Configured domestic & international rate cards
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs and Search Bar */}
      <Card className="border-border/80">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'entitlements', label: 'Client Commission Entitlements' },
                { id: 'ledger', label: 'Financial Audit Ledger' },
                { id: 'policies', label: 'Commission Policies' },
                { id: 'bonuses', label: 'Special Bonuses' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    activeTab === t.id
                      ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                      : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Currency Filter & Refresh */}
            <div className="flex items-center gap-2">
              <select
                value={currencyFilter}
                onChange={(e) => setCurrencyFilter(e.target.value as any)}
                className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="all">All Currencies</option>
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>

              <Button variant="ghost" size="sm" onClick={fetchCommissionsData} title="Refresh">
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          {(activeTab === 'entitlements' || activeTab === 'ledger') && (
            <div className="relative pt-2 border-t border-border/60">
              <Search className="absolute left-3 top-4.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search reference #, associate name, client, or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tab 1: Entitlements Table */}
      {activeTab === 'entitlements' && (
        <Card className="border-border/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3 px-4">Commission #</th>
                  <th className="py-3 px-4">Associate</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4 text-center">Client Rank</th>
                  <th className="py-3 px-4">Base Payout</th>
                  <th className="py-3 px-4">Milestone Top-Up</th>
                  <th className="py-3 px-4">Total Entitlement</th>
                  <th className="py-3 px-4">Settled</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-xs text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                        Loading entitlements...
                      </div>
                    </td>
                  </tr>
                ) : filteredEntitlements.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-xs text-muted-foreground">
                      No commission entitlements found matching your filters.
                    </td>
                  </tr>
                ) : (
                  filteredEntitlements.map((e) => (
                    <tr key={e.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold text-foreground">
                        {e.commission_number}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-foreground">{e.associate?.full_name || 'Associate'}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">{e.associate?.employee_id}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-foreground">{e.client?.client_name || 'Client'}</div>
                        <div className="text-[11px] text-muted-foreground">{e.client?.company_name}</div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          #{e.client_rank_at_qualification}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        {e.currency === 'INR' ? '₹' : '$'}
                        {Number(e.base_entitlement).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-amber-600 dark:text-amber-400 font-semibold">
                        {Number(e.milestone_topup_amount) > 0 ? (
                          `+${e.currency === 'INR' ? '₹' : '$'}${Number(e.milestone_topup_amount).toLocaleString()}`
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-foreground">
                        {e.currency === 'INR' ? '₹' : '$'}
                        {Number(e.total_entitlement).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {e.currency === 'INR' ? '₹' : '$'}
                        {Number(e.total_settled_amount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          className={`text-[10px] uppercase font-semibold ${
                            e.status === 'fully_settled'
                              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                              : e.status === 'available'
                              ? 'bg-primary/10 text-primary border border-primary/20'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {e.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {e.status === 'available' ? (
                          <Button
                            size="sm"
                            className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1 shadow-sm"
                            onClick={() => {
                              setSelectedEntitlementForDirectSettle(e);
                              setIsDirectSettleModalOpen(true);
                            }}
                          >
                            <Zap className="h-3 w-3" />
                            Direct Payout
                          </Button>
                        ) : (
                          <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-500/20 bg-emerald-500/5">
                            Settled ✓
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 2: Financial Audit Ledger */}
      {activeTab === 'ledger' && (
        <Card className="border-border/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3 px-4">Entry #</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Associate</th>
                  <th className="py-3 px-4">Entry Type</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-muted-foreground">
                      Loading ledger entries...
                    </td>
                  </tr>
                ) : filteredLedger.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-muted-foreground">
                      No financial transactions recorded in the ledger.
                    </td>
                  </tr>
                ) : (
                  filteredLedger.map((l) => (
                    <tr key={l.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold text-foreground">
                        {l.entry_number}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-muted-foreground">
                        {new Date(l.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-foreground">{l.associate?.full_name || 'Associate'}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">{l.associate?.employee_id}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="outline" className="text-[10px] uppercase font-mono">
                          {l.entry_type.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-foreground font-medium">
                        {l.description}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold">
                        <span
                          className={
                            Number(l.amount) > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }
                        >
                          {Number(l.amount) > 0 ? '+' : ''}
                          {l.currency === 'INR' ? '₹' : '$'}
                          {Number(l.amount).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Commission Policies */}
      {activeTab === 'policies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map((pol) => (
            <Card key={pol.id} className="border-border/80">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="outline" className="text-[10px] font-mono uppercase mb-1">
                      {pol.policy_code}
                    </Badge>
                    <h3 className="text-base font-bold text-foreground">{pol.policy_name}</h3>
                    <p className="text-xs text-muted-foreground">{pol.country} ({pol.currency})</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 text-xs shadow-sm"
                    onClick={() => {
                      setSelectedPolicy(pol);
                      setIsPolicyModalOpen(true);
                    }}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit Policy
                  </Button>
                </div>

                <div className="rounded-xl border border-border/80 bg-muted/40 p-3.5 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground">Standard Commission:</span>
                    <div className="font-mono font-bold text-foreground">
                      {pol.currency === 'INR' ? '₹' : '$'}{Number(pol.standard_commission).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Milestone Target:</span>
                    <div className="font-mono font-bold text-foreground">
                      {pol.milestone_client_count} Clients
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Milestone Rate (Retro):</span>
                    <div className="font-mono font-bold text-amber-600 dark:text-amber-400">
                      {pol.currency === 'INR' ? '₹' : '$'}{Number(pol.milestone_commission_per_client).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Post-Milestone Rate:</span>
                    <div className="font-mono font-bold text-foreground">
                      {pol.currency === 'INR' ? '₹' : '$'}{Number(pol.post_milestone_commission).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                  <span>Revenue Threshold: <strong>{pol.eligibility_percentage}%</strong></span>
                  <span>Scope: <strong>{pol.milestone_scope}</strong></span>
                  <Badge className={pol.is_active ? 'bg-emerald-500/10 text-emerald-600' : 'bg-muted'}>
                    {pol.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tab 4: Special Bonuses */}
      {activeTab === 'bonuses' && (
        <Card className="border-border/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Associate</th>
                  <th className="py-3 px-4">Related Client</th>
                  <th className="py-3 px-4">Award Reason</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-muted-foreground">
                      Loading bonuses...
                    </td>
                  </tr>
                ) : bonuses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-muted-foreground">
                      No special bonuses awarded yet. Click &quot;Award Special Bonus&quot; to issue discretionary performance awards.
                    </td>
                  </tr>
                ) : (
                  bonuses.map((b) => (
                    <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-muted-foreground">
                        {new Date(b.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-foreground">{b.associate?.full_name || 'Associate'}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">{b.associate?.employee_id}</div>
                      </td>
                      <td className="py-3.5 px-4 text-foreground">
                        {b.client ? `${b.client.client_name} (${b.client.client_id})` : 'General Award'}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-foreground">
                        {b.reason}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        +{b.currency === 'INR' ? '₹' : '$'}{Number(b.amount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge className="bg-emerald-500/10 text-emerald-600 text-[10px] uppercase">
                          {b.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Policy Modal */}
      <CommissionPolicyModal
        policy={selectedPolicy}
        isOpen={isPolicyModalOpen}
        onClose={() => {
          setIsPolicyModalOpen(false);
          setSelectedPolicy(null);
        }}
        onSaved={fetchCommissionsData}
      />

      {/* Special Bonus Modal */}
      <SpecialBonusModal
        isOpen={isBonusModalOpen}
        onClose={() => setIsBonusModalOpen(false)}
        onBonusAwarded={fetchCommissionsData}
      />

      {/* Direct Settlement Modal */}
      <DirectSettlementModal
        entitlement={selectedEntitlementForDirectSettle}
        isOpen={isDirectSettleModalOpen}
        onClose={() => {
          setIsDirectSettleModalOpen(false);
          setSelectedEntitlementForDirectSettle(null);
        }}
        onSettled={fetchCommissionsData}
      />
    </div>
  );
}