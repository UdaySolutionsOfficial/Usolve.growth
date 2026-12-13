'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
  CreditCard,
  QrCode,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { TeamMember, TeamMemberStatus, AssociatePayoutMethod } from '@/types/database';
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

  // Payout methods state
  const [payoutMethods, setPayoutMethods] = useState<AssociatePayoutMethod[]>([]);
  const [isLoadingPayout, setIsLoadingPayout] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [visibleAccountIds, setVisibleAccountIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [offboardPrompt, setOffboardPrompt] = useState<{
    message: string;
    clientsCount: number;
    commissionsCount: number;
    payoutsCount: number;
  } | null>(null);

  const toggleAccountVisibility = (id: string) => {
    setVisibleAccountIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    if (!isOpen || !member) return;
    let isMounted = true;

    const loadPayoutMethods = async () => {
      setIsLoadingPayout(true);
      try {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) return;

        let targetUserId = member.user_id;
        if (!targetUserId && member.email) {
          const { data: tm } = await supabase
            .from('team_members')
            .select('user_id')
            .eq('email', member.email)
            .maybeSingle();
          if (tm?.user_id) targetUserId = tm.user_id;
        }

        if (targetUserId) {
          const { data, error } = await supabase
            .from('associate_payout_methods')
            .select('*')
            .eq('associate_id', targetUserId)
            .order('is_primary', { ascending: false });

          if (!error && data && isMounted) {
            setPayoutMethods(data as AssociatePayoutMethod[]);
          }
        } else {
          if (isMounted) setPayoutMethods([]);
        }
      } catch (err) {
        console.error('Failed to load payout methods for associate:', err);
      } finally {
        if (isMounted) setIsLoadingPayout(false);
      }
    };

    loadPayoutMethods();
    setConfirmDeleteOpen(false);
    setOffboardPrompt(null);
    setActionFeedback(null);
    return () => {
      isMounted = false;
    };
  }, [isOpen, member]);

  const handleCopyField = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(id);
    setTimeout(() => setCopiedField(null), 2000);
  };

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

  const handleDeleteAssociate = async (mode: 'delete' | 'offboard') => {
    setIsUpdating(true);
    setActionFeedback(null);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client unavailable.');

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Admin session expired. Please sign in again.');
      }

      const res = await fetch('/api/admin/delete-associate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          teamMemberId: member.id,
          mode,
        }),
      });

      const data = await res.json();

      if (res.status === 409 && data?.requiresOffboard) {
        setOffboardPrompt({
          message: data.error,
          clientsCount: data.clientsCount || 0,
          commissionsCount: data.commissionsCount || 0,
          payoutsCount: data.payoutsCount || 0,
        });
        return;
      }

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to delete associate.');
      }

      setActionFeedback(data?.message || 'Associate removed.');
      setConfirmDeleteOpen(false);
      setOffboardPrompt(null);
      onStatusUpdated();
      onClose();
    } catch (err: any) {
      setActionFeedback(`Action failed: ${err.message || 'Unknown error'}`);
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

          {/* Payout & Settlement Information */}
          <div className="pt-4 border-t border-border/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-primary" /> Payout & Settlement Account
              </span>
              {payoutMethods.length > 0 && (
                <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
                  {payoutMethods.length} Linked
                </Badge>
              )}
            </div>

            {isLoadingPayout ? (
              <div className="p-4 rounded-xl border border-border/60 bg-muted/20 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Loading settlement details...</span>
              </div>
            ) : payoutMethods.length === 0 ? (
              <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>No Payout Account Linked</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-700/80 dark:text-amber-300/80">
                  Associate has not configured their UPI ID or Bank account yet. Weekly settlements cannot be disbursed until their account details are submitted in the Associate Portal.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {payoutMethods.map((pm) => (
                  <div
                    key={pm.id}
                    className={`p-3 rounded-xl border text-xs space-y-2 ${
                      pm.is_primary
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-border/60 bg-muted/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-semibold text-foreground">
                        {pm.method_type === 'upi' ? (
                          <>
                            <QrCode className="h-4 w-4 text-indigo-500 shrink-0" />
                            <span>UPI Direct Transfer</span>
                          </>
                        ) : (
                          <>
                            <CreditCard className="h-4 w-4 text-emerald-500 shrink-0" />
                            <span>{pm.bank_name || 'Bank Transfer'}</span>
                          </>
                        )}
                      </div>
                      {pm.is_primary && (
                        <Badge variant="success" className="text-[9px] py-0 px-1.5">
                          Primary Payout
                        </Badge>
                      )}
                    </div>

                    {pm.method_type === 'upi' ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between bg-background/80 p-2 rounded-lg border border-border/40 font-mono">
                          <span className="text-foreground font-bold">{pm.upi_id}</span>
                          <button
                            onClick={() => handleCopyField(pm.upi_id || '', `upi-${pm.id}`)}
                            className="text-muted-foreground hover:text-foreground p-1 transition-colors"
                            title="Copy UPI ID"
                          >
                            {copiedField === `upi-${pm.id}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        <div className="text-[11px] text-muted-foreground px-1">
                          Beneficiary: <strong className="text-foreground">{pm.account_holder_name}</strong>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5 bg-background/80 p-2.5 rounded-lg border border-border/40">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground text-[11px]">Bank:</span>
                          <span className="font-semibold text-foreground">{pm.bank_name}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground text-[11px]">Account No:</span>
                          <div className="flex items-center gap-1.5 font-mono font-bold text-foreground">
                            <span>
                              {visibleAccountIds[pm.id] && pm.account_number
                                ? pm.account_number
                                : pm.masked_account_number || (pm.account_number ? `•••• •••• ${pm.account_number.slice(-4)}` : '••••')}
                            </span>
                            {pm.account_number && (
                              <button
                                type="button"
                                onClick={() => toggleAccountVisibility(pm.id)}
                                className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                                title={visibleAccountIds[pm.id] ? 'Hide Account Number' : 'View Full Account Number'}
                              >
                                {visibleAccountIds[pm.id] ? (
                                  <EyeOff className="h-3.5 w-3.5 text-primary" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCopyField(pm.account_number || pm.masked_account_number || '', `acc-${pm.id}`)}
                              className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                              title="Copy Full Account Number"
                            >
                              {copiedField === `acc-${pm.id}` ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground text-[11px]">IFSC Code:</span>
                          <div className="flex items-center gap-1 font-mono font-bold text-foreground">
                            <span>{pm.ifsc_code}</span>
                            <button
                              onClick={() => handleCopyField(pm.ifsc_code || '', `ifsc-${pm.id}`)}
                              className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                              title="Copy IFSC"
                            >
                              {copiedField === `ifsc-${pm.id}` ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t border-border/40 text-[11px]">
                          <span className="text-muted-foreground">Beneficiary Name:</span>
                          <span className="font-medium text-foreground">{pm.account_holder_name}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                <div className="pt-1">
                  <Link
                    href="/admin/finance/payouts"
                    className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-primary hover:underline p-1"
                  >
                    <span>View in Weekly Settlement Ledger</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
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

          {!confirmDeleteOpen && !offboardPrompt && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmDeleteOpen(true)}
              disabled={isUpdating}
              className="w-full gap-2 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete / Offboard Associate
            </Button>
          )}

          {confirmDeleteOpen && !offboardPrompt && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 space-y-2 text-xs">
              <p className="font-semibold text-destructive">
                Delete {member.full_name} permanently?
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Removes their portal access, chats, unapproved prospects, and login account. If they have referred clients or payouts, we will preserve those records and offer safe offboarding instead.
              </p>
              <div className="flex gap-2 pt-1">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteAssociate('delete')}
                  disabled={isUpdating}
                  className="flex-1 text-xs"
                >
                  {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Confirm Delete'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDeleteOpen(false)}
                  disabled={isUpdating}
                  className="text-xs"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {offboardPrompt && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-2 text-xs">
              <p className="font-semibold text-amber-700 dark:text-amber-300">
                Protected Client & Financial Records Found
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {offboardPrompt.message}
              </p>
              <div className="flex gap-2 pt-1">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteAssociate('offboard')}
                  disabled={isUpdating}
                  className="flex-1 text-xs"
                >
                  {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Offboard & Revoke Access'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setOffboardPrompt(null);
                    setConfirmDeleteOpen(false);
                  }}
                  disabled={isUpdating}
                  className="text-xs"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          <Button variant="ghost" size="sm" onClick={onClose} className="w-full text-xs">
            Close Panel
          </Button>
        </div>
      </div>
    </div>
  );
}
