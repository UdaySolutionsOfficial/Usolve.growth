import React from 'react';
import type { Metadata } from 'next';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Privacy Policy | USolve',
  description: 'USolve privacy policy detailing data handling, candidate storage, and Cloudflare Turnstile security.',
  path: '/privacy-policy/',
});

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3 pb-6 border-b border-border/60">
        <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
          Legal & Compliance
        </Badge>
        <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">
          USolve Privacy Policy
        </h1>
        <p className="text-xs text-muted-foreground">
          Last Updated: November 2026 • Effective for USolve Business Solutions and the USolve Growth Platform.
        </p>
      </div>

      <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Notice:</strong> This document represents an operating draft for technical and architectural compliance. Before full commercial deployment, review by a qualified legal professional is recommended for your jurisdiction.
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-muted-foreground leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">1. Information We Collect</h2>
          <p>
            When you visit the USolve website, apply as a Growth Associate, or submit a business inquiry, we collect relevant contact and professional information including your name, email address, phone number, location, schedule preferences, and message contents.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">2. Candidate & Associate Data Usage</h2>
          <p>
            Information submitted through candidate recruitment forms is strictly used to evaluate prospective Growth Associates, coordinate selection meetings, provision associate accounts, and issue account setup invitations. We do not sell or lease candidate details to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">3. Database Security & Row Level Security (RLS)</h2>
          <p>
            All submitted records are encrypted in transit and stored in a managed PostgreSQL database located in the Mumbai region (ap-south-1). Access is guarded by strict PostgreSQL Row Level Security (RLS) policies, ensuring that unauthorized individuals cannot access private candidate information or other associates&apos; earnings data.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">4. Spam Protection & Cloudflare Turnstile</h2>
          <p>
            To protect our public forms against bot spam and abuse, we employ Cloudflare Turnstile. Turnstile evaluates visitor interaction signals without harvesting cross-site browsing histories or personal tracking profiles.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">5. Your Data Rights</h2>
          <p>
            You have the right to request access to, correction of, or deletion of your candidate application records or business inquiries. Inquiries regarding data privacy should be directed to <strong>privacy@usolve.in</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
