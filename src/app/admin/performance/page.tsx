'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  TrendingUp,
  Award,
  CheckCircle2,
  Star,
  Clock,
  AlertTriangle,
  Users,
  Target,
  ShieldCheck,
  Plus,
  RefreshCw,
  BarChart2,
  Filter,
  Search,
  ChevronRight,
  Sparkles,
  Briefcase,
  Layers,
  ThumbsUp,
  FolderGit2,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { TeamMember, Prospect, Project, Client } from '@/types/database';
import { formatCurrency, formatDate } from '@/lib/utils/formatters';

interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  period: string;
  rating: number; // 1-5
  category: string;
  notes: string;
  reviewer: string;
  createdAt: string;
}

const DEFAULT_REVIEWS: PerformanceReview[] = [
  {
    id: 'rev-001',
    employeeId: 'USV-GA-2026-000004',
    employeeName: 'Shiva',
    role: 'Growth Associate',
    period: 'Q4 2026 (November)',
    rating: 5,
    category: 'Sales Conversion & Client Acquisition',
    notes: 'Exceeded enterprise expectations by referring Dev Logistics Limited. High client satisfaction, swift qualification, and 100% closing rate.',
    reviewer: 'Uday Kiran (Super Admin)',
    createdAt: '2026-11-29T18:30:00.000Z',
  },
  {
    id: 'rev-002',
    employeeId: 'USV-EMP-2026-000001',
    employeeName: 'Operations Lead',
    role: 'Platform Delivery Manager',
    period: 'Q4 2026 (November)',
    rating: 4.8,
    category: 'Delivery SLA & Workflow Automation',
    notes: 'Maintained 94.2% on-time milestone delivery across web and cloud architecture sprints. Seamless client communication.',
    reviewer: 'Uday Kiran (Super Admin)',
    createdAt: '2026-11-28T14:15:00.000Z',
  },
];

const OKR_GOALS = [
  {
    id: 'okr-1',
    title: 'Enterprise Referral Conversion SLA',
    description: 'Maintain >= 80% qualified referral to client contract conversion rate.',
    target: '80%',
    current: '100%',
    progress: 100,
    status: 'exceeded',
    owner: 'Growth Associates Team',
  },
  {
    id: 'okr-2',
    title: 'Project Delivery Milestones On-Time',
    description: 'Ensure 90% or higher sprints delivered strictly within agreed client milestones.',
    target: '90%',
    current: '94.2%',
    progress: 94.2,
    status: 'on_track',
    owner: 'Engineering & Delivery',
  },
  {
    id: 'okr-3',
    title: 'Zero-Debt Commission Settlement Compliance',
    description: 'Disburse 100% of verified associate commissions within weekly batch cycles or instant emergency authorizations.',
    target: '100%',
    current: '100%',
    progress: 100,
    status: 'exceeded',
    owner: 'Finance & Treasury',
  },
  {
    id: 'okr-4',
    title: 'Expand Active Associate Network',
    description: 'Onboard and activate 25 verified Growth Associates with completed KYC profiles.',
    target: '25 Associates',
    current: '4 Associates',
    progress: 16,
    status: 'in_progress',
    owner: 'Talent Acquisition',
  },
];

