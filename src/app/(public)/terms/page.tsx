import React from 'react';
import type { Metadata } from 'next';
import { Badge } from '@/components/ui/badge';
import { AlertCircle } from 'lucide-react';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Terms of Service | USolve',
  description: 'General terms of service governing use of the USolve website and Growth Platform.',
  path: '/terms/',
});

export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3 pb-6 border-b border-border/60">
        <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
          Legal Agreement
        </Badge>
        <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">
          USolve Terms of Service
        </h1>
        <p className="text-xs text-muted-foreground">
          Last Updated: November 2026 • Governing general public site visitors, inquiries, and platform usage.
        </p>
      </div>

      <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Notice:</strong> This document represents an operating draft for technical compliance. Formal commercial terms for client software delivery and bespoke service agreements are executed under dedicated signed Statements of Work (SOW).
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-muted-foreground leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">1. Acceptance of Terms</h2>
          <p>
            By accessing the USolve corporate website, utilizing our public services, or submitting inquiry forms, you agree to comply with and be bound by these Terms of Service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">2. Intellectual Property Rights</h2>
          <p>
            All website designs, codebases, custom UI components, brand marks, and technical documentation published on this platform are the proprietary intellectual property of USolve Business Solutions and its licensors.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">3. Service Proposals & Commercial Contracts</h2>
          <p>
            Descriptions of services, sample deliverables, and rate cards displayed on this website represent non-binding commercial overviews. Formal engineering commitments, milestone schedules, and warranties are governed strictly by written contracts executed between USolve and authorized client representatives.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">4. Acceptable Platform Use</h2>
          <p>
            You agree not to probe, scan, or test the vulnerability of the USolve application, circumvent authentication guards, reverse-engineer proprietary code, or submit automated bot queries to our form endpoints.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-foreground">5. Governing Law</h2>
          <p>
            These terms are governed by and construed in accordance with the laws of India, with jurisdiction vested in the courts of Mumbai.
          </p>
        </section>
      </div>
    </div>
  );
}
