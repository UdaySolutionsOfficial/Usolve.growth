'use client';

import React, { useState, useEffect } from 'react';
import { X, Target, Save, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Prospect, Service } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';

interface ProspectModalProps {
  isOpen: boolean;
  onClose: () => void;
  prospect?: Prospect | null;
  services: Service[];
  initialServiceSlug?: string | null;
  onSuccess: () => void;
}

export function ProspectModal({
  isOpen,
  onClose,
  prospect,
  services,
  initialServiceSlug,
  onSuccess,
}: ProspectModalProps) {
  const { user } = useAuth();
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [requirementDesc, setRequirementDesc] = useState('');
  const [businessObjective, setBusinessObjective] = useState('');
  const [preferredContactTime, setPreferredContactTime] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (prospect) {
      setCustomerName(prospect.customer_name);
      setCompanyName(prospect.company_name || '');
      setEmail(prospect.email || '');
      setPhone(prospect.phone);
      setCountryCode(prospect.country_code);
      setCountry(prospect.country);
      setCity(prospect.city || '');
      setSelectedServiceIds(prospect.services?.map((s) => s.id) || []);
      setRequirementDesc(prospect.requirement_description);
      setBusinessObjective(prospect.business_objective || '');
      setPreferredContactTime(prospect.preferred_contact_time || '');
      setBudgetRange(prospect.estimated_budget_range || '');
      setAdditionalNotes(prospect.additional_notes || '');
    } else {
      setCustomerName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setCountryCode('+91');
      setCountry('India');
      setCity('');
      setRequirementDesc('');
      setBusinessObjective('');
      setPreferredContactTime('');
      setBudgetRange('');
      setAdditionalNotes('');

      if (initialServiceSlug && services.length > 0) {
        const found = services.find((s) => s.slug === initialServiceSlug);
        if (found) setSelectedServiceIds([found.id]);
        else setSelectedServiceIds([]);
      } else {
        setSelectedServiceIds([]);
      }
    }
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [prospect, isOpen, initialServiceSlug, services]);

  const toggleService = (svcId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(svcId) ? prev.filter((id) => id !== svcId) : [...prev, svcId]
    );
  };

  const handleSave = async (shouldForward: boolean) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!customerName.trim() || !phone.trim() || !requirementDesc.trim()) {
      setErrorMsg('Please provide customer name, phone number, and project requirements.');
      return;
    }

    if (selectedServiceIds.length === 0) {
      setErrorMsg('Please select at least one service requested by the client.');
      return;
    }

    if (!user) {
      setErrorMsg('You must be signed in to submit prospects.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client not configured.');

      const cleanPhone = phone.replace(/\D/g, '');
      const cleanEmail = email.trim() ? email.trim().toLowerCase() : null;

      // 1. If forwarding right away, check duplicate first
      if (shouldForward) {
        const { data: dupCheck, error: dupError } = await supabase.rpc('check_prospect_duplicate', {
          p_phone: phone.trim(),
          p_email: cleanEmail,
        });

        if (dupError) throw dupError;
        if (dupCheck && (dupCheck as any).is_duplicate) {
          setErrorMsg((dupCheck as any).message || 'This client has already been registered with USolve. Please try a different prospect.');
          setIsSubmitting(false);
          return;
        }
      }

      // 2. Fetch associate team_member_id
      const { data: teamMember } = await supabase
        .from('team_members')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      const prospectPayload = {
        referrer_id: user.id,
        referrer_team_member_id: teamMember?.id || null,
        customer_name: customerName.trim(),
        company_name: companyName.trim() || null,
        email: cleanEmail,
        normalized_email: cleanEmail,
        phone: phone.trim(),
        normalized_phone: cleanPhone,
        country_code: countryCode.trim(),
        country: country.trim(),
        city: city.trim() || null,
        requirement_description: requirementDesc.trim(),
        business_objective: businessObjective.trim() || null,
        preferred_contact_time: preferredContactTime.trim() || null,
        estimated_budget_range: budgetRange.trim() || null,
        additional_notes: additionalNotes.trim() || null,
        status: 'draft' as const,
        updated_at: new Date().toISOString(),
      };

      let prospectId = prospect?.id;

      if (prospectId) {
        // Update existing draft
        const { error: updateErr } = await supabase
          .from('prospects')
          .update(prospectPayload)
          .eq('id', prospectId);
        if (updateErr) throw updateErr;
      } else {
        // Insert new draft
        const { data: newProspect, error: insertErr } = await supabase
          .from('prospects')
          .insert(prospectPayload)
          .select('id')
          .single();
        if (insertErr) throw insertErr;
        prospectId = newProspect.id;

        // Log initial created event
        await supabase.from('referral_events').insert({
          prospect_id: prospectId,
          event_type: 'draft_created',
          new_status: 'draft',
          actor_id: user.id,
          actor_role: 'associate',
          public_notes: 'Prospect draft initiated by associate.',
        });
      }

      // 3. Update prospect_services
      await supabase.from('prospect_services').delete().eq('prospect_id', prospectId);
      const serviceLinks = selectedServiceIds.map((sId) => ({
        prospect_id: prospectId!,
        service_id: sId,
      }));
      await supabase.from('prospect_services').insert(serviceLinks);

      // 4. Forward if requested
      if (shouldForward && prospectId) {
        const { data: forwardRes, error: forwardErr } = await supabase.rpc(
          'submit_referral_transaction',
          {
            p_prospect_id: prospectId,
            p_user_id: user.id,
          }
        );

        if (forwardErr) throw forwardErr;
        if (forwardRes && !(forwardRes as any).success) {
          setErrorMsg((forwardRes as any).error || 'Failed to forward referral.');
          setIsSubmitting(false);
          return;
        }

        const refNum = (forwardRes as any).referral_number || 'USV-REF';
        setSuccessMsg(`Referral officially forwarded to USolve! Referral ID: ${refNum}`);
      } else {
        setSuccessMsg('Prospect saved as draft. You can review and forward it anytime.');
      }

      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while saving the prospect.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {prospect ? 'Edit Prospect Lead' : 'Submit New Client Referral'}
              </h2>
              <p className="text-xs text-muted-foreground">
                Enter customer details and service requirements. Forwarded leads are verified by USolve.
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

        {errorMsg && (
          <div className="mt-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="mt-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={(e) => e.preventDefault()} className="mt-5 space-y-4 text-xs">
          {/* Customer Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              1. Customer Contact Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-foreground">Customer Full Name *</label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="mt-1 text-xs"
                  required
                />
              </div>
              <div>
                <label className="font-semibold text-foreground">Company / Business Name</label>
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Kumar Logistics Pvt Ltd"
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-foreground">Country Code *</label>
                <Input
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  placeholder="+91"
                  className="mt-1 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-foreground">Phone Number *</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="mt-1 text-xs font-mono"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-foreground">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@company.com"
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="font-semibold text-foreground">Country</label>
                <Input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India, United States, etc."
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="font-semibold text-foreground">City / Region</label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai, Bangalore, etc."
                  className="mt-1 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Requested Services */}
          <div className="space-y-2 pt-2 border-t border-border/60">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                2. Requested Services *
              </h3>
              <span className="text-[11px] text-muted-foreground">Select all that apply</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {services.map((svc) => {
                const isSelected = selectedServiceIds.includes(svc.id);
                return (
                  <button
                    type="button"
                    key={svc.id}
                    onClick={() => toggleService(svc.id)}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary font-semibold'
                        : 'border-border/80 bg-background hover:bg-muted/40 text-foreground'
                    }`}
                  >
                    <div className="text-[11px] truncate">{svc.name}</div>
                    <div className="text-[9px] text-muted-foreground capitalize mt-0.5">{svc.category}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Requirements & Objectives */}
          <div className="space-y-3 pt-2 border-t border-border/60">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              3. Project Scope & Client Requirements
            </h3>
            <div>
              <label className="font-semibold text-foreground">Project Requirements Description *</label>
              <textarea
                value={requirementDesc}
                onChange={(e) => setRequirementDesc(e.target.value)}
                rows={3}
                placeholder="What does the client need? e.g. Business website with product showcase and lead form."
                className="mt-1 w-full rounded-md border border-input bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-foreground">Business Objective</label>
                <Input
                  value={businessObjective}
                  onChange={(e) => setBusinessObjective(e.target.value)}
                  placeholder="e.g. Generate 50+ B2B leads monthly"
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="font-semibold text-foreground">Preferred Contact Time</label>
                <Input
                  value={preferredContactTime}
                  onChange={(e) => setPreferredContactTime(e.target.value)}
                  placeholder="e.g. Weekdays after 4 PM"
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-foreground">Estimated Client Budget (Optional)</label>
                <Input
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  placeholder="e.g. ₹30,000 - ₹50,000 or $800"
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="font-semibold text-foreground">Additional Notes</label>
                <Input
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Client met via LinkedIn / referral"
                  className="mt-1 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting} size="sm">
              Cancel
            </Button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSave(false)}
                disabled={isSubmitting}
                size="sm"
                className="flex-1 sm:flex-none gap-1.5"
              >
                <Save className="h-4 w-4" />
                Save as Draft
              </Button>
              <Button
                type="button"
                onClick={() => handleSave(true)}
                disabled={isSubmitting}
                size="sm"
                className="flex-1 sm:flex-none gap-1.5 shadow-sm"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? 'Submitting...' : 'Forward to USolve'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
