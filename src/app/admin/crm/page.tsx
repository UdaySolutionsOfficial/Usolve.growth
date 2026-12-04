'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Briefcase,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Calendar,
  Layers,
  Send,
  Eye,
  Building2,
  Phone,
  User,
  Download,
  DollarSign,
  AlertCircle,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Prospect } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { CrmReferralDetailModal } from '@/features/crm/components/crm-referral-detail-modal';
import { AddDirectClientModal } from '@/features/crm/components/add-direct-client-modal';

const STATUS_BADGES: Record<
  string,
  { label: string; variant: 'default' | 'secondary' | 'success' | 'destructive' | 'outline' }
> = {
  submitted: { label: 'New Submission', variant: 'default' },
  under_review: { label: 'Under Review', variant: 'outline' },
  contacting_client: { label: 'Contacting', variant: 'outline' },
  meeting_scheduled: { label: 'Meeting Scheduled', variant: 'outline' },
  proposal_in_progress: { label: 'Proposal', variant: 'outline' },
  negotiation: { label: 'Negotiation', variant: 'outline' },
  approved: { label: 'Approved Client', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  lost: { label: 'Lost', variant: 'secondary' },
  duplicate: { label: 'Duplicate Entry', variant: 'destructive' },
};

export default function AdminCrmPage() {
  const [referrals, setReferrals] = useState<Prospect[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReferral, setSelectedReferral] = useState<Prospect | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const { data, error } = await supabase
        .from('prospects')
        .select(`
          *,
          prospect_services (
            service_id,
            service:services (*)
          ),
          referral_events (*),
          crm_meetings (*),
          team_members:referrer_team_member_id (
            employee_id,
            full_name
          )
        `)
        .eq('is_forwarded', true)
        .order('forwarded_at', { ascending: false });

      if (error) throw error;

      if (data) {
        // Fallback profile lookup if team_member is not directly linked
        const missingReferrerIds = data
          .filter((p: any) => !p.team_members?.full_name && p.referrer_id)
          .map((p: any) => p.referrer_id);

        let fallbackProfilesMap: Record<string, string> = {};
        if (missingReferrerIds.length > 0) {
          const { data: profData } = await supabase
            .from('profiles')
            .select('id, full_name')
            .in('id', missingReferrerIds);
          if (profData) {
            profData.forEach((prof: any) => {
              fallbackProfilesMap[prof.id] = prof.full_name;
            });
          }
        }

        const transformed: Prospect[] = data.map((p: any) => ({
          ...p,
          services: p.prospect_services?.map((ps: any) => ps.service).filter(Boolean) || [],
          events: p.referral_events || [],
          meetings: p.crm_meetings || [],
          referrer_name: p.team_members?.full_name || fallbackProfilesMap[p.referrer_id] || 'Associate',
          referrer_employee_id: p.team_members?.employee_id || null,
        }));
        setReferrals(transformed);
      }
    } catch (err) {
      console.error('Failed to load CRM referrals:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = referrals.filter((r) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      r.customer_name.toLowerCase().includes(q) ||
      r.phone.includes(q) ||
      (r.company_name && r.company_name.toLowerCase().includes(q)) ||
      (r.referral_number && r.referral_number.toLowerCase().includes(q)) ||
      (r.referrer_name && r.referrer_name.toLowerCase().includes(q)) ||
      (r.referrer_employee_id && r.referrer_employee_id.toLowerCase().includes(q));

    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalForwarded = referrals.length;
  const newOrReview = referrals.filter((r) => ['submitted', 'under_review'].includes(r.status)).length;
  const activeConversations = referrals.filter((r) =>
    ['contacting_client', 'proposal_in_progress', 'negotiation'].includes(r.status)
  ).length;
  const meetingsCount = referrals.filter((r) => r.status === 'meeting_scheduled').length;
  const approvedCount = referrals.filter((r) => r.status === 'approved').length;

  const handleExportCSV = () => {
    if (referrals.length === 0) return;
    const headers = ['Referral ID', 'Customer Name', 'Company', 'Phone', 'Email', 'Referrer Associate', 'Employee ID', 'Services', 'Status', 'Date Submitted'];
    const rows = filtered.map((r) => [
      r.referral_number || r.prospect_number,
      `"${r.customer_name.replace(/"/g, '""')}"`,
      `"${(r.company_name || '').replace(/"/g, '""')}"`,
      r.phone,
      r.email || '',
      `"${(r.referrer_name || '').replace(/"/g, '""')}"`,
      r.referrer_employee_id || '',
      `"${r.services?.map((s) => s.name).join(', ') || ''}"`,
      r.status,
      r.forwarded_at ? new Date(r.forwarded_at).toLocaleDateString() : '',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `usolve-referrals-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Acquisition CRM"
        description="Central pipeline for incoming associate referrals, customer sales qualification, scheduled demonstrations, and official client approval."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Client CRM' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsAddClientOpen(true)}
              className="gap-1.5 text-xs font-semibold shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Direct Client</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchData}
              disabled={isLoading}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              disabled={filtered.length === 0}
              className="gap-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        }
      />

      {/* CRM Funnel Metrics */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Referrals
            </CardTitle>
            <Send className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalForwarded}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">All forwarded leads</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              New & Reviewing
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {newOrReview}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Awaiting initial action</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              In Conversation
            </CardTitle>
            <Briefcase className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{activeConversations}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Contact & proposals</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Meetings
            </CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{meetingsCount}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Booked client demos</p>
          </CardContent>
        </Card>

        <Card className="border-border/80 col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Clients Won
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {approvedCount}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Approved customers</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter Toolbar */}
      <Card className="border-border/80">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by client, company, phone, or associate..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full sm:w-56 rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring font-medium"
              >
                <option value="all">All Stages ({referrals.length})</option>
                <option value="submitted">New Submissions</option>
                <option value="under_review">Under Review</option>
                <option value="contacting_client">Contacting Client</option>
                <option value="meeting_scheduled">Meeting Scheduled</option>
                <option value="proposal_in_progress">Proposal in Progress</option>
                <option value="negotiation">Negotiation</option>
                <option value="approved">Approved Clients</option>
                <option value="rejected">Rejected / Unqualified</option>
                <option value="lost">Lost Deals</option>
                <option value="duplicate">Duplicate Leads</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referrals CRM Table */}
      <Card className="border-border/80">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border/80 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-3 px-4">Referral ID</th>
                  <th className="py-3 px-4">Customer / Company</th>
                  <th className="py-3 px-4">Services Requested</th>
                  <th className="py-3 px-4">Referred By</th>
                  <th className="py-3 px-4">Date Forwarded</th>
                  <th className="py-3 px-4 text-center">Pipeline Stage</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                        <span>Loading CRM referral pipeline...</span>
                      </div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      No client referrals match your current search and filter settings.
                    </td>
                  </tr>
                ) : (
                  filtered.map((referral) => {
                    const badge = STATUS_BADGES[referral.status] || {
                      label: referral.status,
                      variant: 'outline',
                    };

                    return (
                      <tr key={referral.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-foreground text-xs">
                            {referral.referral_number || referral.prospect_number}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-foreground text-sm">
                            {referral.customer_name}
                          </div>
                          {referral.company_name ? (
                            <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Building2 className="h-3 w-3" />
                              <span>{referral.company_name}</span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Phone className="h-3 w-3" />
                              <span>{referral.phone}</span>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {referral.services && referral.services.length > 0 ? (
                              referral.services.slice(0, 2).map((s) => (
                                <Badge key={s.id} variant="secondary" className="text-[10px] py-0 px-1.5">
                                  {s.name}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-muted-foreground text-[11px]">General</span>
                            )}
                            {(referral.services?.length || 0) > 2 && (
                              <span className="text-[10px] text-muted-foreground self-center">
                                +{(referral.services?.length || 0) - 2}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-foreground">{referral.referrer_name}</div>
                          {referral.referrer_employee_id && (
                            <div className="font-mono text-[10px] text-primary">
                              {referral.referrer_employee_id}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-muted-foreground text-[11px]">
                          {referral.forwarded_at
                            ? new Date(referral.forwarded_at).toLocaleDateString()
                            : new Date(referral.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <Badge variant={badge.variant} className="text-[10px]">
                            {badge.label}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedReferral(referral);
                              setIsDetailModalOpen(true);
                            }}
                            className="h-8 gap-1 text-[11px] font-medium"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Review Lead
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Referral Review & Action Modal */}
      {selectedReferral && (
        <CrmReferralDetailModal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedReferral(null);
          }}
          prospect={selectedReferral}
          onSuccess={fetchData}
        />
      )}

      {/* Add Direct Corporate Client Modal */}
      <AddDirectClientModal
        isOpen={isAddClientOpen}
        onClose={() => setIsAddClientOpen(false)}
        onSuccess={fetchData}
      />
    </div>
  );
}
