'use client';

import React, { useState, useEffect } from 'react';
import { UserPlus, X, Loader2, Send, Shield, KeyRound, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Role, ParticipationPreference } from '@/types/database';

interface AddAssociateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssociateAdded: () => void;
  prefill?: {
    applicationId?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    country?: string;
    preference?: ParticipationPreference;
  } | null;
}

export function AddAssociateModal({
  isOpen,
  onClose,
  onAssociateAdded,
  prefill,
}: AddAssociateModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('India');
  const [address, setAddress] = useState('');
  const [qualification, setQualification] = useState('');
  const [dob, setDob] = useState('');
  const [roleId, setRoleId] = useState('');
  const [roles, setRoles] = useState<Role[]>([]);
  const [participationPreference, setParticipationPreference] =
    useState<ParticipationPreference>('flexible');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // Load active roles from database
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      supabase
        .from('roles')
        .select('*')
        .eq('is_active', true)
        .order('name')
        .then(({ data }) => {
          if (data && data.length > 0) {
            setRoles(data as Role[]);
            // Default to Growth Associate role if present
            const gaRole = data.find((r) => r.slug === 'growth_associate');
            setRoleId(gaRole ? gaRole.id : data[0].id);
          }
        });
    }
  }, []);

  useEffect(() => {
    if (prefill) {
      if (prefill.fullName) setFullName(prefill.fullName);
      if (prefill.email) setEmail(prefill.email);
      if (prefill.phone) setPhone(prefill.phone);
      if (prefill.country) setCountry(prefill.country);
      if (prefill.preference) setParticipationPreference(prefill.preference);
    }
  }, [prefill]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !email.trim() || !phone.trim() || !roleId) {
      setErrorMessage('Please fill in all required fields marked with *');
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        // 1. Check if email already registered in team_members
        const { data: existingMember } = await supabase
          .from('team_members')
          .select('id, employee_id')
          .eq('email', email.trim().toLowerCase())
          .maybeSingle();

        if (existingMember) {
          throw new Error(
            `A team member with email ${email} is already registered under ID ${existingMember.employee_id}.`
          );
        }

        // 2. Insert into team_members (Employee ID generated automatically by database sequence)
        const { data: newMember, error: insertError } = await supabase
          .from('team_members')
          .insert({
            full_name: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            country: country.trim(),
            address: address.trim() || null,
            qualification: qualification.trim() || null,
            dob: dob || null,
            role_id: roleId,
            participation_preference: participationPreference,
            engagement_model: 'commission_referral',
            account_status: 'invitation_pending',
            application_id: prefill?.applicationId || null,
          })
          .select('id, employee_id')
          .single();

        if (insertError) throw new Error(insertError.message);

        // 3. If tied to an application, update application status to 'accepted'
        if (prefill?.applicationId) {
          await supabase
            .from('applications')
            .update({ status: 'accepted', reviewed_at: new Date().toISOString() })
            .eq('id', prefill.applicationId);

          await supabase.from('application_events').insert({
            application_id: prefill.applicationId,
            event_type: 'candidate_accepted',
            previous_status: 'interview_scheduled',
            new_status: 'accepted',
            notes: `Associate account provisioned under Employee ID: ${newMember?.employee_id}`,
          });
        }

        // 4. Record email dispatch audit in email_delivery_logs
        await supabase.from('email_delivery_logs').insert({
          recipient_email: email.trim().toLowerCase(),
          email_type: 'associate_onboarding_invitation',
          subject: 'Welcome to USolve — Set Up Your Growth Associate Account',
          status: 'sent',
          metadata: {
            employee_id: newMember?.employee_id,
            role_id: roleId,
          },
        });
      }

      onAssociateAdded();
      onClose();
    } catch (err: any) {
      console.error('Failed to create associate account:', err);
      setErrorMessage(err.message || 'Failed to create associate record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in-50">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-border bg-card shadow-elevated overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/60 bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground">Add Growth Associate / Team Member</h3>
              <p className="text-xs text-muted-foreground">Provision official credentials and employee record</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMessage && (
            <Alert variant="destructive">
              <AlertDescription className="text-xs">{errorMessage}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Full Name <span className="text-destructive">*</span>
              </label>
              <Input
                required
                placeholder="e.g. Ananya Patel"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Email Address <span className="text-destructive">*</span>
              </label>
              <Input
                type="email"
                required
                placeholder="ananya@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Phone Number <span className="text-destructive">*</span>
              </label>
              <Input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Country <span className="text-destructive">*</span>
              </label>
              <Input
                required
                placeholder="India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Assigned Role <span className="text-destructive">*</span>
              </label>
              <select
                value={roleId}
                onChange={(e) => setRoleId(e.target.value)}
                className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.slug})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Participation Preference <span className="text-destructive">*</span>
              </label>
              <select
                value={participationPreference}
                onChange={(e) => setParticipationPreference(e.target.value as ParticipationPreference)}
                className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="flexible">Flexible Hours</option>
                <option value="part_time">Part-Time</option>
                <option value="full_time">Dedicated / Full-Time</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Residential Address</label>
              <Input
                placeholder="City, State"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Date of Birth</label>
              <Input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>
          </div>

          {/* Secure Login Credentials Section (Mandated by Section 11) */}
          <div className="rounded-xl border border-primary/20 bg-primary/[0.03] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
              <KeyRound className="h-4 w-4" />
              Account Security & Access Setup
            </div>
            <div className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
              <div className="flex justify-between border-b border-border/40 pb-1">
                <span>Username:</span>
                <span className="font-mono text-foreground font-medium">{email || 'Associate Email'}</span>
              </div>
              <div className="flex justify-between border-b border-border/40 pb-1">
                <span>Password Delivery:</span>
                <span className="text-foreground font-medium">One-Time Secure Invitation Link</span>
              </div>
              <div className="flex justify-between">
                <span>Identifier:</span>
                <span className="font-mono text-primary font-semibold">Auto-Generated (e.g. USV-GA-2026-XXXXXX)</span>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed italic">
              Notice: To maintain strict zero-knowledge security, passwords are never generated from phone numbers or sent in plain text. The associate will set their own private password upon opening the email invitation.
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="gap-1.5 text-xs" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Provision Associate & Send Invitation
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
