'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Clock,
  ArrowUpDown,
  Building2,
  Calendar,
  Receipt,
  FileText,
  DollarSign,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { RecordPaymentModal } from '@/features/finance/components/record-payment-modal';
import { PaymentVerificationModal } from '@/features/finance/components/payment-verification-modal';
import type { ClientPayment, Client } from '@/types/database';

export default function ClientPaymentsPage() {
  const supabase = getSupabaseBrowserClient();

  const [payments, setPayments] = useState<Array<ClientPayment & { client?: Client }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'verified' | 'rejected' | 'reversed'>('all');
  const [currencyFilter, setCurrencyFilter] = useState<'all' | 'INR' | 'USD'>('all');

  // Modals
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<(ClientPayment & { client?: Client }) | null>(null);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  const fetchPayments = useCallback(async () => {
    setIsLoading(true);    if (!supabase) return;
    try {
      const { data: paymentsData, error: payErr } = await supabase
        .from('client_payments')
        .select('*')
        .order('received_at', { ascending: false });

      if (payErr) throw payErr;

      const { data: clientsData } = await supabase
        .from('clients')
        .select('id, client_id, client_name, company_name, email, phone');

      const clientMap = new Map((clientsData || []).map((c) => [c.id, c]));

      const combined = (paymentsData || []).map((p) => ({
        ...p,
        client: clientMap.get(p.client_id),
      }));

      setPayments(combined as any);
    } catch (err: any) {
      console.error('Error fetching client payments:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // Derived KPI calculations
  const totalVerifiedINR = payments
    .filter((p) => p.status === 'verified' && p.currency === 'INR')
    .reduce((acc, p) => acc + Number(p.amount || 0), 0);

  const totalVerifiedUSD = payments
    .filter((p) => p.status === 'verified' && p.currency === 'USD')
    .reduce((acc, p) => acc + Number(p.amount || 0), 0);

  const pendingPayments = payments.filter((p) => p.status === 'recorded');
  const pendingCount = pendingPayments.length;
  const pendingAmountINR = pendingPayments
    .filter((p) => p.currency === 'INR')
    .reduce((acc, p) => acc + Number(p.amount || 0), 0);

  // Filtered List
  const filteredPayments = payments.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (currencyFilter !== 'all' && p.currency !== currencyFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNumber = p.payment_number.toLowerCase().includes(q);
      const matchRef = p.transaction_reference.toLowerCase().includes(q);
      const matchClientName = p.client?.client_name?.toLowerCase().includes(q) || false;
      const matchClientCode = p.client?.client_id?.toLowerCase().includes(q) || false;
      const matchCompany = p.client?.company_name?.toLowerCase().includes(q) || false;

      if (!matchNumber && !matchRef && !matchClientName && !matchClientCode && !matchCompany) {
        return false;
      }
    }

    return true;
  });

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      'Payment Number',
      'Client Code',
      'Client Name',
      'Company',
      'Amount',
      'Currency',
      'Method',
      'Transaction Ref',
      'Received Date',
      'Status',
    ];

    const rows = filteredPayments.map((p) => [
      p.payment_number,
      p.client?.client_id || '',
      `"${p.client?.client_name || ''}"`,
      `"${p.client?.company_name || ''}"`,
      p.amount,
      p.currency,
      p.payment_method,
      `"${p.transaction_reference}"`,
      new Date(p.received_at).toLocaleDateString(),
      p.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `usolve-payments-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Payment Verification & Ledger"
        description="Record and manually verify incoming client collections, match bank UTRs, and evaluate 50% milestone thresholds."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Finance', href: '/admin/finance' },
          { label: 'Payments' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="gap-1.5 text-xs shadow-sm"
              disabled={filteredPayments.length === 0}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              size="sm"
              onClick={() => setIsRecordModalOpen(true)}
              className="gap-1.5 text-xs shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Record Client Payment
            </Button>
          </div>
        }
      />

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Verified Collections (INR)</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              ₹{totalVerifiedINR.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              From verified customer bank & UPI receipts
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Verified Collections (USD)</span>
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              ${totalVerifiedUSD.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              International accounts in US Dollar
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Pending Verification</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
              {pendingCount} records
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              ₹{pendingAmountINR.toLocaleString()} awaiting audit
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Total Payments Logged</span>
              <Receipt className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-foreground">
              {payments.length}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              All lifetime customer transactions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="border-border/80">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search payment #, client name, company, or UTR / reference..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>

            {/* Currency Filter */}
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

              <Button variant="ghost" size="sm" onClick={fetchPayments} title="Refresh">
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex flex-wrap gap-1.5 border-t border-border/60 pt-3">
            {(
              [
                { id: 'all', label: 'All Payments' },
                { id: 'recorded', label: 'Pending Verification' },
                { id: 'verified', label: 'Verified Collections' },
                { id: 'rejected', label: 'Rejected' },
                { id: 'reversed', label: 'Reversed' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  statusFilter === tab.id
                    ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card className="border-border/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Payment #</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Method & UTR</th>
                <th className="py-3 px-4">Received Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-muted-foreground">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                      Loading payments ledger...
                    </div>
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-muted-foreground">
                    No client payment records found matching the active filters.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-foreground">
                      {p.payment_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-foreground">{p.client?.client_name || 'Client'}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {p.client?.company_name || p.client?.client_id}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-foreground">
                        {p.currency === 'INR' ? '₹' : '$'}
                        {Number(p.amount).toLocaleString()}
                      </span>
                      <span className="ml-1 text-[10px] text-muted-foreground font-mono">{p.currency}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium capitalize text-foreground">
                        {p.payment_method.replace('_', ' ')}
                      </div>
                      <div className="text-[11px] font-mono text-muted-foreground truncate max-w-[150px]">
                        {p.transaction_reference}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-muted-foreground">
                      {new Date(p.received_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        className={`text-[10px] uppercase font-semibold ${
                          p.status === 'verified'
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : p.status === 'rejected'
                            ? 'bg-destructive/10 text-destructive border border-destructive/20'
                            : p.status === 'reversed'
                            ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                            : 'bg-primary/10 text-primary border border-primary/20'
                        }`}
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs h-7 gap-1 shadow-sm"
                        onClick={() => {
                          setSelectedPayment(p);
                          setIsVerificationModalOpen(true);
                        }}
                      >
                        {p.status === 'recorded' ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                            Verify / Audit
                          </>
                        ) : (
                          'Details'
                        )}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        onPaymentRecorded={fetchPayments}
      />

      {/* Payment Verification / Audit Modal */}
      <PaymentVerificationModal
        payment={selectedPayment}
        client={selectedPayment?.client}
        isOpen={isVerificationModalOpen}
        onClose={() => {
          setIsVerificationModalOpen(false);
          setSelectedPayment(null);
        }}
        onActionComplete={fetchPayments}
      />
    </div>
  );
}