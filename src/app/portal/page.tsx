'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Target,
  Wallet,
  Layers,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { PORTAL_NAV_ITEMS } from '@/lib/constants/navigation';

export default function PortalDashboardPage() {
  const { user, profile } = useAuth();
  const associateName = profile?.full_name || user?.email?.split('@')[0] || 'Associate';

  return (
    <div className="space-y-6">
      {/* Welcoming Greeting Section */}
      <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-background to-background p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Sparkles className="h-4 w-4" />
              USolve Growth Partner Portal
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Welcome back, {associateName}!
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">
              Track your client referral pipelines, review upcoming commission settlements, and access official USolve service collateral to close high-value accounts.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <Button asChild size="sm" className="gap-2 shadow-sm">
              <Link href="/portal/prospects">
                <Target className="h-4 w-4" />
                Submit New Referral
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/portal/services">View Service Pitch Kit</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Motivational Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Partner Tier
            </CardTitle>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">Standard Tier</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Eligible for 10%–15% contract commission
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Account Status
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 capitalize">
              {profile?.account_status || 'Active'}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Verified referral associate credentials
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Settlement Cycle
            </CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">Weekly Friday</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Direct bank transfer upon client clearance
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Currency Support
            </CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">INR & USD</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Domestic & international referral payouts
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Associate Portal Navigation & Modules */}
      <Card className="border-border/80">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Associate Workspace Directory</CardTitle>
              <CardDescription className="text-xs">
                Access your dedicated referral tools, marketing assets, and commission ledger.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs">
              7 Active Workspaces
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PORTAL_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between p-4 rounded-xl border border-border/80 bg-card hover:border-primary/40 hover:shadow-card-hover transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      {item.isPlaceholder && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          Phase 2
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-2 border-t border-border/40 flex items-center justify-between text-xs text-primary font-medium">
                    <span>Open Module</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
