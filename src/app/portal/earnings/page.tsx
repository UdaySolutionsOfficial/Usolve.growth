'use client';

import React from 'react';
import Link from 'next/link';
import {
  Wallet,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Sparkles,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function EarningsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Associate Earnings & Commission Policy"
        description="Official commission rules, verified client payout milestones, and settlement guidelines. The automated payout engine launches in Phase 4."
        breadcrumbs={[
          { label: 'Portal', href: '/portal' },
          { label: 'My Earnings' },
        ]}
        actions={
          <Button asChild size="sm" className="gap-1.5 text-xs shadow-sm">
            <Link href="/portal/prospects">
              <Sparkles className="h-4 w-4" />
              Submit Qualified Lead
            </Link>
          </Button>
        }
      />

      {/* Phase 4 Status Alert */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs text-muted-foreground leading-relaxed flex items-start gap-3">
        <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-foreground">Phase 4 Engine Under Development: </span>
          Automated payment tracking, bank UTR settlement matching, and digital tax receipts will go live in Phase 4. Your submitted referrals are already recorded, attributed, and will qualify under the rules below.
        </div>
      </div>

      {/* Official Commission Milestones */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <Badge variant="outline" className="w-fit text-[10px]">Standard Payout</Badge>
            <CardTitle className="text-xl font-bold font-mono text-foreground mt-2">
              ₹1,500 <span className="text-xs font-normal text-muted-foreground">/ client</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Earned on every single qualifying client referred to USolve.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground pt-0">
            Applicable for qualifying clients 1 through 4.
          </CardContent>
        </Card>

        <Card className="border-primary/40 bg-primary/5">
          <CardHeader className="pb-2">
            <Badge variant="default" className="w-fit text-[10px]">5-Client Milestone</Badge>
            <CardTitle className="text-xl font-bold font-mono text-primary mt-2">
              ₹10,000 <span className="text-xs font-normal text-muted-foreground">milestone total</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Retrospective bonus: All first 5 clients upgraded to ₹2,000 each!
            </CardDescription>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground pt-0">
            5 clients × ₹2,000 = ₹10,000 total lump-sum payout.
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <Badge variant="secondary" className="w-fit text-[10px]">Subsequent Clients</Badge>
            <CardTitle className="text-xl font-bold font-mono text-foreground mt-2">
              ₹2,000 <span className="text-xs font-normal text-muted-foreground">/ client</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Every 6th and subsequent qualifying client earns the higher ₹2,000 rate.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground pt-0">
            Uncapped referral potential with weekly settlements.
          </CardContent>
        </Card>
      </div>

      {/* Transparent Business Rules Checklist */}
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle className="text-sm font-bold text-foreground">
            Eligibility & Settlement Rules
          </CardTitle>
          <CardDescription className="text-xs">
            Review how client payments and commission qualifications are audited
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs text-muted-foreground">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-foreground">50% Verification Threshold:</strong> A referred client becomes commission-eligible when at least 50% of the agreed project value has been verified as received by USolve.
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-foreground">Multi-Service Rule:</strong> One customer purchasing multiple USolve services (e.g. Website + Meta Ads + Content) counts as one qualified referral client.
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-foreground">Weekly Payouts:</strong> Cleared commission balances are disbursed weekly on Fridays directly to your verified bank account.
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-foreground">Performance Discretion:</strong> Executive management may grant additional performance bonuses for high-value enterprise accounts.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
