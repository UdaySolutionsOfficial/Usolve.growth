'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpDown,
  Building2,
  Calendar,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Edit2,
  Trash2,
  PieChart,
  Tag,
  ExternalLink,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { ExpenseFormModal } from '@/features/finance/components/expense-form-modal';
import type { BusinessExpense, ExpenseCategory, Client } from '@/types/database';

export default function ExpensesPage() {
  const supabase = getSupabaseBrowserClient();

  const [expenses, setExpenses] = useState<Array<BusinessExpense & { category?: ExpenseCategory; client?: Client }>>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [currencyFilter, setCurrencyFilter] = useState<'all' | 'INR' | 'USD'>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | 'this_month' | 'last_month' | 'this_year'>('all');

  // Modals
  const [selectedExpense, setSelectedExpense] = useState<BusinessExpense | null>(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);
    try {
      const [expRes, catRes, clientsRes] = await Promise.all([
        supabase
          .from('business_expenses')
          .select('*')
          .order('payment_date', { ascending: false }),
        supabase
          .from('expense_categories')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('clients')
          .select('*'),
      ]);

      if (expRes.error) throw expRes.error;
      if (catRes.error) throw catRes.error;

      const catsMap = new Map<string, ExpenseCategory>((catRes.data || []).map(c => [c.id, c]));
      const clientsMap = new Map<string, Client>((clientsRes.data || []).map(cl => [cl.id, cl as Client]));

      const enriched = (expRes.data || []).map(e => ({
        ...e,
        category: e.category_id ? catsMap.get(e.category_id) : undefined,
        client: e.related_client_id ? clientsMap.get(e.related_client_id) : undefined,
      }));

      setExpenses(enriched);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error('Error fetching expenses:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Date filtering logic
  const filteredExpenses = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    return expenses.filter(exp => {
      // Currency filter
      if (currencyFilter !== 'all' && exp.currency !== currencyFilter) {
        return false;
      }

      // Category filter
      if (categoryFilter !== 'all' && exp.category_id !== categoryFilter) {
        return false;
      }

      // Time filter
      if (timeFilter !== 'all') {
        const expDate = new Date(exp.payment_date);
        const expYear = expDate.getFullYear();
        const expMonth = expDate.getMonth();

        if (timeFilter === 'this_month') {
          if (expYear !== currentYear || expMonth !== currentMonth) return false;
        } else if (timeFilter === 'last_month') {
          const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
          const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
          if (expYear !== lastMonthYear || expMonth !== lastMonth) return false;
        } else if (timeFilter === 'this_year') {
          if (expYear !== currentYear) return false;
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = exp.title.toLowerCase().includes(q);
        const matchNumber = exp.expense_number.toLowerCase().includes(q);
        const matchVendor = (exp.vendor_name || '').toLowerCase().includes(q);
        const matchClient = (exp.client?.client_name || '').toLowerCase().includes(q);
        const matchNotes = (exp.description || '').toLowerCase().includes(q);
        if (!matchTitle && !matchNumber && !matchVendor && !matchClient && !matchNotes) {
          return false;
        }
      }

      return true;
    });
  }, [expenses, currencyFilter, categoryFilter, timeFilter, searchQuery]);

  // Calculations
  const stats = useMemo(() => {
    let totalInr = 0;
    let totalUsd = 0;
    let directProjectInr = 0;
    let overheadInr = 0;

    for (const exp of filteredExpenses) {
      const amt = Number(exp.amount) || 0;
      if (exp.currency === 'INR') {
        totalInr += amt;
        if (exp.is_direct_project_cost) {
          directProjectInr += amt;
        } else {
          overheadInr += amt;
        }
      } else {
        totalUsd += amt;
      }
    }

    return { totalInr, totalUsd, directProjectInr, overheadInr, count: filteredExpenses.length };
  }, [filteredExpenses]);

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { name: string; inr: number; usd: number; count: number }>();

    for (const exp of filteredExpenses) {
      const catName = exp.category?.name || 'Uncategorized';
      const entry = map.get(catName) || { name: catName, inr: 0, usd: 0, count: 0 };
      const amt = Number(exp.amount) || 0;
      if (exp.currency === 'INR') {
        entry.inr += amt;
      } else {
        entry.usd += amt;
      }
      entry.count += 1;
      map.set(catName, entry);
    }

    return Array.from(map.values()).sort((a, b) => b.inr - a.inr);
  }, [filteredExpenses]);

  const handleDeleteExpense = async (id: string, number: string) => {
    if (!window.confirm(`Are you sure you want to delete expense record ${number}? This action will permanently remove it from financial reports.`)) {
      return;
    }

    try {
      if (!supabase) return;
      const { error } = await supabase.from('business_expenses').delete().eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err: any) {
      alert(`Failed to delete expense: ${err.message || 'Unknown error'}`);
    }
  };

  const exportCSV = () => {
    const headers = [
      'Expense #',
      'Date',
      'Title',
      'Category',
      'Amount',
      'Currency',
      'Payment Method',
      'Vendor',
      'Direct Project Cost',
      'Related Client',
      'Notes',
    ];

    const rows = filteredExpenses.map(e => [
      e.expense_number,
      e.payment_date,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category?.name || 'Uncategorized'}"`,
      e.amount,
      e.currency,
      e.payment_method,
      `"${(e.vendor_name || '').replace(/"/g, '""')}"`,
      e.is_direct_project_cost ? 'Yes' : 'No',
      `"${(e.client?.client_name || '').replace(/"/g, '""')}"`,
      `"${(e.description || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `usolve-expenses-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Expenses & Cost Management"
        description="Record and classify operating overhead, software licenses, infrastructure costs, and direct project disbursements."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Expenses' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={exportCSV}
              disabled={filteredExpenses.length === 0}
              className="gap-1.5 text-xs"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setSelectedExpense(null);
                setIsExpenseModalOpen(true);
              }}
              className="gap-1.5 text-xs shadow-sm bg-primary hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Record Expense
            </Button>
          </div>
        }
      />

      {/* KPI Stats Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/80">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Expenses (INR)</p>
              <h3 className="text-2xl font-bold font-mono text-foreground mt-1">
                ₹{stats.totalInr.toLocaleString('en-IN')}
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {stats.count} recorded transaction{stats.count === 1 ? '' : 's'}
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Receipt className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Direct Project Costs</p>
              <h3 className="text-2xl font-bold font-mono text-foreground mt-1">
                ₹{stats.directProjectInr.toLocaleString('en-IN')}
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Billable client project expenses
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Operating Overhead</p>
              <h3 className="text-2xl font-bold font-mono text-foreground mt-1">
                ₹{stats.overheadInr.toLocaleString('en-IN')}
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                SaaS, Cloud & general ops
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Building2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">USD Disbursements</p>
              <h3 className="text-2xl font-bold font-mono text-foreground mt-1">
                ${stats.totalUsd.toLocaleString('en-US')}
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Strict separate currency tracking
              </p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <DollarSign className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content: Table + Category Breakdown */}
      <div className="grid gap-6 lg:grid-cols-4">
        {/* Left 3 cols: Filter & Table */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, number, vendor, or client..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>

            {/* Category filter */}
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Currency filter */}
            <select
              value={currencyFilter}
              onChange={e => setCurrencyFilter(e.target.value as any)}
              className="h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">All Currencies</option>
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>

            {/* Time filter */}
            <select
              value={timeFilter}
              onChange={e => setTimeFilter(e.target.value as any)}
              className="h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">All Time</option>
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
              <option value="this_year">This Year</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchData}
              className="h-9 px-2.5 text-xs"
              title="Refresh expenses"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>

          <Card className="border-border/80 overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/80 bg-muted/40 text-muted-foreground">
                      <th className="py-3 px-4 text-left font-medium">Expense #</th>
                      <th className="py-3 px-4 text-left font-medium">Title & Category</th>
                      <th className="py-3 px-4 text-left font-medium">Vendor / Method</th>
                      <th className="py-3 px-4 text-left font-medium">Date</th>
                      <th className="py-3 px-4 text-left font-medium">Project</th>
                      <th className="py-3 px-4 text-right font-medium">Amount</th>
                      <th className="py-3 px-4 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {isLoading ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-muted-foreground">
                          <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                          Loading expense records...
                        </td>
                      </tr>
                    ) : filteredExpenses.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-muted-foreground">
                          <Receipt className="h-8 w-8 mx-auto mb-2 opacity-30" />
                          <p className="font-medium text-foreground">No expenses found</p>
                          <p className="text-[11px] mt-0.5">
                            {searchQuery || categoryFilter !== 'all' || currencyFilter !== 'all' || timeFilter !== 'all'
                              ? 'Try adjusting your filters or search keywords.'
                              : 'Click "Record Expense" to log your first business expenditure.'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredExpenses.map(exp => (
                        <tr key={exp.id} className="hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4 font-mono font-medium text-foreground whitespace-nowrap">
                            {exp.expense_number}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-foreground">{exp.title}</div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                {exp.category?.name || 'General'}
                              </Badge>
                              {exp.is_direct_project_cost && (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                                  Direct Project
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-foreground">{exp.vendor_name || '—'}</div>
                            <div className="text-[10px] text-muted-foreground uppercase font-mono mt-0.5">
                              {exp.payment_method.replace('_', ' ')}
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-muted-foreground">
                            {new Date(exp.payment_date).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            {exp.client ? (
                              <div>
                                <span className="font-medium text-foreground">{exp.client.client_name}</span>
                                <div className="text-[10px] font-mono text-muted-foreground">{exp.client.client_id}</div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <span className="font-mono font-bold text-foreground">
                              {exp.currency === 'INR' ? '₹' : '$'}
                              {Number(exp.amount).toLocaleString()}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              {exp.receipt_url && (
                                <a
                                  href={exp.receipt_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 rounded text-muted-foreground hover:text-foreground"
                                  title="View Receipt"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                              <button
                                onClick={() => {
                                  setSelectedExpense(exp);
                                  setIsExpenseModalOpen(true);
                                }}
                                className="p-1 rounded text-muted-foreground hover:text-foreground"
                                title="Edit Expense"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteExpense(exp.id, exp.expense_number)}
                                className="p-1 rounded text-muted-foreground hover:text-destructive"
                                title="Delete Expense"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right 1 col: Category Breakdown & Quick Actions */}
        <div className="space-y-4">
          <Card className="border-border/80">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <PieChart className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Category Breakdown</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Cost allocation across active departments
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {categoryBreakdown.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">
                  No expense records match current filters.
                </p>
              ) : (
                categoryBreakdown.map(item => {
                  const pct = stats.totalInr > 0 ? Math.round((item.inr / stats.totalInr) * 100) : 0;
                  return (
                    <div key={item.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground truncate pr-2">{item.name}</span>
                        <span className="font-mono text-muted-foreground shrink-0">
                          ₹{item.inr.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span>{item.count} items</span>
                        <span>{pct}% of total</span>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-muted/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Accounting Policy
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-2 leading-relaxed">
              <p>
                • <strong>Direct Project Costs</strong> are allocated directly against client gross margins.
              </p>
              <p>
                • <strong>Operating Overhead</strong> (hosting, subscriptions) is deducted from net operating profit.
              </p>
              <p>
                • Weekly commission payouts reduce the liability ledger and do not duplicate as operating expenses.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Expense Modal (Create / Edit) */}
      <ExpenseFormModal
        expense={selectedExpense}
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSaved={fetchData}
      />
    </div>
  );
}
