'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  Layers,
  DollarSign,
  FileText,
  Loader2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { Service, ProspectStatus } from '@/types/database';

interface AddDirectClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddDirectClientModal({
  isOpen,
  onClose,
  onSuccess,
}: AddDirectClientModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [scopeDescription, setScopeDescription] = useState('');
  const [agreedBudget, setAgreedBudget] = useState('');
  const [initialStage, setInitialStage] = useState<ProspectStatus>('approved');

  const [availableServices, setAvailableServices] = useState<Service[]>([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !supabase) return;

    const fetchServices = async () => {
      try {
        const { data } = await supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('name');
        if (data) setAvailableServices(data);
      } catch (err) {
        console.error('Failed to load services:', err);
      }
    };

    fetchServices();

    // Reset form
    setCustomerName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setCity('');
    setScopeDescription('');
    setAgreedBudget('');
    setSelectedServiceIds([]);
    setInitialStage('approved');
    setError(null);
  }, [isOpen, supabase]);

  if (!isOpen) return null;

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;

    if (!customerName.trim()) {
      setError('Client or contact name is required.');
      return;
    }
    if (!companyName.trim()) {
      setError('Company or business name is required.');
      return;
    }
    if (!phone.trim()) {
      setError('Contact phone number is required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const year = new Date().getFullYear();

      // 1. Generate sequential numbers for direct client
      const { count: prospectCount } = await supabase
        .from('prospects')
        .select('id', { count: 'exact', head: true });
      const seqStr = ((prospectCount || 0) + 1).toString().padStart(6, '0');
      const prospectNumber = `USV-LEAD-${year}-${seqStr}`;
      const referralNumber = `USV-DIR-${year}-${seqStr}`;

      // 2. Insert into prospects as direct acquisition
      const { data: newProspect, error: prospectErr } = await supabase
        .from('prospects')
        .insert({
          prospect_number: prospectNumber,
          referral_number: referralNumber,
          customer_name: customerName.trim(),
          company_name: companyName.trim(),
          email: email.trim() || null,
          country_code: countryCode,
          phone: phone.trim(),
          normalized_phone: phone.trim().replace(/\D/g, ''),
          city: city.trim() || null,
          country: country.trim() || 'India',
          requirement_description: scopeDescription.trim() || 'Direct client acquisition by USolve Operations.',
          estimated_budget_range: agreedBudget.trim() ? `INR ${agreedBudget.trim()}` : null,
          referrer_id: user.id, // Direct client registered by Admin
          referrer_team_member_id: null,
          referrer_name: 'Direct Acquisition (USolve)',
          is_forwarded: true,
          forwarded_at: new Date().toISOString(),
          status: initialStage,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (prospectErr) throw prospectErr;

      // 3. Link services
      if (selectedServiceIds.length > 0 && newProspect) {
        const serviceLinks = selectedServiceIds.map((sId) => ({
          prospect_id: newProspect.id,
          service_id: sId,
        }));
        await supabase.from('prospect_services').insert(serviceLinks);
      }

      // 4. Log event in timeline
      if (newProspect) {
        await supabase.from('referral_events').insert({
          prospect_id: newProspect.id,
          event_type: 'direct_client_created',
          new_status: initialStage,
          actor_id: user.id,
          actor_role: 'admin',
          public_notes: `Direct client ${companyName.trim()} registered directly into USolve CRM.`,
        });
      }

      // 5. If marked as Approved (Client Won), also create official client & commercial records
      if (initialStage === 'approved' && newProspect) {
        const { count: clientCount } = await supabase
          .from('clients')
          .select('id', { count: 'exact', head: true });
        const clientSeq = ((clientCount || 0) + 1).toString().padStart(6, '0');
        const clientIdStr = `USV-CL-${year}-${clientSeq}`;

        const { data: newClient, error: clientErr } = await supabase
          .from('clients')
          .insert({
            client_id: clientIdStr,
            original_prospect_id: newProspect.id,
            referrer_id: null,
            referrer_team_member_id: null,
            client_name: customerName.trim(),
            company_name: companyName.trim(),
            email: email.trim() || `${customerName.toLowerCase().replace(/\s+/g, '')}@example.com`,
            phone: phone.trim(),
            normalized_phone: phone.trim().replace(/\D/g, ''),
            country: country.trim() || 'India',
            city: city.trim() || null,
            status: 'active',
            approved_at: new Date().toISOString(),
            approved_by: user.id,
          })
          .select()
          .single();

        if (clientErr) throw clientErr;

        if (newClient && agreedBudget.trim()) {
          const budgetNum = parseFloat(agreedBudget.replace(/[^0-9.]/g, '')) || 0;
          await supabase.from('client_commercials').insert({
            client_id: newClient.id,
            currency: 'INR',
            agreed_project_amount: budgetNum,
            confidential_notes: 'Direct client commercial contract value registered at inception.',
          });
        }
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Failed to create direct client:', err);
      setError(err?.message || 'Failed to register client.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Add Direct Client to CRM</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Register corporate clients sourced directly by USolve without associate referral attribution.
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

        {error && (
          <div className="mt-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          {/* Client & Company */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Client / Contact Name *</label>
              <Input
                placeholder="e.g. Ramesh Kumar"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Company / Enterprise Name *</label>
              <Input
                placeholder="e.g. Acme Tech Solutions"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-1">
              <label className="font-semibold text-foreground">Phone Number *</label>
              <div className="flex gap-1.5">
                <span className="h-9 px-2.5 rounded-md border border-input bg-muted/40 flex items-center text-xs font-mono">
                  {countryCode}
                </span>
                <Input
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Email Address</label>
              <Input
                type="email"
                placeholder="client@acme.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Location & Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-foreground">City</label>
              <Input
                placeholder="e.g. Hyderabad"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Country</label>
              <Input
                placeholder="India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Contract Budget (INR ₹)</label>
              <Input
                type="number"
                placeholder="e.g. 250000"
                value={agreedBudget}
                onChange={(e) => setAgreedBudget(e.target.value)}
              />
            </div>
          </div>

          {/* Initial CRM Stage */}
          <div className="space-y-1.5 p-3 rounded-xl border border-primary/20 bg-primary/5">
            <label className="font-semibold text-foreground block">Initial Pipeline Stage</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setInitialStage('approved')}
                className={`p-2.5 rounded-lg border text-left transition-colors flex items-center justify-between ${
                  initialStage === 'approved'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold shadow-sm'
                    : 'border-border/60 bg-background text-muted-foreground hover:bg-muted/30'
                }`}
              >
                <div>
                  <div className="font-bold text-xs">Approved (Client Won)</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    Ready for client payments & project management
                  </div>
                </div>
                {initialStage === 'approved' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              </button>

              <button
                type="button"
                onClick={() => setInitialStage('under_review')}
                className={`p-2.5 rounded-lg border text-left transition-colors flex items-center justify-between ${
                  initialStage === 'under_review'
                    ? 'border-primary bg-primary/10 text-primary font-semibold shadow-sm'
                    : 'border-border/60 bg-background text-muted-foreground hover:bg-muted/30'
                }`}
              >
                <div>
                  <div className="font-bold text-xs">Under Review / Negotiation</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    Active lead in qualification & discovery call stage
                  </div>
                </div>
                {initialStage === 'under_review' && <CheckCircle2 className="h-4 w-4 text-primary" />}
              </button>
            </div>
          </div>

          {/* Requested Services */}
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground block">
              Requested Services ({selectedServiceIds.length} selected)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {availableServices.map((svc) => {
                const isSelected = selectedServiceIds.includes(svc.id);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => toggleService(svc.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                        : 'border-border/80 bg-background text-muted-foreground hover:bg-muted/50'
                    }`}
                  >
                    <Layers className="h-3 w-3" />
                    <span>{svc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Project Scope Description */}
          <div className="space-y-1">
            <label className="font-semibold text-foreground">Project Scope & Client Requirements</label>
            <textarea
              rows={3}
              placeholder="Describe the scope of work, deliverables, and specific tech stack or marketing targets..."
              value={scopeDescription}
              onChange={(e) => setScopeDescription(e.target.value)}
              className="w-full rounded-md border border-input bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 font-semibold">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Registering Client...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Register Direct Client</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
