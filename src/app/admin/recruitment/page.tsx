'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  UserPlus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Calendar,
  XCircle,
  Eye,
  FileSpreadsheet,
  RefreshCw,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Application, ApplicationStatus } from '@/types/database';
import { formatDate } from '@/lib/utils/formatters';
import { ApplicationDetailModal } from '@/features/recruitment/components/application-detail-modal';

export default function AdminRecruitmentPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const router = useRouter();

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('applications')
          .select('*')
          .order('submitted_at', { ascending: false });

        if (!error && data) {
          setApplications(data as Application[]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Compute metrics from real database records
  const metrics = {
    total: applications.length,
    new: applications.filter((a) => a.status === 'new').length,
    under_review: applications.filter((a) => a.status === 'under_review').length,
    shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
    interview_scheduled: applications.filter((a) => a.status === 'interview_scheduled').length,
    accepted: applications.filter((a) => a.status === 'accepted').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
  };

  // Filter & Search
  const filteredApplications = applications.filter((app) => {
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      app.full_name.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.application_number.toLowerCase().includes(q) ||
      app.country.toLowerCase().includes(q) ||
      app.phone_number.includes(q);

    return matchesStatus && matchesSearch;
  });

  const statusBadges: Record<
    string,
    { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'secondary' | 'outline' }
  > = {
    new: { label: 'New', variant: 'default' },
    under_review: { label: 'Under Review', variant: 'warning' },
    shortlisted: { label: 'Shortlisted', variant: 'secondary' },
    interview_scheduled: { label: 'Interview Scheduled', variant: 'secondary' },
    accepted: { label: 'Accepted', variant: 'success' },
    rejected: { label: 'Rejected', variant: 'destructive' },
    withdrawn: { label: 'Withdrawn', variant: 'outline' },
  };

  const handleAcceptCandidate = (app: Application) => {
    // Navigate to Employee Management with prefilled query
    setSelectedApplication(null);
    router.push(
      `/admin/employees?action=add&appId=${app.id}&name=${encodeURIComponent(
        app.full_name
      )}&email=${encodeURIComponent(app.email)}&phone=${encodeURIComponent(
        app.phone_number
      )}&country=${encodeURIComponent(app.country)}&pref=${app.participation_preference}`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Candidate Recruitment & Onboarding"
        description="Review inbound Growth Associate partner applications, coordinate selection meetings, and advance candidate profiles into onboarding."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Recruitment' },
        ]}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={fetchApplications}
            disabled={isLoading}
            className="gap-1.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
        }
      />

      {/* Real Real-Time Telemetry Counters */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Total</p>
            <p className="text-xl font-bold font-mono text-foreground">{metrics.total}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">New</p>
            <p className="text-xl font-bold font-mono text-primary">{metrics.new}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-500">Under Review</p>
            <p className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">{metrics.under_review}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Shortlisted</p>
            <p className="text-xl font-bold font-mono text-foreground">{metrics.shortlisted}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">Interviewed</p>
            <p className="text-xl font-bold font-mono text-blue-600 dark:text-blue-400">{metrics.interview_scheduled}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-500">Accepted</p>
            <p className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{metrics.accepted}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-destructive">Rejected</p>
            <p className="text-xl font-bold font-mono text-destructive">{metrics.rejected}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filters */}
      <Card className="border-border/80">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, ref #, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
              <Filter className="h-3.5 w-3.5" />
              Status:
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto rounded-md border border-input bg-background p-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="under_review">Under Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="interview_scheduled">Interview Scheduled</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Applications Data Table */}
      <Card className="border-border/80">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[140px]">Ref #</TableHead>
                <TableHead>Candidate</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Applied On</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApplications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-xs text-muted-foreground">
                    {isLoading ? 'Loading candidate applications...' : 'No candidate applications matching your search criteria.'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredApplications.map((app) => {
                  const badge = statusBadges[app.status] || { label: app.status, variant: 'default' };
                  return (
                    <TableRow key={app.id} className="hover:bg-muted/40 transition-colors">
                      <TableCell className="font-mono text-xs font-semibold text-primary">
                        {app.application_number}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-foreground">{app.full_name}</p>
                          <p className="text-[11px] text-muted-foreground">{app.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {app.city ? `${app.city}, ` : ''}{app.country}
                      </TableCell>
                      <TableCell className="text-xs capitalize text-muted-foreground">
                        {app.participation_preference.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {formatDate(app.submitted_at)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={badge.variant} className="text-[10px]">
                          {badge.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedApplication(app)}
                          className="gap-1 text-xs text-primary hover:text-primary hover:bg-primary/10"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Review Modal */}
      {selectedApplication && (
        <ApplicationDetailModal
          application={selectedApplication}
          isOpen={Boolean(selectedApplication)}
          onClose={() => setSelectedApplication(null)}
          onStatusUpdated={() => {
            fetchApplications();
            // Refresh currently open application
            const updated = applications.find((a) => a.id === selectedApplication.id);
            if (updated) setSelectedApplication(updated);
          }}
          onAcceptCandidate={handleAcceptCandidate}
        />
      )}
    </div>
  );
}
