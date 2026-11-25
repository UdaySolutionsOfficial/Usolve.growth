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
import type { TeamMember, ProfileChangeRequest } from '@/types/database';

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

  const fetchData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const [memberRes, reqsRes] = await Promise.all([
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
    } catch (err) {
      console.error('Failed to load profile data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user, profile]);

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
        </div>
      </div>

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
