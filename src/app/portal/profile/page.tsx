'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  Shield,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle2,
  Edit2,
  Send,
  AlertCircle,
  Clock,
  RefreshCw,
  Camera,
  X,
  CreditCard,
  Plus,
  Trash2,
  Copy,
  Check,
  Banknote,
  QrCode,
  Eye,
  EyeOff,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils/formatters';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { TeamMember, ProfileChangeRequest, AssociatePayoutMethod } from '@/types/database';
import { PayoutMethodModal } from '@/features/earnings/components/payout-method-modal';

export default function AssociateProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [teamMember, setTeamMember] = useState<TeamMember | null>(null);
  const [changeRequests, setChangeRequests] = useState<ProfileChangeRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Editable fields
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Request change modal
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [reqFullName, setReqFullName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqReason, setReqReason] = useState('');
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);
  const [reqMsg, setReqMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Payout & Banking state
  const [payoutMethods, setPayoutMethods] = useState<AssociatePayoutMethod[]>([]);
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [selectedPayoutMethod, setSelectedPayoutMethod] = useState<AssociatePayoutMethod | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleAccountIds, setVisibleAccountIds] = useState<Record<string, boolean>>({});

  const toggleAccountVisibility = (id: string) => {
    setVisibleAccountIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fetchData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const [memberRes, reqsRes, payoutRes] = await Promise.all([
        supabase
          .from('team_members')
          .select('*, role:roles(*)')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('profile_change_requests')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('associate_payout_methods')
          .select('*')
          .eq('associate_id', user.id)
          .order('is_primary', { ascending: false }),
      ]);

      if (memberRes.data) {
        const tm = memberRes.data as TeamMember;
        setTeamMember(tm);
        setPhone(tm.phone || '');
        setAddress(tm.address || '');
      }

      if (profile) {
        setAvatarUrl(profile.avatar_url || '');
      }

      if (reqsRes.data) {
        setChangeRequests(reqsRes.data as ProfileChangeRequest[]);
      }

      if (payoutRes.data) {
        setPayoutMethods(payoutRes.data as AssociatePayoutMethod[]);
      }
    } catch (err) {
      console.error('Failed to load profile data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user, profile]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSetPrimary = async (methodId: string) => {
    if (!user) return;
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      await supabase
        .from('associate_payout_methods')
        .update({ is_primary: false })
        .eq('associate_id', user.id);
      await supabase
        .from('associate_payout_methods')
        .update({ is_primary: true })
        .eq('id', methodId);
      await fetchData();
    } catch (err) {
      console.error('Failed to set primary payout method:', err);
    }
  };

  const handleDeleteMethod = async (methodId: string) => {
    if (!confirm('Are you sure you want to remove this payout method?')) return;
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      await supabase
        .from('associate_payout_methods')
        .delete()
        .eq('id', methodId);
      await fetchData();
    } catch (err) {
      console.error('Failed to delete payout method:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsUpdating(true);
    setUpdateMsg(null);

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client unavailable.');

      // Update team_members
      if (teamMember) {
        const { error: tmErr } = await supabase
          .from('team_members')
          .update({
            phone: phone.trim(),
            address: address.trim() || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', teamMember.id);
        if (tmErr) throw tmErr;
      }

      // Update profiles
      const { error: profErr } = await supabase
        .from('profiles')
        .update({
          avatar_url: avatarUrl.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);
      if (profErr) throw profErr;

      await refreshProfile();
      setUpdateMsg({ text: 'Contact details updated successfully.', type: 'success' });
    } catch (err: any) {
      setUpdateMsg({ text: err.message || 'Failed to update contact details.', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reqReason.trim()) return;
    setIsSubmittingReq(true);
    setReqMsg(null);

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client unavailable.');

      const { data, error } = await supabase
        .from('profile_change_requests')
        .insert({
          user_id: user.id,
          requested_full_name: reqFullName.trim() || null,
          requested_email: reqEmail.trim() ? reqEmail.trim().toLowerCase() : null,
          reason: reqReason.trim(),
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setChangeRequests([data as ProfileChangeRequest, ...changeRequests]);
        setReqMsg({ text: 'Correction request submitted for administrator review.', type: 'success' });
        setTimeout(() => {
          setIsRequestModalOpen(false);
          setReqFullName('');
          setReqEmail('');
          setReqReason('');
          setReqMsg(null);
        }, 1200);
      }
    } catch (err: any) {
      setReqMsg({ text: err.message || 'Failed to submit change request.', type: 'error' });
    } finally {
      setIsSubmittingReq(false);
    }
  };

  const displayName = profile?.full_name || teamMember?.full_name || 'USolve Growth Associate';
  const employeeId = teamMember?.employee_id || 'USV-GA-ACTIVE';
  const joiningDate = teamMember?.date_of_joining ? new Date(teamMember.date_of_joining).toLocaleDateString() : 'Active Member';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Associate Profile & Credentials"
        description="View your official employee credentials, update contact information, and review account standing."
        breadcrumbs={[
          { label: 'Portal', href: '/portal' },
          { label: 'My Profile' },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Official Credential Card */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-border/80">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto relative mb-2">
                <Avatar
                  src={avatarUrl || profile?.avatar_url}
                  fallback={getInitials(displayName)}
                  className="h-24 w-24 text-xl font-bold bg-primary/10 text-primary border-2 border-primary/20 mx-auto shadow-sm"
                />
              </div>
              <CardTitle className="text-lg font-bold text-foreground">{displayName}</CardTitle>
              <CardDescription className="text-xs text-muted-foreground">{user?.email}</CardDescription>
              <div className="flex items-center justify-center gap-2 pt-2">
                <Badge variant="outline" className="font-mono text-xs font-semibold text-primary">
                  {employeeId}
                </Badge>
                <Badge variant="success" className="text-[10px] capitalize">
                  {teamMember?.account_status || 'Active'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4 border-t border-border/60 space-y-3 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-primary" /> Role
                </span>
                <span className="font-semibold text-foreground">USolve Growth Associate</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary" /> Joining Date
                </span>
                <span className="font-mono text-foreground">{joiningDate}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-primary" /> Arrangement
                </span>
                <span className="capitalize text-foreground font-medium">
                  {teamMember?.participation_preference || 'Flexible'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" /> Jurisdiction
                </span>
                <span className="text-foreground">{teamMember?.country || 'India'}</span>
              </div>

              <div className="pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRequestModalOpen(true)}
                  className="w-full text-xs gap-1.5"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Request Name or Email Correction
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Pending Identity Change Requests */}
          {changeRequests.length > 0 && (
            <Card className="border-border/80">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Identity Correction Requests
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 space-y-2 text-xs">
                {changeRequests.map((req) => (
                  <div key={req.id} className="p-2.5 rounded-lg border border-border/60 bg-muted/20 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        {req.requested_full_name || req.requested_email || 'Identity Update'}
                      </span>
                      <Badge
                        variant={
                          req.status === 'approved'
                            ? 'success'
                            : req.status === 'rejected'
                            ? 'destructive'
                            : 'secondary'
                        }
                        className="text-[9px] capitalize"
                      >
                        {req.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{req.reason}</p>
                    <div className="text-[9px] text-muted-foreground">
                      Submitted on {new Date(req.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Editable Contact & Preferences */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="border-border/80">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm font-bold text-foreground">
                Contact & Residential Details
              </CardTitle>
              <CardDescription className="text-xs">
                Keep your phone number and address up to date for correspondence and settlements.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              {updateMsg && (
                <div
                  className={`mb-4 rounded-lg p-3 text-xs flex items-center gap-2 ${
                    updateMsg.type === 'success'
                      ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      : 'bg-destructive/10 border border-destructive/20 text-destructive'
                  }`}
                >
                  {updateMsg.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{updateMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdateContact} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-foreground">Avatar / Profile Photo URL</label>
                  <Input
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    className="mt-1 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-foreground">Full Name (Read Only)</label>
                    <Input
                      value={displayName}
                      disabled
                      className="mt-1 text-xs bg-muted/50 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-foreground">Registered Email (Read Only)</label>
                    <Input
                      value={user?.email || ''}
                      disabled
                      className="mt-1 text-xs bg-muted/50 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-foreground">Contact Phone Number *</label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="mt-1 text-xs font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-foreground">Country</label>
                    <Input
                      value={teamMember?.country || 'India'}
                      disabled
                      className="mt-1 text-xs bg-muted/50 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-foreground">Current Residential Address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    placeholder="Street, City, State, PIN code..."
                    className="mt-1 w-full rounded-md border border-input bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={isUpdating} size="sm" className="text-xs">
                    {isUpdating ? 'Saving Changes...' : 'Save Profile Details'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Payout & Banking Configuration Card */}
          <Card className="border-border/80">
            <CardHeader className="pb-3 border-b border-border/50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-primary" />
                  Payout & Settlement Account (UPI / Bank)
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Direct deposit destination for verified commission earnings and weekly Friday settlements.
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSelectedPayoutMethod(null);
                  setIsPayoutModalOpen(true);
                }}
                className="gap-1.5 text-xs h-8"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Account
              </Button>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {payoutMethods.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border/80 p-6 text-center bg-muted/10 space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Banknote className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">No Payout Method Linked Yet</h4>
                    <p className="text-[11px] text-muted-foreground mt-1 max-w-sm mx-auto">
                      Link your Indian Bank Account (NEFT/RTGS) or UPI ID to receive automatic weekly commission settlements every Friday.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedPayoutMethod(null);
                      setIsPayoutModalOpen(true);
                    }}
                    className="gap-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Set Up UPI or Bank Account
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {payoutMethods.map((m) => (
                    <div
                      key={m.id}
                      className={`relative rounded-xl border p-4 transition-all ${
                        m.is_primary
                          ? 'border-primary/50 bg-primary/5 shadow-xs'
                          : 'border-border/70 bg-card hover:border-border'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                              m.method_type === 'upi'
                                ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {m.method_type === 'upi' ? (
                              <QrCode className="h-5 w-5" />
                            ) : (
                              <CreditCard className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-xs text-foreground">
                                {m.method_type === 'upi'
                                  ? 'UPI Direct Settlement'
                                  : m.bank_name || 'Bank Account'}
                              </span>
                              {m.is_primary && (
                                <Badge variant="success" className="text-[10px] py-0 px-2">
                                  Primary Account
                                </Badge>
                              )}
                            </div>

                            {m.method_type === 'upi' ? (
                              <div className="mt-1 flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-foreground">
                                  {m.upi_id}
                                </span>
                                <button
                                  onClick={() => handleCopy(m.upi_id || '', `upi-${m.id}`)}
                                  className="text-muted-foreground hover:text-foreground p-0.5"
                                  title="Copy UPI ID"
                                >
                                  {copiedId === `upi-${m.id}` ? (
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            ) : (
                              <div className="mt-1 space-y-1 text-xs">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-foreground font-semibold">
                                    {visibleAccountIds[m.id] && m.account_number
                                      ? m.account_number
                                      : m.masked_account_number || (m.account_number ? `•••• •••• ${m.account_number.slice(-4)}` : '••••')}
                                  </span>
                                  {m.account_number && (
                                    <button
                                      type="button"
                                      onClick={() => toggleAccountVisibility(m.id)}
                                      className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                                      title={visibleAccountIds[m.id] ? 'Hide Account Number' : 'View Account Number'}
                                    >
                                      {visibleAccountIds[m.id] ? (
                                        <EyeOff className="h-3.5 w-3.5 text-primary" />
                                      ) : (
                                        <Eye className="h-3.5 w-3.5" />
                                      )}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(m.account_number || m.masked_account_number || '', `acc-${m.id}`)}
                                    className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                                    title="Copy Account Number"
                                  >
                                    {copiedId === `acc-${m.id}` ? (
                                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                </div>
                                <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                                  <span>IFSC: <strong className="font-mono text-foreground">{m.ifsc_code}</strong></span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(m.ifsc_code || '', `ifsc-${m.id}`)}
                                    className="text-muted-foreground hover:text-foreground p-0.5 transition-colors"
                                    title="Copy IFSC"
                                  >
                                    {copiedId === `ifsc-${m.id}` ? (
                                      <Check className="h-3 w-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            )}

                            <div className="text-[11px] text-muted-foreground mt-1">
                              Beneficiary: <span className="text-foreground font-medium">{m.account_holder_name}</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {!m.is_primary && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSetPrimary(m.id)}
                              className="text-[11px] h-7 px-2 text-muted-foreground hover:text-foreground"
                            >
                              Make Primary
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedPayoutMethod(m);
                              setIsPayoutModalOpen(true);
                            }}
                            className="text-[11px] h-7 px-2"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteMethod(m.id)}
                            className="text-[11px] h-7 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payout Method Modal */}
      <PayoutMethodModal
        method={selectedPayoutMethod}
        isOpen={isPayoutModalOpen}
        onClose={() => setIsPayoutModalOpen(false)}
        onSaved={fetchData}
      />

      {/* Identity Correction Request Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <h2 className="text-base font-bold text-foreground">Request Identity Change</h2>
              <button
                onClick={() => setIsRequestModalOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {reqMsg && (
              <div
                className={`mt-4 rounded-lg p-2.5 text-xs flex items-center gap-2 ${
                  reqMsg.type === 'success'
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'bg-destructive/10 border border-destructive/20 text-destructive'
                }`}
              >
                {reqMsg.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{reqMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmitRequest} className="mt-4 space-y-3.5 text-xs">
              <p className="text-muted-foreground leading-relaxed">
                To protect commission attribution, changes to your legal name or primary email address require administrative approval.
              </p>

              <div>
                <label className="font-semibold text-foreground">New Full Legal Name (Optional)</label>
                <Input
                  value={reqFullName}
                  onChange={(e) => setReqFullName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar Sharma"
                  className="mt-1 text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground">New Email Address (Optional)</label>
                <Input
                  type="email"
                  value={reqEmail}
                  onChange={(e) => setReqEmail(e.target.value)}
                  placeholder="newemail@domain.com"
                  className="mt-1 text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground">Reason for Correction *</label>
                <textarea
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  rows={3}
                  placeholder="e.g. Legal name typo correction / updated business email"
                  className="mt-1 w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsRequestModalOpen(false)}
                  disabled={isSubmittingReq}
                  size="sm"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmittingReq} size="sm">
                  {isSubmittingReq ? 'Submitting...' : 'Submit Request'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
