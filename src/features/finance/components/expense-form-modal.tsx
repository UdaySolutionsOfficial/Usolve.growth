'use client';

import React, { useState, useEffect } from 'react';
import { X, Receipt, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { ExpenseCategory, Client, BusinessExpense } from '@/types/database';

interface ExpenseFormModalProps {
  expense: BusinessExpense | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function ExpenseFormModal({
  expense,
  isOpen,
  onClose,
  onSaved,
}: ExpenseFormModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'cash' | 'other'>('bank_transfer');
  const [vendorName, setVendorName] = useState('');
  const [relatedClientId, setRelatedClientId] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    async function loadMeta() {
      if (!supabase) return;
      try {
        const { data: cats } = await supabase
          .from('expense_categories')
          .select('*')
          .eq('is_active', true)
          .order('display_order');

        const { data: clts } = await supabase
          .from('clients')
          .select('*')
          .order('client_name');

        setCategories(cats || []);
        setClients(clts || []);

        if (cats && cats.length > 0 && !categoryId) {
          setCategoryId(cats[0].id);
        }
      } catch (err: any) {
        console.error('Failed to load expense categories:', err);
      }
    }

    loadMeta();

    if (expense) {
      setTitle(expense.title);
      setDescription(expense.description || '');
      setCategoryId(expense.category_id);
      setAmount(String(expense.amount));
      setCurrency(expense.currency);
      setPaymentDate(expense.payment_date);
      setPaymentMethod(expense.payment_method);
      setVendorName(expense.vendor_name || '');
      setRelatedClientId(expense.related_client_id || '');
      setReceiptUrl(expense.receipt_url || '');
    } else {
      setTitle('');
      setDescription('');
      setAmount('');
      setCurrency('INR');
      setPaymentDate(new Date().toISOString().split('T')[0]);
      setPaymentMethod('bank_transfer');
      setVendorName('');
      setRelatedClientId('');
      setReceiptUrl('');
    }
    setFeedback(null);
  }, [isOpen, expense]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setFeedback({ type: 'error', message: 'Please enter a valid expense amount greater than zero.' });
      return;
    }

    if (!categoryId) {
      setFeedback({ type: 'error', message: 'Please select an expense category.' });
      return;
    }

    setIsSubmitting(true);    if (!supabase) return;
    try {
      if (expense) {
        const { error } = await supabase
          .from('business_expenses')
          .update({
            category_id: categoryId,
            title: title.trim(),
            description: description.trim() || null,
            amount: numAmount,
            currency,
            payment_date: paymentDate,
            payment_method: paymentMethod,
            vendor_name: vendorName.trim() || null,
            related_client_id: relatedClientId || null,
            receipt_url: receiptUrl.trim() || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', expense.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('business_expenses').insert({
          category_id: categoryId,
          title: title.trim(),
          description: description.trim() || null,
          amount: numAmount,
          currency,
          payment_date: paymentDate,
          payment_method: paymentMethod,
          vendor_name: vendorName.trim() || null,
          related_client_id: relatedClientId || null,
          receipt_url: receiptUrl.trim() || null,
          recorded_by: user.id,
        });

        if (error) throw error;
      }

      setFeedback({ type: 'success', message: 'Expense successfully recorded!' });
      setTimeout(() => {
        onSaved();
        onClose();
      }, 1000);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to record expense.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-base font-bold text-foreground">
                {expense ? 'Edit Expense Record' : 'Record Business Expense'}
              </h2>
              <p className="text-xs text-muted-foreground">Log operational costs, vendor invoices, or project disbursements</p>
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
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Expense Title *
            </label>
            <Input
              type="text"
              required
              placeholder="e.g. AWS Cloud Hosting Subscription (November)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Vendor / Service Provider
              </label>
              <Input
                type="text"
                placeholder="e.g. Amazon Web Services / GoDaddy"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Amount *
              </label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="e.g. 14999"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Currency *</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as any)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Payment Date *
              </label>
              <Input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Payment Method *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="bank_transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="upi">UPI</option>
                <option value="credit_card">Corporate Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="cash">Cash</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Related Client (Optional)
              </label>
              <select
                value={relatedClientId}
                onChange={(e) => setRelatedClientId(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">-- General Overhead --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.client_name} ({c.client_id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Invoice / Receipt URL
              </label>
              <Input
                type="url"
                placeholder="https://..."
                value={receiptUrl}
                onChange={(e) => setReceiptUrl(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Description / Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Monthly cloud server and storage bill."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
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
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Record Expense
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}