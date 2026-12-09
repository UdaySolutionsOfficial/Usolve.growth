'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Target,
  Layers,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Calendar,
  Clock,
  Send,
  XCircle,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Prospect, ReferralEvent } from '@/types/database';

export default function PortalDashboardPage() {
  const { user, profile } = useAuth();
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [events, setEvents] = useState<ReferralEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const associateName = profile?.full_name || profile?.display_name || user?.email?.split('@')[0] || 'Associate';

  const fetchData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const { data: prospectsData } = await supabase
        .from('prospects')
        .select('id, prospect_number, referral_number, customer_name, status, is_forwarded, created_at')
        .eq('referrer_id', user.id)
        .order('created_at', { ascending: false });

      const userProspects = (prospectsData || []) as Prospect[];
      setProspects(userProspects);

      const prospectIds = userProspects.map((p) => p.id).filter(Boolean);
      if (prospectIds.length > 0) {
        const { data: eventsData } = await supabase
          .from('referral_events')
          .select('*')
          .in('prospect_id', prospectIds)
          .order('created_at', { ascending: false })
          .limit(6);

        setEvents((eventsData || []) as ReferralEvent[]);
      } else {
        setEvents([]);
      }
    } catch (err) {
      console.error('Failed to load portal dashboard metrics:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalSubmitted = prospects.filter((p) => p.is_forwarded).length;
  const underReview = prospects.filter((p) => ['submitted', 'under_review', 'contacting_client', 'proposal_in_progress'].includes(p.status)).length;
  const meetingsScheduled = prospects.filter((p) => p.status === 'meeting_scheduled').length;
  const approvedClients = prospects.filter((p) => p.status === 'approved').length;
  const rejectedOrLost = prospects.filter((p) => ['rejected', 'lost', 'duplicate'].includes(p.status)).length;

  return (
    <div className="space-y-6">
      {/* Welcoming Greeting Section */}
      <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-background to-background p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Sparkles className="h-4 w-4" />
              USolve Growth Associate Workspace
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {getGreeting()}, {associateName}!
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">
              Introduce genuine business clients, track live deal qualification stages with USolve sales leadership, and access standard service catalogues.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <Button asChild size="sm" className="gap-2 shadow-sm whitespace-nowrap shrink-0">
              <Link href="/portal/prospects" className="inline-flex items-center gap-2 whitespace-nowrap">
                <Target className="h-4 w-4" />
                <span>Submit New Referral</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="whitespace-nowrap shrink-0">
              <Link href="/portal/services" className="inline-flex items-center gap-2 whitespace-nowrap">
                <span>View Service Pitch Kit</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Live Pipeline Metrics */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Forwarded
            </CardTitle>
            <Send className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalSubmitted}</div>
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
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{underReview}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Sales qualification stage</p>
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
            <div className="text-2xl font-bold text-foreground">{meetingsScheduled}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Client demonstrations</p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Approved
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {approvedClients}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Active customer wins</p>
          </CardContent>
        </Card>

        <Card className="border-border/80 col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Unqualified / Lost
            </CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-muted-foreground">{rejectedOrLost}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Non-qualifying leads</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Submitted Referrals */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/50">
              <div>
                <CardTitle className="text-sm font-bold text-foreground">
                  Recent Referral Submissions
                </CardTitle>
                <CardDescription className="text-xs">
                  Latest prospective accounts you have forwarded to USolve
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm" className="text-xs gap-1">
                <Link href="/portal/prospects">
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  <RefreshCw className="h-4 w-4 animate-spin inline-block mr-2 text-primary" />
                  Loading prospects...
                </div>
              ) : prospects.length === 0 ? (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  <p className="font-semibold text-foreground">No referrals submitted yet.</p>
                  <p className="mt-1">Click &quot;Submit New Referral&quot; to forward your first prospective client.</p>
                </div>
              ) : (
                <div className="divide-y divide-border/60">
                  {prospects.slice(0, 5).map((p) => (
                    <div
                      key={p.id}
                      className="p-4 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-foreground text-xs">{p.customer_name}</div>
                        <div className="font-mono text-[11px] text-muted-foreground mt-0.5">
                          {p.referral_number || p.prospect_number}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {p.status.replace('_', ' ')}
                        </Badge>
                        <Button asChild size="sm" variant="ghost" className="h-7 text-xs">
                          <Link href="/portal/prospects">View</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Real Activity Audit Timeline */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-border/80">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm font-bold text-foreground">
                Latest Pipeline Activity
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time review updates from USolve sales leadership
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              {isLoading ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  Loading activity...
                </div>
              ) : events.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No activity events recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {events.map((evt) => (
                    <div
                      key={evt.id}
                      className="text-xs p-3 rounded-lg border border-border/50 bg-muted/20 space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span className="font-semibold text-foreground capitalize">
                          {evt.event_type.replace('_', ' ')}
                        </span>
                        <span>{new Date(evt.created_at).toLocaleDateString()}</span>
                      </div>
                      {evt.public_notes && (
                        <p className="text-[11px] text-muted-foreground">{evt.public_notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Transparent Commission Policy Card (Phase 4 Foundation) */}
          <div className="rounded-xl border border-border/80 bg-muted/30 p-4 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-foreground">
              <TrendingUp className="h-4 w-4 text-primary" />
              USolve Growth Associate Settlement Rules
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Standard ₹1,500/client • ₹2,000/client retrospective bonus upon reaching 5 verified clients (₹10,000 total). Commission qualifies when 50% project value is received. Weekly settlements scheduled every Friday.
            </p>
            <div className="pt-1">
              <Link
                href="/portal/earnings"
                className="text-primary font-semibold text-[11px] hover:underline inline-flex items-center gap-1"
              >
                View Commission Settlement Policy <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