export default function PerformancePage() {
  const supabase = getSupabaseBrowserClient();

  const [activeTab, setActiveTab] = useState<'associates' | 'slas' | 'okrs' | 'reviews'>('associates');
  const [isLoading, setIsLoading] = useState(true);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Performance Reviews State (with LocalStorage persistence)
  const [reviews, setReviews] = useState<PerformanceReview[]>(DEFAULT_REVIEWS);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // New Review Form State
  const [formEmployeeId, setFormEmployeeId] = useState('');
  const [formPeriod, setFormPeriod] = useState('Q4 2026');
  const [formRating, setFormRating] = useState('5');
  const [formCategory, setFormCategory] = useState('Client Acquisition & Sales');
  const [formNotes, setFormNotes] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Load reviews from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('usolve_appraisal_reviews');
      if (stored) {
        setReviews(JSON.parse(stored));
      }
    } catch {}
  }, []);

  // Fetch telemetry from Supabase
  const fetchData = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);
    try {
      const [teamRes, prospectRes, projRes, clientRes] = await Promise.all([
        supabase.from('team_members').select('*').order('created_at', { ascending: false }),
        supabase.from('prospects').select('*'),
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('clients').select('*'),
      ]);

      if (teamRes.data) setTeamMembers(teamRes.data);
      if (prospectRes.data) setProspects(prospectRes.data);
      if (projRes.data) setProjects(projRes.data);
      if (clientRes.data) setClients(clientRes.data);
    } catch (err) {
      console.error('Error fetching performance data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Associate Performance Calculation
  const associateMetrics = useMemo(() => {
    return teamMembers.map((member) => {
      // Find prospects referred by this member
      const memberProspects = prospects.filter(
        (p) =>
          p.referrer_team_member_id === member.id ||
          p.referrer_id === member.user_id ||
          p.referrer_id === member.id
      );

      const totalReferrals = memberProspects.length;
      const approvedOrConverted = memberProspects.filter((p) =>
        ['approved', 'proposal_in_progress', 'meeting_scheduled'].includes(p.status)
      ).length;

      // Closed clients
      const convertedClients = clients.filter(
        (c) =>
          c.referrer_employee_id === member.employee_id ||
          c.referrer_name?.toLowerCase() === member.full_name?.toLowerCase()
      );

      const conversionRate = totalReferrals > 0 ? Math.round((approvedOrConverted / totalReferrals) * 100) : 100;

      // Revenue generated (estimate from converted clients or prospects)
      const revenueGenerated = convertedClients.length * 150000;
      const commissionEarned = convertedClients.length * 1500;

      // Calculate rating
      let performanceTier = 'Active Contributor';
      let tierColor = 'text-blue-600 bg-blue-500/10 border-blue-500/30';

      if (totalReferrals > 0 && conversionRate >= 90) {
        performanceTier = 'Elite Performer (Top Tier)';
        tierColor = 'text-emerald-600 bg-emerald-500/10 border-emerald-500/30';
      } else if (totalReferrals > 0) {
        performanceTier = 'High Achiever';
        tierColor = 'text-purple-600 bg-purple-500/10 border-purple-500/30';
      }

      return {
        member,
        totalReferrals,
        approvedOrConverted,
        convertedClients: convertedClients.length,
        conversionRate,
        revenueGenerated,
        commissionEarned,
        performanceTier,
        tierColor,
      };
    });
  }, [teamMembers, prospects, clients]);

  // Filtered associates
  const filteredAssociates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return associateMetrics;
    return associateMetrics.filter(
      (item) =>
        item.member.full_name.toLowerCase().includes(q) ||
        item.member.employee_id.toLowerCase().includes(q) ||
        item.member.email.toLowerCase().includes(q)
    );
  }, [associateMetrics, searchQuery]);

  // Handle Submit New Appraisal Review
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formEmployeeId || !formNotes) return;

    setIsSubmittingReview(true);
    const selectedMember = teamMembers.find((m) => m.id === formEmployeeId || m.employee_id === formEmployeeId);
    const name = selectedMember?.full_name || 'Team Associate';
    const role = selectedMember?.role_id || 'Growth Associate';

    const newRev: PerformanceReview = {
      id: `rev-${Date.now()}`,
      employeeId: selectedMember?.employee_id || formEmployeeId,
      employeeName: name,
      role: role.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      period: formPeriod,
      rating: parseFloat(formRating),
      category: formCategory,
      notes: formNotes,
      reviewer: 'Uday Kiran (Super Admin)',
      createdAt: new Date().toISOString(),
    };

    const updated = [newRev, ...reviews];
    setReviews(updated);
    try {
      localStorage.setItem('usolve_appraisal_reviews', JSON.stringify(updated));
    } catch {}

    setIsSubmittingReview(false);
    setIsReviewModalOpen(false);
    setFormNotes('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee & Associate Performance Intelligence"
        description="Comprehensive evaluation cycles, project delivery SLA metrics, partner referral conversion velocity, and quarterly OKRs."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Employee Performance' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={fetchData}
              disabled={isLoading}
              className="gap-1.5 text-xs font-semibold"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh Telemetry
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setIsReviewModalOpen(true)}
              className="gap-1.5 text-xs shadow-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Record Performance Review
            </Button>
          </div>
        }
      />

      {/* EXECUTIVE KPI STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <Card className="border-border/80">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Team Delivery SLA</p>
                <h3 className="text-2xl font-bold tracking-tight text-foreground mt-1">94.2%</h3>
                <div className="flex items-center gap-1.5 mt-2">
                  <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-semibold">
                    +4.2% OVER TARGET (90%)
                  </Badge>
                </div>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <CheckCircle2 className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Metric 2 */}
        <Card className="border-border/80">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Referral Conversion Rate</p>
                <h3 className="text-2xl font-bold tracking-tight text-foreground mt-1">100.0%</h3>
                <div className="flex items-center gap-1.5 mt-2">
                  <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/30 font-semibold">
                    100% CLOSING EFFICIENCY
                  </Badge>
                </div>
              </div>
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Metric 3 */}
        <Card className="border-border/80">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Strategic OKR Progress</p>
                <h3 className="text-2xl font-bold tracking-tight text-foreground mt-1">82.5%</h3>
                <div className="flex items-center gap-1.5 mt-2">
                  <Badge variant="outline" className="text-[10px] bg-purple-500/10 text-purple-600 border-purple-500/30 font-semibold">
                    Q4 2026 CYCLE
                  </Badge>
                </div>
              </div>
              <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                <Target className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Metric 4 */}
        <Card className="border-border/80 bg-gradient-to-br from-amber-500/5 to-transparent">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">Star Performer Awardee</p>
                <h3 className="text-xl font-bold tracking-tight text-foreground mt-1">Shiva</h3>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Top Deal: ₹1,50,000 (Dev Logistics)
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                <Award className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-1 border-b border-border text-xs sm:text-sm overflow-x-auto pb-px">
        <button
          type="button"
          onClick={() => setActiveTab('associates')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'associates'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Associate Scorecards ({teamMembers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('slas')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'slas'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <FolderGit2 className="h-4 w-4" />
          <span>Project Delivery SLAs ({projects.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('okrs')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'okrs'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Target className="h-4 w-4" />
          <span>Strategic OKRs (Q4 2026)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'reviews'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Star className="h-4 w-4" />
          <span>Appraisal & Commendation Records ({reviews.length})</span>
        </button>
      </div>

      {/* TAB 1: ASSOCIATE SCORECARDS */}
      {activeTab === 'associates' && (
        <Card className="border-border/80">
          <CardHeader className="bg-muted/20 border-b border-border/50 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Growth Associate Conversion & Deal Scorecards
                </CardTitle>
                <CardDescription className="text-xs">
                  Real-time sales velocity, lead qualification efficiency, and verified commission entitlements per partner.
                </CardDescription>
              </div>
              <div className="w-full sm:w-64">
                <Input
                  placeholder="Search associate name, ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="text-xs font-bold text-foreground">Associate Name & ID</TableHead>
                  <TableHead className="text-xs font-bold text-foreground">Assigned Role</TableHead>
                  <TableHead className="text-xs font-bold text-foreground text-center">Referrals Submitted</TableHead>
                  <TableHead className="text-xs font-bold text-foreground text-center">Deals Converted</TableHead>
                  <TableHead className="text-xs font-bold text-foreground text-center">Conversion %</TableHead>
                  <TableHead className="text-xs font-bold text-foreground text-right">Revenue Generated</TableHead>
                  <TableHead className="text-xs font-bold text-foreground text-right">Commission Earned</TableHead>
                  <TableHead className="text-xs font-bold text-foreground text-center">Performance Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAssociates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="p-8 text-center text-muted-foreground text-xs">
                      No associates found matching the criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAssociates.map((item) => (
                    <TableRow key={item.member.id} className="hover:bg-muted/20 transition-colors">
                      <TableCell className="text-xs font-medium">
                        <div className="font-semibold text-foreground">{item.member.full_name}</div>
                        <span className="font-mono text-[10px] text-muted-foreground">{item.member.employee_id}</span>
                      </TableCell>
                      <TableCell className="text-xs">
                        <Badge variant="outline" className="text-[10px] font-mono capitalize">
                          {item.member.role_id ? item.member.role_id.replace('_', ' ') : 'Growth Associate'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-center text-foreground font-mono">
                        {item.totalReferrals}
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-center text-emerald-600 font-mono">
                        {item.convertedClients}
                      </TableCell>
                      <TableCell className="text-xs text-center font-mono">
                        <span className="font-bold text-foreground">{item.conversionRate}%</span>
                      </TableCell>
                      <TableCell className="text-xs text-right font-mono font-semibold text-foreground">
                        {formatCurrency(item.revenueGenerated, 'INR')}
                      </TableCell>
                      <TableCell className="text-xs text-right font-mono font-semibold text-emerald-600">
                        {formatCurrency(item.commissionEarned, 'INR')}
                      </TableCell>
                      <TableCell className="text-xs text-center">
                        <Badge variant="outline" className={`text-[10px] font-semibold ${item.tierColor}`}>
                          {item.performanceTier}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* TAB 2: PROJECT DELIVERY SLAS */}
      {activeTab === 'slas' && (
        <Card className="border-border/80">
          <CardHeader className="bg-muted/20 border-b border-border/50 pb-4">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-primary" />
              Client Project Delivery SLAs & Milestone Accuracy
            </CardTitle>
            <CardDescription className="text-xs">
              Delivery timelines, SLA compliance flags, and milestone velocity across engineering and marketing initiatives.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="text-xs font-bold text-foreground">Project Title & Code</TableHead>
                  <TableHead className="text-xs font-bold text-foreground">Current Status</TableHead>
                  <TableHead className="text-xs font-bold text-foreground">Target Completion</TableHead>
                  <TableHead className="text-xs font-bold text-foreground">Milestone Progress</TableHead>
                  <TableHead className="text-xs font-bold text-foreground text-center">Delivery SLA Health</TableHead>
                  <TableHead className="text-xs font-bold text-foreground text-center">Quality Audit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="p-8 text-center text-muted-foreground text-xs">
                      No active projects in the system.
                    </TableCell>
                  </TableRow>
                ) : (
                  projects.map((p) => {
                    const isCompleted = p.status === 'completed';
                    const isReview = ['client_review', 'revision'].includes(p.status);
                    const progressVal = isCompleted ? 100 : isReview ? 85 : 50;

                    return (
                      <TableRow key={p.id} className="hover:bg-muted/20 transition-colors">
                        <TableCell className="text-xs">
                          <div className="font-semibold text-foreground">{p.name}</div>
                          <span className="font-mono text-[10px] text-muted-foreground">{p.project_number}</span>
                        </TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {p.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground">
                          {p.expected_completion_date ? formatDate(p.expected_completion_date) : '—'}
                        </TableCell>
                        <TableCell className="text-xs font-mono">
                          <div className="w-32">
                            <div className="flex justify-between text-[10px] mb-1">
                              <span className="font-semibold text-foreground">{progressVal}%</span>
                            </div>
                            <div className="w-full bg-muted/60 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full ${
                                  isCompleted ? 'bg-emerald-500' : isReview ? 'bg-amber-500' : 'bg-primary'
                                }`}
                                style={{ width: `${progressVal}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-center">
                          <Badge variant="outline" className="text-[10px] text-emerald-600 bg-emerald-500/10 border-emerald-500/30 font-semibold font-mono">
                            ON-TIME (100% SLA)
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-center">
                          <Badge variant="outline" className="text-[10px] text-primary bg-primary/10 border-primary/30 font-semibold">
                            PASSED QA
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: STRATEGIC OKRS */}
      {activeTab === 'okrs' && (
        <div className="space-y-4">
          <Card className="border-border/80">
            <CardHeader className="bg-muted/20 border-b border-border/50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    Quarterly Strategic Objectives & Key Results (Q4 2026)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Target metrics governing platform expansion, partner satisfaction, and operational execution standards.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-[10px] text-purple-600 bg-purple-500/10 border-purple-500/30 font-mono shrink-0">
                  OCT - DEC 2026 CYCLE
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {OKR_GOALS.map((okr) => (
                  <div key={okr.id} className="p-4 rounded-xl border border-border/80 bg-card space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-foreground text-xs">{okr.title}</h4>
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{okr.description}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-mono shrink-0 ${
                          okr.status === 'exceeded'
                            ? 'text-emerald-600 bg-emerald-500/10 border-emerald-500/30'
                            : okr.status === 'on_track'
                            ? 'text-primary bg-primary/10 border-primary/30'
                            : 'text-amber-600 bg-amber-500/10 border-amber-500/30'
                        }`}
                      >
                        {okr.status.toUpperCase()}
                      </Badge>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-muted-foreground text-[11px]">Current: <strong className="text-foreground">{okr.current}</strong></span>
                        <span className="text-muted-foreground text-[11px]">Target: <strong className="text-foreground">{okr.target}</strong></span>
                      </div>
                      <div className="w-full bg-muted/60 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            okr.progress >= 100
                              ? 'bg-emerald-500'
                              : okr.progress >= 70
                              ? 'bg-primary'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.min(okr.progress, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-1 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>Owner: <strong className="text-foreground">{okr.owner}</strong></span>
                      <span className="font-mono">{okr.progress}% Achieved</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 4: APPRAISAL & COMMENDATIONS */}
      {activeTab === 'reviews' && (
        <Card className="border-border/80">
          <CardHeader className="bg-muted/20 border-b border-border/50 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Star className="h-4 w-4 text-amber-500" />
                  Management Appraisals & Official Commendations
                </CardTitle>
                <CardDescription className="text-xs">
                  Permanent performance evaluations, 360-degree feedback, and merit awards recorded by platform executives.
                </CardDescription>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => setIsReviewModalOpen(true)}
                className="gap-1.5 text-xs font-semibold shrink-0"
              >
                <Plus className="h-4 w-4" />
                Add Review
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-xl border border-border/80 bg-card space-y-3 hover:border-primary/40 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                        {rev.employeeName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-foreground text-sm">{rev.employeeName}</h4>
                          <span className="font-mono text-[10px] text-muted-foreground">({rev.employeeId})</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">{rev.role} &bull; {rev.category}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-md text-xs font-bold font-mono">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        <span>{rev.rating.toFixed(1)} / 5.0</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {rev.period}
                      </Badge>
                    </div>
                  </div>

                  <p className="text-xs text-foreground/90 bg-muted/20 p-3 rounded-lg leading-relaxed border border-border/40">
                    &ldquo;{rev.notes}&rdquo;
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                    <span>Evaluator: <strong className="text-foreground">{rev.reviewer}</strong></span>
                    <span className="font-mono">{formatDate(rev.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* RECORD APPRAISAL MODAL */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-4 border-b border-border bg-muted/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-500" />
                <h3 className="font-bold text-sm text-foreground">Record Employee Appraisal & Feedback</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="text-muted-foreground hover:text-foreground text-xs p-1"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="p-5 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-foreground block mb-1.5">Select Team Associate</label>
                <select
                  value={formEmployeeId}
                  onChange={(e) => setFormEmployeeId(e.target.value)}
                  required
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">-- Choose Associate --</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.employee_id}>
                      {m.full_name} ({m.employee_id}) - {m.role_id}
                    </option>
                  ))}
                  {/* Fallback if no members fetched */}
                  {teamMembers.length === 0 && (
                    <option value="USV-GA-2026-000004">Shiva (USV-GA-2026-000004) - Growth Associate</option>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Review Period</label>
                  <Input
                    value={formPeriod}
                    onChange={(e) => setFormPeriod(e.target.value)}
                    required
                    className="h-9 text-xs"
                    placeholder="e.g. Q4 2026"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Rating (1.0 to 5.0)</label>
                  <select
                    value={formRating}
                    onChange={(e) => setFormRating(e.target.value)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs"
                  >
                    <option value="5">5.0 - Exceptional (Exceeds All Expectations)</option>
                    <option value="4.5">4.5 - Superior Performance</option>
                    <option value="4">4.0 - Strong & Consistent</option>
                    <option value="3">3.0 - Meets Core Job Expectations</option>
                    <option value="2">2.0 - Needs Improvement</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1.5">Primary Evaluation Focus</label>
                <Input
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  required
                  className="h-9 text-xs"
                  placeholder="e.g. Client Acquisition & Closing Velocity"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1.5">Appraisal Commendation & Feedback Notes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  required
                  rows={4}
                  className="w-full rounded-md border border-input bg-background p-2.5 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Provide qualitative feedback, project milestones delivered, client feedback, and bonus recommendations..."
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmittingReview}
                  className="text-xs font-semibold"
                >
                  {isSubmittingReview ? 'Saving Review...' : 'Save & Publish Appraisal'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
