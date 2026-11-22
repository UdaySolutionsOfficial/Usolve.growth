'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Database,
  Server,
  Users,
  Layers,
  ArrowRight,
  Lock,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { ADMIN_NAV_ITEMS } from '@/lib/constants/navigation';

export default function AdminOverviewPage() {
  const { user, profile, isSuperAdmin } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Console Overview"
        description="USolve central enterprise management system. Monitor technical infrastructure, RBAC permissions, and operational module readiness."
        breadcrumbs={[
          { label: 'Platform' },
          { label: 'Admin Console' },
          { label: 'Overview' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1.5 py-1 px-3 text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              ap-south-1 (Mumbai) Active
            </Badge>
          </div>
        }
      />

      {/* Infrastructure Telemetry Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Security Boundary
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">RLS Enforced</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              5 PostgreSQL tables guarded by Row Level Security
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Central Database
            </CardTitle>
            <Database className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">PostgreSQL 15+</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Supabase managed cluster in Mumbai region
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active Session
            </CardTitle>
            <Lock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground truncate">
              {profile?.full_name || 'Super Admin'}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1 truncate">
              {user?.email}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Release Phase
            </CardTitle>
            <Server className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-foreground">Phase 1 Complete</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Architecture & Authentication Baseline
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Module Roadmap Status Table */}
      <Card className="border-border/80">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Platform Modules Architecture Matrix</CardTitle>
              <CardDescription className="text-xs">
                Structural navigation inventory and planned implementation phase sequence.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs font-mono">
              16 Core Modules
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Module Name</TableHead>
                <TableHead>Route Path</TableHead>
                <TableHead>Phase Target</TableHead>
                <TableHead>Access Level</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ADMIN_NAV_ITEMS.map((item) => (
                <TableRow key={item.href}>
                  <TableCell className="font-medium text-xs flex items-center gap-2">
                    <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{item.title}</span>
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">
                    {item.href}
                  </TableCell>
                  <TableCell>
                    {item.isPlaceholder ? (
                      <Badge variant="secondary" className="text-[10px] font-medium">
                        Phase 2 Planned
                      </Badge>
                    ) : (
                      <Badge variant="success" className="text-[10px] font-medium">
                        Phase 1 Live
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    Super Admin
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                    >
                      Inspect
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
