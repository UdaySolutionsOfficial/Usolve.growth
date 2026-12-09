'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  Layers,
  Send,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  User,
  DollarSign,
  Plus,
  Video,
  ExternalLink,
  Wallet,
  CreditCard,
  ArrowUpRight,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type { Prospect, ProspectStatus, CrmInternalNote, TeamMember } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { dispatchAssociateEmailEvent } from '@/lib/email/client-dispatch';
import { CrmMeetingModal } from '@/features/crm/components/crm-meeting-modal';
import { CrmApprovalModal } from '@/features/crm/components/crm-approval-modal';

interface CrmReferralDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  prospect: Prospect | null;
  onSuccess: () => void;
}

const CRM_STATUS_CHOICES: { value: ProspectStatus; label: string }[] = [
  { value: 'submitted', label: '1. New Submission' },
  { value: 'under_review', label: '2. Under Review' },
  { value: 'contacting_client', label: '3. Contacting Client' },
  { value: 'meeting_scheduled', label: '4. Meeting Scheduled' },
  { value: 'proposal_in_progress', label: '5. Proposal in Progress' },
  { value: 'negotiation', label: '6. Negotiation' },
  { value: 'approved', label: '7. Approved (Client Won)' },
  { value: 'rejected', label: 'Unqualified / Rejected' },
  { value: 'lost', label: 'Deal Lost' },
  { value: 'duplicate', label: 'Duplicate Entry' },
];

