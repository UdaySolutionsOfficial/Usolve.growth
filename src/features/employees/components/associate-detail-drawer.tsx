'use client';

import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Globe,
  Briefcase,
  Calendar,
  Shield,
  Send,
  UserX,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { TeamMember, TeamMemberStatus } from '@/types/database';
import { formatDate } from '@/lib/utils/formatters';

interface AssociateDetailDrawerProps {
  member: TeamMember | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdated: () => void;
}

export function AssociateDetailDrawer({
  member,
  isOpen,
  onClose,
  onStatusUpdated,
}: AssociateDetailDrawerProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  if (!isOpen || !member) return null;

  const handleUpdateStatus = async (newStatus: TeamMemberStatus) => {
    setIsUpdating(true);
    setActionFeedback(null);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase
          .from('team_members')
          .update({
            account_status: newStatus,
            date_of_joining:
              newStatus === 'active' && !member.date_of_joining
                ? new Date().toISOString()
                : member.date_of_joining,
          })
          .eq('id', member.id);
      }
      setActionFeedback(`Account status updated to ${newStatus}.`);
      onStatusUpdated();
    } catch (err: any) {
      console.error('Failed to update status:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResendInvitation = async () => {
    setIsUpdating(true);
    setActionFeedback(null);
    try {
      const emailRes = await fetch('/api/email/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: member.full_name,
          candidateEmail: member.email,
          employeeId: member.employee_id,
          teamMemberId: member.id,
        }),
      });

      const emailData = await emailRes.json();

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.from('email_delivery_logs').insert({
          recipient_email: member.email,
          email_type: 'invitation_resend',
          subject: 'USolve Associate Account Invitation Resend',
          status: 'sent',
          metadata: {
            employee_id: member.employee_id,
          },
        });
      }

      if (emailData?.invitationLink) {
        setActionFeedback(
          `Onboarding invitation sent to ${member.email}. Setup Link: ${emailData.invitationLink}`
        );
      } else {
        setActionFeedback(`Onboarding invitation resent to ${member.email}.`);
      }
    } catch (err: any) {
      console.error('Failed to resend invitation:', err);
      setActionFeedback(`Failed to resend email: ${err.message || 'Network error'}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const statusBadges: Record<
    TeamMemberStatus,
    { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'secondary' }
  > = {
    invitation_pending: { label: 'Invitation Pending', variant: 'warning' },
    active: { label: 'Active', variant: 'success' },
    inactive: { label: 'Inactive', variant: 'secondary' },
    suspended: { label: 'Suspended', variant: 'destructive' },
  };

  const badge = statusBadges[member.account_status] || {
    label: member.account_status,
    variant: 'default',
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in-50">
      <div className="w-full max-w-md h-full bg-card border-l border-border shadow-elevated flex flex-col justify-between p-6 overflow-y-auto">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-border/60">
            <div>
              <span className="font-mono text-xs text-primary font-bold">{member.employee_id}</span>
              <h3 className="font-bold text-xl text-foreground">{member.full_name}</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {actionFeedback && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs">
              {actionFeedback}
            </div>
          )}

          {/* Details */}
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground">Account Status:</span>
              <Badge variant={badge.variant} className="text-xs">
                {badge.label}
              </Badge>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground">Work Email:</span>
              <span className="font-medium text-foreground">{member.email}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground">Contact Phone:</span>
              <span className="font-medium text-foreground">{member.phone}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground">Location / Country:</span>
              <span className="font-medium text-foreground">{member.country}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground">Engagement Model:</span>
              <span className="capitalize font-medium text-foreground">
                {member.engagement_model.replace('_', ' ')}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground">Participation Schedule:</span>
              <span className="capitalize font-medium text-foreground">
                {member.participation_preference.replace('_', ' ')}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground">Date of Joining:</span>
              <span className="font-mono text-foreground">
                {formatDate(member.date_of_joining) || 'Pending Activation'}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground">Record Created:</span>
              <span className="font-mono text-muted-foreground">{formatDate(member.created_at, true)}</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-6 border-t border-border/60 space-y-2">
          {member.account_status === 'invitation_pending' && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleResendInvitation}
              disabled={isUpdating}
              className="w-full gap-2 text-xs"
            >
              <Send className="h-3.5 w-3.5" />
              Resend Account Invitation Link
            </Button>
          )}

          {member.account_status === 'active' && (
            <div className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleUpdateStatus('suspended')}
                disabled={isUpdating}
                className="w-full gap-2 text-xs text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Suspend Associate Account
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleUpdateStatus('inactive')}
                disabled={isUpdating}
                className="w-full gap-2 text-xs"
              >
                <UserX className="h-3.5 w-3.5" />
                Deactivate Account
              </Button>
            </div>
          )}

          {(member.account_status === 'inactive' || member.account_status === 'suspended') && (
            <Button
              variant="default"
              size="sm"
              onClick={() => handleUpdateStatus('active')}
              disabled={isUpdating}
              className="w-full gap-2 text-xs bg-emerald-600 hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Reactivate Associate
            </Button>
          )}

          <Button variant="ghost" size="sm" onClick={onClose} className="w-full text-xs">
            Close Panel
          </Button>
        </div>
      </div>
    </div>
  );
}
