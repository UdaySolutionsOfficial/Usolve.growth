import React from 'react';
import type { Metadata } from 'next';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Growth Associate Program Terms | USolve',
  description:
    'Official terms governing the independent commission-based referral associate relationship, 50% qualification, and weekly payouts with USolve.',
  path: '/associate-terms/',
});

export default function AssociateTermsPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3 pb-6 border-b border-border/60">
        <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
          Partner Governance
        </Badge>
        <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">
          USolve Growth Associate Program Terms
        </h1>
        <p className="text-xs text-muted-foreground">
          Last Updated: November 2026 • Governing independent referral associates participating in the USolve Growth Platform.
        </p>
      </div>

      <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Legal Disclaimer:</strong> This document reflects the commercial agreements and operational rules established for USolve Growth Associates. It constitutes an operating framework subject to country-specific independent contractor review prior to legal execution.
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-muted-foreground leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">1. Independent Referral Partner Status</h2>
          <p>
            Participation as a USolve Growth Associate constitutes an <strong>independent commission-based referral partner relationship</strong>. It does not establish an employer-employee relationship, agency, joint venture, or partnership. Associates are not entitled to fixed salary wages, statutory employee benefits, or guaranteed income.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">2. Schedule & Autonomy</h2>
          <p>
            Associates retain full autonomy over their working hours, methodologies, and time allocation. An associate may choose flexible, part-time, or dedicated participation according to their personal preference.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">3. Commission Calculation & Schedule</h2>
          <div className="p-4 rounded-xl border bg-card space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Standard Commission:</strong> ₹1,500 per qualifying paying client.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Five-Client Milestone:</strong> Upon reaching 5 qualifying clients, the commission for all first five clients is elevated to ₹2,000 each retrospectively, yielding a cumulative milestone payout of ₹10,000.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Subsequent Clients:</strong> Client 6 and beyond earn ₹2,000 per qualifying client.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Multi-Service Provision:</strong> A single customer organization purchasing multiple service offerings simultaneously counts as one qualifying client for commission calculations.</span>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">4. Commission Eligibility Conditions</h2>
          <p>
            A client introduced by an associate becomes commission-eligible <strong>only when at least 50% of the agreed project contract value</strong> has been verified as cleared and received into official USolve bank accounts. Submitting prospect leads or participating in discussions does not create a commission entitlement until qualifying payment is verified.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">5. Settlements & Tax Compliance</h2>
          <p>
            Commission settlements are cleared weekly every Friday via direct bank transfer to the bank account registered by the associate in the Associate Portal. Payments in India are subject to applicable Tax Deducted at Source (TDS) under Section 194H of the Indian Income Tax Act. Associates outside India are responsible for their local tax compliance.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">6. Representation & Ethics</h2>
          <p>
            Associates must accurately represent USolve services and adhere to honest commercial practices. Associates shall not sign contracts on behalf of USolve, alter standard pricing sheets without written authorization, collect cash or client payments into personal accounts, or make fraudulent representations regarding delivery timelines.
          </p>
        </section>
      </div>
    </div>
  );
}