export function CrmReferralDetailModal({
  isOpen,
  onClose,
  prospect,
  onSuccess,
}: CrmReferralDetailModalProps) {
  const { user, profile } = useAuth();
  const [internalNotes, setInternalNotes] = useState<CrmInternalNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);

  // Financial, Referrer & Timeline Details State
  const [clientCommercial, setClientCommercial] = useState<any | null>(null);
  const [clientPayments, setClientPayments] = useState<any[]>([]);
  const [referrerMember, setReferrerMember] = useState<TeamMember | null>(null);
  const [timelineEvents, setTimelineEvents] = useState<any[]>([]);
  const [isLoadingFinancials, setIsLoadingFinancials] = useState(false);

  const fetchClientFinancialsAndReferrer = async () => {
    if (!prospect) return;
    setIsLoadingFinancials(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      // 1. Fetch linked client record if approved/converted
      const { data: client } = await supabase
        .from('clients')
        .select('*')
        .eq('original_prospect_id', prospect.id)
        .maybeSingle();

      if (client) {
        // Fetch commercials
        const { data: comm } = await supabase
          .from('client_commercials')
          .select('*')
          .eq('client_id', client.id)
          .maybeSingle();
        setClientCommercial(comm);

        // Fetch verified/recorded payments
        const { data: payments } = await supabase
          .from('client_payments')
          .select('*')
          .eq('client_id', client.id)
          .order('received_at', { ascending: false });
        setClientPayments(payments || []);
      } else {
        setClientCommercial(null);
        setClientPayments([]);
      }

      // 2. Fetch full referrer details
      if (prospect.referrer_id) {
        const { data: member } = await supabase
          .from('team_members')
          .select('*, role:roles(name, slug)')
          .eq('user_id', prospect.referrer_id)
          .maybeSingle();
        setReferrerMember(member);
      }

      // 3. Fetch all referral timeline events with full timestamps
      const { data: events } = await supabase
        .from('referral_events')
        .select('*')
        .eq('prospect_id', prospect.id)
        .order('created_at', { ascending: false });
      setTimelineEvents(events || []);
    } catch (err) {
      console.error('Failed to load lead financials/referrer:', err);
    } finally {
      setIsLoadingFinancials(false);
    }
  };

  useEffect(() => {
    if (isOpen && prospect) {
      fetchInternalNotes();
      fetchClientFinancialsAndReferrer();
    }
  }, [isOpen, prospect]);

  const fetchInternalNotes = async () => {
    if (!prospect) return;
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const { data } = await supabase
        .from('crm_internal_notes')
        .select('*')
        .eq('prospect_id', prospect.id)
        .order('created_at', { ascending: false });

      if (data) setInternalNotes(data as CrmInternalNote[]);
    } catch (err) {
      console.error('Failed to load internal notes:', err);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !prospect || !user) return;

    setIsAddingNote(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const authorName = profile?.full_name || user.email?.split('@')[0] || 'Admin';

      const { data, error } = await supabase
        .from('crm_internal_notes')
        .insert({
          prospect_id: prospect.id,
          author_id: user.id,
          author_name: authorName,
          note: newNote.trim(),
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setInternalNotes([data as CrmInternalNote, ...internalNotes]);
        setNewNote('');
      }
    } catch (err) {
      console.error('Failed to add internal note:', err);
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleStatusChange = async (newStatus: ProspectStatus) => {
    if (!prospect || !user) return;
    if (newStatus === 'approved') {
      setIsApprovalModalOpen(true);
      return;
    }

    setIsUpdatingStatus(true);
    setStatusMessage(null);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      // Update prospect status
      const { error } = await supabase
        .from('prospects')
        .update({
          status: newStatus,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id,
          updated_at: new Date().toISOString(),
        })
        .eq('id', prospect.id);

      if (error) throw error;

      // Log referral event
      await supabase.from('referral_events').insert({
        prospect_id: prospect.id,
        event_type: 'status_changed',
        previous_status: prospect.status,
        new_status: newStatus,
        actor_id: user.id,
        actor_role: 'admin',
        public_notes: `Stage updated to ${newStatus.replace('_', ' ')} by USolve management.`,
      });

      // Notify associate
      await supabase.from('notifications').insert({
        recipient_id: prospect.referrer_id,
        title: `Stage Update: ${prospect.customer_name}`,
        message: `Your referral for ${prospect.customer_name} is now in "${newStatus.replace('_', ' ')}" stage.`,
        type: 'referral_status',
        related_prospect_id: prospect.id,
      });

      if (newStatus === 'rejected') {
        void dispatchAssociateEmailEvent({
          eventType: 'client_rejected',
          associateId: prospect.referrer_id,
          associateName: prospect.referrer_name || undefined,
          clientName: prospect.company_name
            ? `${prospect.customer_name} (${prospect.company_name})`
            : prospect.customer_name,
          referralNumber: prospect.referral_number || prospect.prospect_number,
        });
      }

      setStatusMessage(`Status updated to ${newStatus.replace('_', ' ')}.`);
      onSuccess();
    } catch (err: any) {
      console.error('Failed to update stage:', err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (!isOpen || !prospect) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-foreground">{prospect.customer_name}</h2>
                {prospect.company_name && (
                  <span className="text-xs text-muted-foreground font-medium">
                    ({prospect.company_name})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5 font-mono text-[11px] text-muted-foreground">
                <span>Prospect: {prospect.prospect_number}</span>
                {prospect.referral_number && (
                  <span className="font-semibold text-primary">
                    • Referral: {prospect.referral_number}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {statusMessage && (
          <div className="mt-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2.5 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          {/* Left Column: Details & Attribution */}
          <div className="lg:col-span-7 space-y-4">
            {/* Quick Actions Row */}
            <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-muted/40 border border-border/60">
              <div className="flex-1 min-w-[200px]">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  Update Referral Stage:
                </label>
                <select
                  value={prospect.status}
                  onChange={(e) => handleStatusChange(e.target.value as ProspectStatus)}
                  disabled={isUpdatingStatus}
                  className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring font-medium"
                >
                  {CRM_STATUS_CHOICES.map((choice) => (
                    <option key={choice.value} value={choice.value}>
                      {choice.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsMeetingModalOpen(true)}
                  className="gap-1.5 text-xs h-8"
                >
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  Book Meeting
                </Button>
                {prospect.status !== 'approved' && (
                  <Button
                    size="sm"
                    onClick={() => setIsApprovalModalOpen(true)}
                    className="gap-1.5 text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve Client
                  </Button>
                )}
              </div>
            </div>

            {/* Financial Agreement & Settlement Overview Card */}
            {(clientCommercial || clientPayments.length > 0) && (
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                    <Wallet className="h-4 w-4" />
                    <span>Commercial Deal & Verified Collections</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-500/30 bg-emerald-500/10">
                    {clientCommercial?.agreed_project_amount
                      ? `${Math.min(100, Math.round(((clientPayments.filter(p => p.status === 'verified').reduce((s, p) => s + (Number(p.amount) || 0), 0)) / clientCommercial.agreed_project_amount) * 100))}% Collected`
                      : 'Client Commercial Active'}
                  </Badge>
                </div>

                {clientCommercial?.agreed_project_amount && (
                  <>
                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                      <div className="p-2.5 rounded-lg bg-background/80 border border-border/60">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Total Project Cost</span>
                        <span className="text-sm font-bold text-foreground">
                          {clientCommercial.currency === 'USD' ? '$' : '₹'}{clientCommercial.agreed_project_amount.toLocaleString()}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-semibold block">Verified Paid</span>
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {clientCommercial.currency === 'USD' ? '$' : '₹'}
                          {clientPayments.filter(p => p.status === 'verified').reduce((s, p) => s + (Number(p.amount) || 0), 0).toLocaleString()}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 uppercase font-semibold block">Outstanding Balance</span>
                        <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                          {clientCommercial.currency === 'USD' ? '$' : '₹'}
                          {Math.max(0, clientCommercial.agreed_project_amount - clientPayments.filter(p => p.status === 'verified').reduce((s, p) => s + (Number(p.amount) || 0), 0)).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
                          style={{
                            width: `${Math.min(100, Math.round(((clientPayments.filter(p => p.status === 'verified').reduce((s, p) => s + (Number(p.amount) || 0), 0)) / clientCommercial.agreed_project_amount) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Verified Payments Table */}
                {clientPayments.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                      Client Payment Transactions
                    </span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {clientPayments.map((p) => (
                        <div key={p.id} className="p-2 rounded-lg bg-background/80 border border-border/60 flex items-center justify-between text-[11px]">
                          <div>
                            <div className="font-semibold text-foreground flex items-center gap-1.5">
                              <span>{p.payment_number}</span>
                              <Badge variant="outline" className="text-[9px] uppercase font-mono py-0 h-4">
                                {p.payment_method}
                              </Badge>
                            </div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">
                              Ref: {p.transaction_reference} • {new Date(p.verified_at || p.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-foreground block">
                              {p.currency === 'USD' ? '$' : '₹'}{Number(p.amount).toLocaleString()}
                            </span>
                            <Badge variant={p.status === 'verified' ? 'success' : 'secondary'} className="text-[9px] py-0 px-1.5 h-3.5">
                              {p.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Associate Attribution Card */}
            <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5" />
                  Referral Source & Attribution
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Forwarded {prospect.forwarded_at ? new Date(prospect.forwarded_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Direct Acquisition'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shrink-0">
                    {(referrerMember?.full_name || prospect.referrer_name || 'GA').substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-foreground text-xs">
                        {referrerMember?.full_name || prospect.referrer_name || 'Direct / USolve Internal'}
                      </span>
                      {(referrerMember?.employee_id || prospect.referrer_employee_id) && (
                        <Badge variant="outline" className="font-mono text-[10px] py-0">
                          {referrerMember?.employee_id || prospect.referrer_employee_id}
                        </Badge>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-2 mt-0.5">
                      <span>{referrerMember?.email || 'Corporate Lead'}</span>
                      {referrerMember?.phone && (
                        <>
                          <span>•</span>
                          <span className="font-mono">{referrerMember.phone}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                {referrerMember && (
                  <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-500/30 bg-emerald-500/10 shrink-0">
                    {referrerMember.account_status || 'Active Associate'}
                  </Badge>
                )}
              </div>
            </div>

            {/* Client Contact Details */}
            <div className="rounded-xl border border-border/80 bg-background/50 p-4 space-y-2.5">
              <h3 className="font-bold text-foreground text-xs uppercase tracking-wider text-muted-foreground">
                Contact Information
              </h3>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="font-mono text-foreground">{prospect.country_code} {prospect.phone}</span>
                </div>
                {prospect.email && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate text-foreground">{prospect.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground col-span-2">
                  <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="text-foreground">
                    {[prospect.city, prospect.country].filter(Boolean).join(', ') || 'India'}
                  </span>
                </div>
              </div>
            </div>

            {/* Services Requested */}
            <div className="space-y-2">
              <h3 className="font-bold text-foreground text-xs uppercase tracking-wider text-muted-foreground">
                Requested Services
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {prospect.services && prospect.services.length > 0 ? (
                  prospect.services.map((svc) => (
                    <Badge key={svc.id} variant="secondary" className="gap-1 py-1 px-2.5 text-xs">
                      <Layers className="h-3.5 w-3.5 text-primary" />
                      {svc.name}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground">No specific services marked</span>
                )}
              </div>
            </div>

            {/* Scope & Objectives */}
            <div className="rounded-xl border border-border/80 bg-background/50 p-4 space-y-2.5">
              <h3 className="font-bold text-foreground text-xs uppercase tracking-wider text-muted-foreground">
                Project Scope & Client Requirements
              </h3>
              <p className="text-foreground leading-relaxed whitespace-pre-line">
                {prospect.requirement_description}
              </p>
              {prospect.business_objective && (
                <div className="pt-2 border-t border-border/40">
                  <span className="font-semibold text-muted-foreground">Business Objective:</span>
                  <p className="text-foreground mt-0.5">{prospect.business_objective}</p>
                </div>
              )}
              {prospect.estimated_budget_range && (
                <div className="pt-2 border-t border-border/40">
                  <span className="font-semibold text-muted-foreground">Client Budget Notes:</span>
                  <p className="text-foreground font-mono mt-0.5">{prospect.estimated_budget_range}</p>
                </div>
              )}
            </div>

            {/* Scheduled Meetings */}
            {prospect.meetings && prospect.meetings.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-foreground text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  Scheduled Client Meetings
                </h3>
                {prospect.meetings.map((m) => (
                  <div key={m.id} className="p-3 rounded-xl border border-primary/20 bg-primary/5 space-y-1">
                    <div className="flex items-center justify-between font-semibold text-foreground">
                      <span>{m.title}</span>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {m.meeting_mode.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {new Date(m.meeting_date).toLocaleString()} ({m.timezone})
                    </div>
                    {m.meeting_url && (
                      <div className="pt-1">
                        <a
                          href={m.meeting_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline text-[11px] font-semibold"
                        >
                          <Video className="h-3 w-3" />
                          Join Meeting <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Internal Admin Notes & Activity Audit */}
          <div className="lg:col-span-5 space-y-4">
            {/* Internal Admin Notes (STRICTLY ADMIN ONLY) */}
            <div className="rounded-xl border border-border/80 bg-background/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground text-xs uppercase tracking-wider text-muted-foreground">
                  Internal Notes (Admin Only)
                </h3>
                <Badge variant="secondary" className="text-[9px]">Confidential</Badge>
              </div>

              <form onSubmit={handleAddNote} className="space-y-2">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  rows={2}
                  placeholder="Add confidential notes on client budget, negotiations, or tech risks..."
                  className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={isAddingNote || !newNote.trim()}
                  className="w-full text-xs gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {isAddingNote ? 'Saving Note...' : 'Add Internal Note'}
                </Button>
              </form>

              <div className="space-y-2 pt-2 max-h-56 overflow-y-auto">
                {internalNotes.length === 0 ? (
                  <div className="text-[11px] text-muted-foreground text-center py-4">
                    No internal notes recorded yet.
                  </div>
                ) : (
                  internalNotes.map((note) => (
                    <div key={note.id} className="p-2.5 rounded-lg border border-border/60 bg-muted/20 space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span className="font-semibold text-foreground">{note.author_name}</span>
                        <span>{new Date(note.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-[11px] text-foreground leading-relaxed whitespace-pre-line">
                        {note.note}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Referral Audit Timeline with Detailed Timestamps */}
            <div className="rounded-xl border border-border/80 bg-background/50 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  Referral History Timeline
                </h3>
                <span className="text-[10px] text-muted-foreground">
                  {(timelineEvents.length > 0 ? timelineEvents : prospect.events || []).length} Milestones
                </span>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {(timelineEvents.length > 0 ? timelineEvents : prospect.events || []).length > 0 ? (
                  (timelineEvents.length > 0 ? timelineEvents : prospect.events || []).map((evt: any) => (
                    <div key={evt.id} className="text-[11px] p-2.5 rounded-lg border border-border/50 bg-muted/20 space-y-1">
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="font-semibold text-foreground capitalize flex items-center gap-1">
                          <Sparkles className="h-3 w-3 text-primary" />
                          {evt.event_type.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {new Date(evt.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </div>
                      {evt.previous_status && evt.new_status && (
                        <div className="text-[10px] text-muted-foreground flex items-center gap-1 pt-0.5">
                          <span className="font-mono capitalize">{evt.previous_status.replace(/_/g, ' ')}</span>
                          <span>&rarr;</span>
                          <span className="font-mono text-primary font-semibold capitalize">{evt.new_status.replace(/_/g, ' ')}</span>
                        </div>
                      )}
                      {evt.public_notes && (
                        <p className="text-muted-foreground text-[10px] leading-relaxed pt-0.5">{evt.public_notes}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-[11px] text-muted-foreground text-center py-4">
                    No timeline events recorded.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modals for Booking & Approval */}
        <CrmMeetingModal
          isOpen={isMeetingModalOpen}
          onClose={() => setIsMeetingModalOpen(false)}
          prospect={prospect}
          onSuccess={() => {
            onSuccess();
            onClose();
          }}
        />

        <CrmApprovalModal
          isOpen={isApprovalModalOpen}
          onClose={() => setIsApprovalModalOpen(false)}
          prospect={prospect}
          onSuccess={() => {
            onSuccess();
            onClose();
          }}
        />
      </div>
    </div>
  );
}
