import React from 'react';
import { LucideIcon, Layers, ShieldCheck, Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from './page-header';
import type { BreadcrumbItem } from '@/types/navigation';

interface PlaceholderModuleProps {
  title: string;
  moduleKey: string;
  description: string;
  plannedPhase?: string;
  icon: LucideIcon;
  breadcrumbs: BreadcrumbItem[];
  plannedCapabilities: string[];
}

export function PlaceholderModule({
  title,
  description,
  plannedPhase = 'Phase 2',
  icon: Icon,
  breadcrumbs,
  plannedCapabilities,
}: PlaceholderModuleProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        actions={
          <Badge variant="outline" className="gap-1.5 py-1 px-3 text-xs bg-muted/40">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            Scheduled for {plannedPhase}
          </Badge>
        }
      />

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 border-border/80">
          <CardHeader>
            <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
              <Layers className="h-4 w-4" />
              Module Roadmap & Technical Boundary
            </div>
            <CardTitle className="text-xl">Engineering Scope for {title}</CardTitle>
            <CardDescription>
              This route and navigation entry is established in Phase 1 as part of the core platform hierarchy.
              The underlying database migrations, API routes, and administrative workflows will be delivered
              in their respective phase sequence to preserve data integrity and prevent premature architectural debt.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <h4 className="text-sm font-semibold text-foreground">Planned Capabilities:</h4>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {plannedCapabilities.map((capability, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-lg border bg-muted/20 text-xs text-foreground/90 leading-relaxed"
                >
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-primary/10 text-primary font-medium text-[10px]">
                    {idx + 1}
                  </div>
                  <span>{capability}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader>
            <div className="flex items-center gap-2 text-muted-foreground text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" />
              Security & Permissions
            </div>
            <CardTitle className="text-base">RBAC Guard Active</CardTitle>
            <CardDescription className="text-xs">
              This module requires authenticated elevated role verification. Access is guarded by central Supabase
              auth session checking and database-level RLS policies.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-md bg-muted/50 p-3 text-xs space-y-1.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-muted-foreground">Required Role:</span>
                <span className="text-primary font-semibold">Super Admin</span>
              </div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-muted-foreground">RLS Policy:</span>
                <span className="text-foreground">Enforced</span>
              </div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-muted-foreground">Telemetry:</span>
                <span className="text-foreground">Audit logged</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
