'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Target,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Calendar,
  Send,
  Eye,
  Edit2,
  Building2,
  Phone,
  RefreshCw,
  FolderKanban,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Prospect, Service, Project } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { ProspectModal } from '@/features/prospects/components/prospect-modal';
import { ProspectDetailDrawer } from '@/features/prospects/components/prospect-detail-drawer';

const STATUS_BADGES: Record<
  string,
  { label: string; variant: 'default' | 'secondary' | 'success' | 'destructive' | 'outline' }
> = {
  draft: { label: 'Draft', variant: 'secondary' },
  submitted: { label: 'Submitted', variant: 'default' },
  under_review: { label: 'Under Review', variant: 'outline' },
  contacting_client: { label: 'Contacting', variant: 'outline' },
  meeting_scheduled: { label: 'Meeting Set', variant: 'outline' },
  proposal_in_progress: { label: 'Proposal', variant: 'outline' },
  negotiation: { label: 'Negotiation', variant: 'outline' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  lost: { label: 'Lost', variant: 'secondary' },
  duplicate: { label: 'Duplicate', variant: 'destructive' },
};

function ProspectsContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get('service');

  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [clientProjects, setClientProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedForEdit, setSelectedForEdit] = useState<Prospect | null>(null);
  const [selectedForView, setSelectedForView] = useState<Prospect | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const [prospectsRes, servicesRes, projectsRes] = await Promise.all([
        supabase
          .from('prospects')
          .select(`
            *,
            prospect_services (
              service_id,
              service:services (*)
            ),
            referral_events (*),
            crm_meetings (*)
          `)
          .eq('referrer_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false }),
      ]);

      if (prospectsRes.data) {
        const transformed: Prospect[] = prospectsRes.data.map((p: any) => ({
          ...p,
          services: p.prospect_services?.map((ps: any) => ps.service).filter(Boolean) || [],
          events: p.referral_events || [],
          meetings: p.crm_meetings || [],
        }));
        setProspects(transformed);
      }

      if (servicesRes.data) {
        setServices(servicesRes.data as Service[]);
      }

      if (projectsRes.data) {
        setClientProjects(projectsRes.data as Project[]);
      }
    } catch (err) {
      console.error('Failed to load associate prospects:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open modal automatically if serviceParam is present
  useEffect(() => {
    if (serviceParam && services.length > 0) {
      setIsModalOpen(true);
    }
  }, [serviceParam, services]);

  const filtered = prospects.filter((p) => {
    const matchesSearch =
      p.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery) ||
      (p.company_name && p.company_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.prospect_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.referral_number && p.referral_number.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const submittedCount = prospects.filter((p) => p.is_forwarded).length;
  const underReviewCount = prospects.filter((p) => ['submitted', 'under_review', 'contacting_client'].includes(p.status)).length;
  const meetingsCount = prospects.filter((p) => p.status === 'meeting_scheduled').length;
  const approvedCount = prospects.filter((p) => p.status === 'approved').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Prospects & Client Referrals"
        description="Submit prospective clients, track deal qualification stages, and monitor verified approvals from USolve management."
        breadcrumbs={[
          { label: 'Portal', href: '/portal' },
          { label: 'My Prospects' },
        ]}
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchData}
              disabled={isLoading}
              className="gap-1.5 text-xs whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setSelectedForEdit(null);
                setIsModalOpen(true);
              }}
              className="gap-1.5 text-xs shadow-sm whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Submit New Referral
            </Button>
          </div>
        }
      />

      {/* Metrics Row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Forwarded
            </CardTitle>
            <Send className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{submittedCount}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Officially submitted leads</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Under Review
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {underReviewCount}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">USolve sales team evaluation</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Meetings Booked
            </CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{meetingsCount}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Active client demonstrations</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Approved Clients
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {approvedCount}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Official customer conversion</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Client Project Deliveries (If any client converted) */}
      {clientProjects.length > 0 && (
        <Card className="border-border/80 bg-primary/5">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FolderKanban className="h-4 w-4 text-primary" />
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Active Client Project Delivery ({clientProjects.length})
                </CardTitle>
              </div>
              <Badge variant="outline" className="text-[10px] text-emerald-600 bg-emerald-500/10">
                Live Status
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {clientProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-3 rounded-lg border border-border bg-card space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground truncate">{proj.name}</span>
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {proj.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                      <span>Milestone Progress</span>
                      <span className="font-bold text-primary">{75}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-primary h-full rounded-full transition-all"
                        style={{ width: `${75}%` }}
                      />
                    </div>
                  </div>
                  {proj.expected_completion_date && (
                    <div className="flex items-center text-[10px] text-muted-foreground pt-1">
                      <Calendar className="h-3 w-3 mr-1" />
                      <span>Target Delivery: {new Date(proj.expected_completion_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search & Filter Toolbar */}
      <Card className="border-border/80">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by client name, phone, or Lead ID..."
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
                className="w-full sm:w-48 rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Drafts Only</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="meeting_scheduled">Meeting Scheduled</option>
                <option value="proposal_in_progress">Proposal in Progress</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Prospects Table */}
      <Card className="border-border/80">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border/80 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-3 px-4">Identifier</th>
                  <th className="py-3 px-4">Customer / Business</th>
                  <th className="py-3 px-4">Requested Services</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-center">Referral Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                        <span>Loading your referral records...</span>
                      </div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      No prospects found matching your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((prospect) => {
                    const statusBadge = STATUS_BADGES[prospect.status] || {
                      label: prospect.status,
                      variant: 'outline',
                    };

                    return (
                      <tr key={prospect.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-semibold text-foreground text-xs">
                            {prospect.prospect_number}
                          </div>
                          {prospect.referral_number && (
                            <div className="font-mono text-[10px] text-primary font-bold">
                              {prospect.referral_number}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-foreground">{prospect.customer_name}</div>
                          {prospect.company_name ? (
                            <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Building2 className="h-3 w-3" />
                              <span>{prospect.company_name}</span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Phone className="h-3 w-3" />
                              <span>{prospect.phone}</span>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {prospect.services && prospect.services.length > 0 ? (
                              prospect.services.slice(0, 2).map((s) => (
                                <Badge key={s.id} variant="secondary" className="text-[10px] py-0 px-1.5">
                                  {s.name}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-muted-foreground text-[11px]">General</span>
                            )}
                            {(prospect.services?.length || 0) > 2 && (
                              <span className="text-[10px] text-muted-foreground self-center">
                                +{(prospect.services?.length || 0) - 2}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-muted-foreground text-[11px]">
                          {new Date(prospect.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <Badge variant={statusBadge.variant} className="text-[10px]">
                            {statusBadge.label}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedForView(prospect);
                                setIsDrawerOpen(true);
                              }}
                              className="h-8 gap-1 text-[11px]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Details
                            </Button>
                            {prospect.status === 'draft' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedForEdit(prospect);
                                  setIsModalOpen(true);
                                }}
                                className="h-8 w-8 p-0"
                                title="Edit Draft"
                              >
                                <Edit2 className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                              </Button>
                            )}
                          </div>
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

      {/* Prospect Create/Edit Modal */}
      <ProspectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        prospect={selectedForEdit}
        services={services}
        initialServiceSlug={serviceParam}
        onSuccess={fetchData}
      />

      {/* Prospect Detail Drawer */}
      <ProspectDetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedForView(null);
        }}
        prospect={selectedForView}
        onSuccess={fetchData}
      />
    </div>
  );
}

export default function ProspectsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-muted-foreground">Loading prospects...</div>}>
      <ProspectsContent />
    </Suspense>
  );
}
