'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Banknote,
  Plus,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  ArrowUpDown,
  TrendingUp,
  Receipt,
  FileText,
  DollarSign,
  RefreshCw,
  Eye,
  ExternalLink,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { CompletePayoutModal } from '@/features/finance/components/complete-payout-modal';
import { CreatePayoutBatchModal } from '@/features/finance/components/create-payout-batch-modal';
import { SettleBatchItemModal } from '@/features/finance/components/settle-batch-item-modal';
import type {
  PayoutRequest,
  PayoutBatch,
  PayoutBatchItem,
  TeamMember,
  AssociatePayoutMethod,
} from '@/types/database';

export default function AdminPayoutsPage() {
  const supabase = getSupabaseBrowserClient();

  const [activeTab, setActiveTab] = useState<'emergency' | 'batches' | 'history'>('emergency');
  const [isLoading, setIsLoading] = useState(true);

  // Data states
  const [requests, setRequests] = useState<Array<PayoutRequest & { associate?: TeamMember; payout_method?: AssociatePayoutMethod }>>([]);
  const [batches, setBatches] = useState<PayoutBatch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<PayoutBatch | null>(null);
  const [batchItems, setBatchItems] = useState<Array<PayoutBatchItem & { associate?: TeamMember; payout_method?: AssociatePayoutMethod }>>([]);

  // Modals
  const [selectedRequest, setSelectedRequest] = useState<(PayoutRequest & { associate?: TeamMember; payout_method?: AssociatePayoutMethod }) | null>(null);
  const [selectedBatchItem, setSelectedBatchItem] = useState<(PayoutBatchItem & { associate?: TeamMember; payout_method?: AssociatePayoutMethod }) | null>(null);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isSettleItemModalOpen, setIsSettleItemModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState<'all' | 'INR' | 'USD'>('all');

  const fetchPayoutsData = useCallback(async () => {
    setIsLoading(true);    if (!supabase) return;
    try {
      // 1. Fetch team members and payout methods for mapping
      const { data: tmData } = await supabase.from('team_members').select('*');
      const tmMap = new Map((tmData || []).map((tm) => [tm.user_id, tm]));

      const { data: pmData } = await supabase.from('associate_payout_methods').select('*');
      const pmMap = new Map((pmData || []).map((pm) => [pm.id, pm]));

      // 2. Emergency requests
      const { data: reqData, error: reqErr } = await supabase
        .from('payout_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (reqErr) throw reqErr;

      const combinedReq = (reqData || []).map((r) => ({
        ...r,
        associate: tmMap.get(r.associate_id),
        payout_method: r.payout_method_id ? pmMap.get(r.payout_method_id) : undefined,
      }));
      setRequests(combinedReq as any);

      // 3. Batches
      const { data: batData } = await supabase
        .from('payout_batches')
        .select('*')
        .order('created_at', { ascending: false });

      setBatches(batData || []);
    } catch (err: any) {
      console.error('Error fetching payouts data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayoutsData();
  }, [fetchPayoutsData]);

  // Load batch items when a batch is selected
  const handleSelectBatch = async (batch: PayoutBatch) => {
    if (!supabase) return;
    setSelectedBatch(batch);
    try {
      const { data: tmData } = await supabase.from('team_members').select('*');
      const tmMap = new Map((tmData || []).map((tm) => [tm.user_id, tm]));

      const { data: pmData } = await supabase.from('associate_payout_methods').select('*');
      const pmMap = new Map((pmData || []).map((pm) => [pm.id, pm]));

      const { data: items } = await supabase
        .from('payout_batch_items')
        .select('*')
        .eq('batch_id', batch.id);

      const combinedItems = (items || []).map((item) => ({
        ...item,
        associate: tmMap.get(item.associate_id),
        payout_method: item.payout_method_id ? pmMap.get(item.payout_method_id) : undefined,
      }));

      setBatchItems(combinedItems as any);
    } catch (err: any) {
      console.error('Failed to load batch items:', err);
    }
  };

  // Mark a batch item as paid
  const handleMarkBatchItemPaid = async (itemId: string, utr: string) => {
    if (!utr.trim() || !supabase) return;
    try {
      const { error } = await supabase
        .from('payout_batch_items')
        .update({
          status: 'paid',
          transaction_reference: utr.trim(),
          paid_at: new Date().toISOString(),
        })
        .eq('id', itemId);

      if (error) throw error;

      if (selectedBatch) {
        handleSelectBatch(selectedBatch);
      }
      fetchPayoutsData();
    } catch (err: any) {
      console.error('Failed to mark item paid:', err);
    }
  };

  // Complete batch
  const handleCompleteBatch = async (batchId: string) => {
    if (!supabase) return;
    try {
      const { error } = await supabase
        .from('payout_batches')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', batchId);

      if (error) throw error;
      setSelectedBatch(null);
      fetchPayoutsData();
    } catch (err: any) {
      console.error('Failed to complete batch:', err);
    }
  };

  // Cancel / Discard a draft batch
  const handleCancelBatch = async (batchId: string) => {
    if (!supabase) return;
    if (!confirm('Are you sure you want to discard this draft batch? All reserved associate balances will immediately return to Available for Payout.')) {
      return;
    }
    try {
      await supabase.from('payout_batch_items').delete().eq('batch_id', batchId);
      await supabase.from('payout_batches').delete().eq('id', batchId);
      setSelectedBatch(null);
      fetchPayoutsData();
    } catch (err: any) {
      console.error('Failed to discard batch:', err);
    }
  };

  // Derived KPIs
  const totalSettledINR = requests
    .filter((r) => r.status === 'paid' && r.currency === 'INR')
    .reduce((acc, r) => acc + Number(r.requested_amount || 0), 0);

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const pendingCount = pendingRequests.length;
  const pendingAmountINR = pendingRequests
    .filter((r) => r.currency === 'INR')
    .reduce((acc, r) => acc + Number(r.requested_amount || 0), 0);

  const activeBatchesCount = batches.filter((b) => b.status === 'draft' || b.status === 'processing').length;

  // Filtered emergency requests
  const filteredRequests = requests.filter((r) => {
    if (activeTab === 'emergency' && r.status === 'paid') return false;
    if (activeTab === 'history' && r.status !== 'paid') return false;
    if (currencyFilter !== 'all' && r.currency !== currencyFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNum = r.request_number.toLowerCase().includes(q);
      const matchName = r.associate?.full_name?.toLowerCase().includes(q) || false;
      const matchEmp = r.associate?.employee_id?.toLowerCase().includes(q) || false;
      const matchReason = r.reason.toLowerCase().includes(q);
      if (!matchNum && !matchName && !matchEmp && !matchReason) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Associate Payouts & Settlement Batches"
        description="Process weekly partner settlement batches, review emergency payout requests, and record verified bank UTR transfers."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Finance', href: '/admin/finance' },
          { label: 'Payouts' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsBatchModalOpen(true)}
              className="gap-1.5 text-xs shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Generate Weekly Batch
            </Button>
          </div>
        }
      />

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Total Settled to Date</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              ₹{totalSettledINR.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Cumulative verified associate disbursements
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Pending Emergency Requests</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
              {pendingCount} requests
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              ₹{pendingAmountINR.toLocaleString()} reserved for review
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Active Weekly Batches</span>
              <Layers className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              {activeBatchesCount}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Draft & processing settlement cycles
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Total Payouts Logged</span>
              <Banknote className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              {requests.length}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Lifetime requests & settlements
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs and Filters */}
      <Card className="border-border/80">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'emergency', label: 'Emergency Payout Requests' },
                { id: 'batches', label: 'Weekly Settlement Batches' },
                { id: 'history', label: 'Settlement Payout History' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTab(t.id as any);
                    setSelectedBatch(null);
                  }}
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

              <Button variant="ghost" size="sm" onClick={fetchPayoutsData} title="Refresh">
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          <div className="relative pt-2 border-t border-border/60">
            <Search className="absolute left-3 top-4.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by request #, batch title, associate name, or UTR..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tab 1: Emergency Requests */}
      {activeTab === 'emergency' && (
        <Card className="border-border/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3 px-4">Request #</th>
                  <th className="py-3 px-4">Associate</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Destination Account</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-muted-foreground">
                      Loading requests...
                    </td>
                  </tr>
                ) : filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-muted-foreground">
                      No active emergency payout requests pending review.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold text-foreground">
                        {r.request_number}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-foreground">{r.associate?.full_name || 'Associate'}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">{r.associate?.employee_id}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-foreground">
                        {r.currency === 'INR' ? '₹' : '$'}{Number(r.requested_amount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        {r.payout_method ? (
                          <div className="text-[11px] font-mono">
                            {r.payout_method.method_type === 'upi' ? (
                              <>UPI: {r.payout_method.upi_id}</>
                            ) : (
                              <>{r.payout_method.bank_name || 'Bank'}: {r.payout_method.masked_account_number || '••••'}</>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">Primary default</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-foreground font-medium max-w-[200px] truncate" title={r.reason}>
                        {r.reason}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          className={`text-[10px] uppercase font-semibold ${
                            r.status === 'paid'
                              ? 'bg-emerald-500/10 text-emerald-600'
                              : r.status === 'rejected'
                              ? 'bg-destructive/10 text-destructive'
                              : 'bg-amber-500/10 text-amber-600'
                          }`}
                        >
                          {r.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {r.status === 'pending' || r.status === 'approved' ? (
                          <Button
                            size="sm"
                            className="text-xs h-7 gap-1 shadow-sm bg-emerald-600 hover:bg-emerald-700 text-white"
                            onClick={() => {
                              setSelectedRequest(r);
                              setIsCompleteModalOpen(true);
                            }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Transfer & Settle
                          </Button>
                        ) : (
                          <Badge variant="outline" className="text-[10px]">
                            Completed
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

      {/* Tab 2: Weekly Settlement Batches */}
      {activeTab === 'batches' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {batches.map((b) => (
              <Card
                key={b.id}
                className={`border-border/80 cursor-pointer transition-all ${
                  selectedBatch?.id === b.id ? 'ring-2 ring-primary shadow-md' : 'hover:border-border'
                }`}
                onClick={() => handleSelectBatch(b)}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge variant="outline" className="text-[10px] font-mono uppercase mb-1">
                        {b.batch_number}
                      </Badge>
                      <h3 className="text-sm font-bold text-foreground">{b.title}</h3>
                      <p className="text-[11px] text-muted-foreground font-mono">
                        {new Date(b.period_start_date).toLocaleDateString()} to {new Date(b.period_end_date).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      className={`text-[10px] uppercase font-semibold ${
                        b.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-600'
                          : 'bg-primary/10 text-primary'
                      }`}
                    >
                      {b.status}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-muted/40 p-2.5 text-xs">
                    <div>
                      <span className="text-muted-foreground text-[11px]">Total Amount:</span>
                      <div className="font-mono font-bold text-foreground text-sm">
                        {b.currency === 'INR' ? '₹' : '$'}{Number(b.total_amount).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-muted-foreground text-[11px]">Beneficiaries:</span>
                      <div className="font-mono font-bold text-foreground text-sm">
                        {b.associate_count} Associates
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-primary font-semibold hover:underline flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" /> View Beneficiary Items
                    </span>
                    <div className="flex items-center gap-2">
                      {b.status === 'draft' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-destructive hover:bg-destructive/10"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancelBatch(b.id);
                          }}
                        >
                          Discard Batch
                        </Button>
                      )}
                      {b.status !== 'completed' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCompleteBatch(b.id);
                          }}
                        >
                          Complete Batch
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Selected Batch Items Detail Panel */}
          {selectedBatch && (
            <Card className="border-border/80 border-t-2 border-t-primary">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      Batch Items: {selectedBatch.title} ({selectedBatch.batch_number})
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Individual associate payouts in this settlement run
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedBatch(null)}>
                    Close Panel
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border/60 bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase">
                        <th className="py-2.5 px-3">Associate</th>
                        <th className="py-2.5 px-3">Payable Amount</th>
                        <th className="py-2.5 px-3">Bank / UPI Method</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Transaction UTR</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {batchItems.map((item) => (
                        <tr key={item.id} className="hover:bg-muted/20">
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-foreground">{item.associate?.full_name || 'Associate'}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">{item.associate?.employee_id}</div>
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-foreground">
                            {item.currency === 'INR' ? '₹' : '$'}{Number(item.payable_amount).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-[11px] font-mono">
                            {item.payout_method ? (
                              item.payout_method.method_type === 'upi' ? (
                                `UPI: ${item.payout_method.upi_id}`
                              ) : (
                                `${item.payout_method.bank_name || 'Bank'}: ${item.payout_method.masked_account_number || '••••'}`
                              )
                            ) : (
                              'Primary'
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <Badge className={item.status === 'paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-muted'}>
                              {item.status}
                            </Badge>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px]">
                            <div className="flex items-center gap-1.5">
                              <span>{item.transaction_reference || '—'}</span>
                              {item.proof_attachment_url && (
                                <a
                                  href={item.proof_attachment_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 text-[10px] text-primary hover:underline font-sans font-semibold bg-primary/10 px-1.5 py-0.5 rounded"
                                  title="View payment receipt"
                                >
                                  Receipt <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {item.status !== 'paid' ? (
                              <Button
                                size="sm"
                                className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1 shadow-sm"
                                onClick={() => {
                                  setSelectedBatchItem(item);
                                  setIsSettleItemModalOpen(true);
                                }}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Settle & Record UTR
                              </Button>
                            ) : (
                              <Badge variant="outline" className="text-[10px] text-muted-foreground">
                                Settled
                              </Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Tab 3: Settlement Payout History */}
      {activeTab === 'history' && (
        <Card className="border-border/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3 px-4">Request #</th>
                  <th className="py-3 px-4">Associate</th>
                  <th className="py-3 px-4">Amount Paid</th>
                  <th className="py-3 px-4">UTR / Bank Reference</th>
                  <th className="py-3 px-4">Paid Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredRequests.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-foreground">
                      {r.request_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-foreground">{r.associate?.full_name || 'Associate'}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{r.associate?.employee_id}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {r.currency === 'INR' ? '₹' : '$'}{Number(r.requested_amount).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-primary">
                      <div className="flex items-center gap-1.5">
                        <span>{r.transaction_reference || 'N/A'}</span>
                        {r.proof_attachment_url && (
                          <a
                            href={r.proof_attachment_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[10px] text-primary hover:underline font-sans font-semibold bg-primary/10 px-1.5 py-0.5 rounded"
                            title="View payment receipt proof"
                          >
                            Receipt <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-muted-foreground">
                      {r.paid_at ? new Date(r.paid_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge className="bg-emerald-500/10 text-emerald-600 text-[10px] uppercase font-semibold">
                        Paid
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Complete Emergency Payout Modal */}
      <CompletePayoutModal
        request={selectedRequest}
        isOpen={isCompleteModalOpen}
        onClose={() => {
          setIsCompleteModalOpen(false);
          setSelectedRequest(null);
        }}
        onCompleted={fetchPayoutsData}
      />

      {/* Settle Batch Item Modal */}
      <SettleBatchItemModal
        item={selectedBatchItem}
        batch={selectedBatch}
        isOpen={isSettleItemModalOpen}
        onClose={() => {
          setIsSettleItemModalOpen(false);
          setSelectedBatchItem(null);
        }}
        onCompleted={() => {
          if (selectedBatch) {
            handleSelectBatch(selectedBatch);
          }
          fetchPayoutsData();
        }}
      />

      {/* Create Batch Modal */}
      <CreatePayoutBatchModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        onBatchCreated={fetchPayoutsData}
      />
    </div>
  );
}