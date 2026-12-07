import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Users, Sparkles, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Careers & Remote Growth Associate Opportunities — Join USolve',
  description:
    'Explore remote commission-based Growth Associate opportunities for students, homemakers, and freelancers plus engineering & creative roles at USolve (Uday Solutions).',
  path: '/careers/',
  keywords: [
    'USolve careers',
    'Uday Solutions jobs',
    'remote part time jobs India',
    'growth associate jobs work from home',
    'software engineering careers Rajahmundry',
  ],
});

export default function CareersPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        title="Careers & Growth Associate Program"
        description="Collaborate with USolve as a technology team member or earn transparent commissions as an authorized referral partner."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Careers & Associates' },
        ]}
        actions={
          <Button asChild variant="outline" size="sm" className="gap-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Overview
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border/80">
          <CardHeader>
            <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
              <Users className="h-4 w-4" />
              Referral Partnership
            </div>
            <CardTitle className="text-xl">Growth Associate Network</CardTitle>
            <CardDescription className="text-xs leading-relaxed">
              Designed for consultants, agency owners, business developers, and industry professionals who connect businesses needing software, marketing, or branding to USolve.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Associate Program Highlights:
              </h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Tiered commissions in INR and USD on verified closed business
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Dedicated Associate Portal with real-time deal stage tracking
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Official pitch materials, service decks, and contract support
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Weekly settlement calendar and automated payout ledger (Phase 2)
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t">
              <Badge variant="outline" className="text-xs bg-muted/40">
                Phase 2: Formal candidate intake & interview workflow
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="h-4 w-4" />
              Core Engineering & Delivery
            </div>
            <CardTitle className="text-xl">Engineering & Creative Opportunities</CardTitle>
            <CardDescription className="text-xs leading-relaxed">
              We look for engineers, designers, copywriters, and performance media buyers dedicated to producing world-class client results.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Active Hiring Disciplines:
              </h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Full-stack React & Next.js Engineers
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  PostgreSQL & Cloud Infrastructure Architects
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Meta Advertising Media Buyers & Conversion Strategists
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  B2B Copywriters & Motion Video Designers
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t">
              <Badge variant="outline" className="text-xs bg-muted/40">
                Direct inquiries: recruitment@usolve.in
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
