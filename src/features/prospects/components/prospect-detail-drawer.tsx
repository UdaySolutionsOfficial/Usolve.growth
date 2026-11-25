'use client';

import React, { useState } from 'react';
import {
  X,
  Target,
  Send,
  Calendar,
  Building2,
  Mail,
  Phone,
  MapPin,
  Clock,
  Layers,
  FileText,
  CheckCircle2,
  AlertCircle,
  Video,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Prospect } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';

interface ProspectDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  prospect: Prospect | null;
  onSuccess: () => void;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: 'default' | 'secondary' | 'success' | 'destructive' | 'outline' }
> = {
  draft: { label: 'Draft (Unsubmitted)', variant: 'secondary' },
  submitted: { label: 'Submitted to USolve', variant: 'default' },
  under_review: { label: 'Under Review', variant: 'outline' },
  contacting_client: { label: 'Contacting Client', variant: 'outline' },
  meeting_scheduled: { label: 'Meeting Scheduled', variant: 'outline' },
  proposal_in_progress: { label: 'Proposal in Progress', variant: 'outline' },
  negotiation: { label: 'Negotiation', variant: 'outline' },
  approved: { label: 'Client Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  lost: { label: 'Lost / Closed', variant: 'secondary' },
  duplicate: { label: 'Duplicate Entry', variant: 'destructive' },
};

export function ProspectDetailDrawer({
  isOpen,
  onClose,
  prospect,
  onSuccess,
}: ProspectDetailDrawerProps) {
  const { user } = useAuth();
  const [isForwarding, setIsForwarding] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  if (!isOpen || !prospect) return null;

  const statusInfo = STATUS_CONFIG[prospect.status] || {
    label: prospect.status,
    variant: 'outline',
  };

  const handleForwardNow = async () => {
    if (!user) return;
    setIsForwarding(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client unavailable.');

      const { data, error } = await supabase.rpc('submit_referral_transaction', {
        p_prospect_id: prospect.id,
        p_user_id: user.id,
      });

      if (error) throw error;
      if (data && !(data as any).success) {
        setActionError((data as any).error || 'Failed to forward referral.');
        return;
      }

      const refNum = (data as any)?.referral_number || 'USV-REF';
      setActionSuccess(`Referral officially forwarded to USolve! Referral ID: ${refNum}`);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      setActionError(err.message || 'An error occurred during forwarding.');
    } finally {
      setIsForwarding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md border-l border-border bg-card p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
          {/* Header */}
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">Prospect Overview</h2>
                  <div className="flex items-center gap-2 mt-0.5 font-mono text-[11px] text-muted-foreground">
                    <span>{prospect.prospect_number}</span>
                    {prospect.referral_number && (
                      <span className="font-semibold text-primary">
                        • {prospect.referral_number}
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

            {actionError && (
              <div className="mt-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}
            {actionSuccess && (
              <div className="mt-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{actionSuccess}</span>
              </div>
            )}

            {/* Status & Forward Notice */}
            <div className="mt-4 flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/60">
              <span className="text-xs text-muted-foreground font-medium">Referral Stage:</span>
              <Badge variant={statusInfo.variant} className="text-xs">
                {statusInfo.label}
              </Badge>
            </div>

            {/* Customer Details */}
            <div className="mt-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Client Information
              </h3>
              <div className="space-y-2 rounded-xl border border-border/60 bg-background/50 p-3.5 text-xs">
                <div className="font-bold text-foreground text-sm">{prospect.customer_name}</div>
                {prospect.company_name && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5 text-primary" />
                    <span>{prospect.company_name}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 text-primary" />
                  <span className="font-mono">{prospect.country_code} {prospect.phone}</span>
                </div>
                {prospect.email && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    <span>{prospect.email}</span>
                  </div>
                )}
                {(prospect.city || prospect.country) && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span>{[prospect.city, prospect.country].filter(Boolean).join(', ')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Requested Services */}
            <div className="mt-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Requested Services
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {prospect.services && prospect.services.length > 0 ? (
                  prospect.services.map((svc) => (
                    <Badge key={svc.id} variant="secondary" className="text-xs gap-1 py-1 px-2.5">
                      <Layers className="h-3 w-3 text-primary" />
                      {svc.name}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">General Service Inquiry</span>
                )}
              </div>
            </div>

            {/* Scope & Requirements */}
            <div className="mt-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Scope & Requirements
              </h3>
              <div className="rounded-xl border border-border/60 bg-background/50 p-3.5 text-xs space-y-2.5">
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
                    <span className="font-semibold text-muted-foreground">Estimated Budget Notes:</span>
                    <p className="text-foreground font-mono mt-0.5">{prospect.estimated_budget_range}</p>
                  </div>
                )}

                {prospect.preferred_contact_time && (
                  <div className="pt-2 border-t border-border/40">
                    <span className="font-semibold text-muted-foreground">Preferred Contact Time:</span>
                    <p className="text-foreground mt-0.5">{prospect.preferred_contact_time}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Scheduled Meetings (if booked) */}
            {prospect.meetings && prospect.meetings.length > 0 && (
              <div className="mt-5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  Scheduled Meetings
                </h3>
                {prospect.meetings.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl border border-primary/20 bg-primary/5 text-xs space-y-1.5"
                  >
                    <div className="font-semibold text-foreground flex items-center justify-between">
                      <span>{m.title}</span>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {m.meeting_mode.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground text-[11px]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{new Date(m.meeting_date).toLocaleString()} ({m.timezone})</span>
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
                          Join Meeting Link <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                    )}
                    {m.associate_visible_notes && (
                      <p className="text-muted-foreground text-[11px] pt-1">
                        {m.associate_visible_notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Referral Events Timeline */}
            {prospect.events && prospect.events.length > 0 && (
              <div className="mt-5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Referral Audit Trail
                </h3>
                <div className="space-y-2">
                  {prospect.events.map((evt) => (
                    <div
                      key={evt.id}
                      className="text-[11px] p-2.5 rounded-lg border border-border/50 bg-muted/20 space-y-0.5"
                    >
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="font-semibold capitalize text-foreground">
                          {evt.event_type.replace('_', ' ')}
                        </span>
                        <span>{new Date(evt.created_at).toLocaleDateString()}</span>
                      </div>
                      {evt.public_notes && (
                        <p className="text-muted-foreground">{evt.public_notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="pt-6 border-t border-border/60">
            {prospect.status === 'draft' ? (
              <Button
                onClick={handleForwardNow}
                disabled={isForwarding}
                className="w-full gap-2 shadow-sm"
              >
                <Send className="h-4 w-4" />
                {isForwarding ? 'Forwarding to USolve...' : 'Forward to USolve Now'}
              </Button>
            ) : (
              <div className="text-center text-[11px] text-muted-foreground">
                This referral is locked and managed under official review by USolve.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
