'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  RefreshCw,
  Eye,
  ShieldCheck,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { TeamMember, TeamMemberStatus, ParticipationPreference } from '@/types/database';
import { formatDate } from '@/lib/utils/formatters';
import { AddAssociateModal } from '@/features/employees/components/add-associate-modal';
import { AssociateDetailDrawer } from '@/features/employees/components/associate-detail-drawer';

function EmployeesContent() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const searchParams = useSearchParams();

  // Prefill state from candidate acceptance
  const [prefillData, setPrefillData] = useState<{
    applicationId?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    country?: string;
    preference?: ParticipationPreference;
  } | null>(null);

  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'add') {
      const appId = searchParams.get('appId') || undefined;
      const name = searchParams.get('name') || undefined;
      const email = searchParams.get('email') || undefined;
      const phone = searchParams.get('phone') || undefined;
      const country = searchParams.get('country') || undefined;
      const pref = (searchParams.get('pref') as ParticipationPreference) || undefined;

      setPrefillData({
        applicationId: appId,
        fullName: name,
        email,
        phone,
        country,
        preference: pref,
      });
      setIsAddModalOpen(true);
    }
  }, [searchParams]);

  const fetchTeamMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('team_members')
          .select('*, role:roles(*)')
          .order('created_at', { ascending: false });

        if (!error && data) {
          setTeamMembers(data as TeamMember[]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch team members:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeamMembers();
  }, [fetchTeamMembers]);

  // Telemetry metrics
  const metrics = {
    total: teamMembers.length,
    active: teamMembers.filter((m) => m.account_status === 'active').length,
    pending: teamMembers.filter((m) => m.account_status === 'invitation_pending').length,
    inactive: teamMembers.filter((m) => m.account_status === 'inactive').length,
    suspended: teamMembers.filter((m) => m.account_status === 'suspended').length,
  };

  const filteredMembers = teamMembers.filter((m) => {
    const matchesStatus = statusFilter === 'all' || m.account_status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      m.full_name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.employee_id.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      m.country.toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  const statusBadges: Record<
    TeamMemberStatus,
    { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'secondary' }
  > = {
    invitation_pending: { label: 'Invitation Pending', variant: 'warning' },
    active: { label: 'Active', variant: 'success' },
    inactive: { label: 'Inactive', variant: 'secondary' },
    suspended: { label: 'Suspended', variant: 'destructive' },
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee & Associate Management"
        description="Directory of registered Growth Associates and corporate team members. Manage onboarding credentials, account status, and role assignments."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Employee Management' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchTeamMembers}
              disabled={isLoading}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setPrefillData(null);
                setIsAddModalOpen(true);
              }}
              className="gap-1.5 text-xs"
            >
              <UserPlus className="h-4 w-4" />
              Add Associate
            </Button>
          </div>
        }
      />

      {/* Real Real-time Associate Status Counters */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Total Registered</p>
            <p className="text-xl font-bold font-mono text-foreground">{metrics.total}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-500">Active Associates</p>
            <p className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{metrics.active}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-500">Invitation Pending</p>
            <p className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">{metrics.pending}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Inactive / Resigned</p>
            <p className="text-xl font-bold font-mono text-foreground">{metrics.inactive}</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-destructive">Suspended</p>
            <p className="text-xl font-bold font-mono text-destructive">{metrics.suspended}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter Controls */}
      <Card className="border-border/80">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, employee ID, email..."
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
              <option value="active">Active</option>
              <option value="invitation_pending">Invitation Pending</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Team Member Table */}
      <Card className="border-border/80">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Employee ID</TableHead>
                <TableHead>Full Name</TableHead>
                <TableHead>Contact Email / Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Joined On</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-xs text-muted-foreground">
                    {isLoading ? 'Loading associate records...' : 'No associate records matching your search.'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredMembers.map((m) => {
                  const badge = statusBadges[m.account_status] || {
                    label: m.account_status,
                    variant: 'default',
                  };
                  return (
                    <TableRow key={m.id} className="hover:bg-muted/40 transition-colors">
                      <TableCell className="font-mono text-xs font-semibold text-primary">
                        {m.employee_id}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-foreground">{m.full_name}</p>
                          <p className="text-[10px] text-muted-foreground">{m.country}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="text-xs text-foreground">{m.email}</p>
                          <p className="text-[10px] text-muted-foreground">{m.phone}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-medium">
                        {m.role?.name || 'Growth Associate'}
                      </TableCell>
                      <TableCell className="text-xs capitalize text-muted-foreground">
                        {m.participation_preference.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {formatDate(m.date_of_joining) || 'Pending'}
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
                          onClick={() => setSelectedMember(m)}
                          className="gap-1 text-xs text-primary hover:text-primary hover:bg-primary/10"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Manage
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

      {/* Add Modal */}
      {isAddModalOpen && (
        <AddAssociateModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAssociateAdded={fetchTeamMembers}
          prefill={prefillData}
        />
      )}

      {/* Details & Actions Drawer */}
      {selectedMember && (
        <AssociateDetailDrawer
          member={selectedMember}
          isOpen={Boolean(selectedMember)}
          onClose={() => setSelectedMember(null)}
          onStatusUpdated={() => {
            fetchTeamMembers();
            const updated = teamMembers.find((m) => m.id === selectedMember.id);
            if (updated) setSelectedMember(updated);
          }}
        />
      )}
    </div>
  );
}

export default function AdminEmployeesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-muted-foreground">Loading employee workspace...</div>}>
      <EmployeesContent />
    </Suspense>
  );
}
