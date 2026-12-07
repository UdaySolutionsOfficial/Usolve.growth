import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Compass,
  FileCheck,
  Video,
  UserCheck,
  Mail,
  LayoutDashboard,
  Target,
  Send,
  Wallet,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'How the USolve Growth Associate Program Works — Step-by-Step Guide',
  description:
    'Step-by-step guide to earning ₹1,500–₹2,000 per client referral remotely from home with zero coding: apply online, complete welcome call, submit leads, and get paid directly via UPI or bank transfer.',
  path: '/how-it-works/',
  keywords: [
    'how USolve Growth Associate works',
    'refer and earn step by step India',
    'remote part time referral workflow',
    'earn commission without coding India',
  ],
});

export default function HowItWorksPage() {
  const steps = [
    {
      step: '01',
      title: 'Discover the Opportunity',
      desc: 'Learn about USolve services (Web, Software, SEO, Content, Meta Ads) and our flexible, performance-driven referral partnership model.',
      icon: Compass,
    },
    {
      step: '02',
      title: 'Submit Candidate Application',
      desc: 'Complete our online application form with your background, participation schedule preference, and industry network.',
      icon: FileCheck,
    },
    {
      step: '03',
      title: 'Attend Selection Meeting',
      desc: 'Participate in a brief 15-minute virtual video call with a USolve director to review expectations, service pitch kits, and commission terms.',
      icon: Video,
    },
    {
      step: '04',
      title: 'Candidate Approval',
      desc: 'Upon review, your application is accepted and a formal independent associate agreement is provisioned.',
      icon: UserCheck,
    },
    {
      step: '05',
      title: 'Receive Secure Account Invitation',
      desc: 'Receive an automated branded invitation link sent via Resend. Open the link to set your private password.',
      icon: Mail,
    },
    {
      step: '06',
      title: 'Access the Associate Portal',
      desc: 'Log into your dedicated workspace at /portal to view official service rate cards, pitch decks, and live deal trackers.',
      icon: LayoutDashboard,
    },
    {
      step: '07',
      title: 'Identify Prospective Clients',
      desc: 'Engage businesses in your network that need high-converting websites, bespoke internal software, or paid Meta ad campaigns.',
      icon: Target,
    },
    {
      step: '08',
      title: 'Forward Genuine Prospects',
      desc: 'Submit prospect details into your portal. Our technical team handles client scoping calls, sales presentations, and contracts.',
      icon: Send,
    },
    {
      step: '09',
      title: 'Earn Verified Commission',
      desc: 'Receive ₹1,500 standard commission per client once 50% invoice value is cleared, rising to ₹2,000 for all first 5 at your milestone.',
      icon: Wallet,
    },
  ];

  const howToJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Earn Remote Referral Commissions as a USolve Growth Associate',
    description:
      'Step-by-step workflow to join USolve for free, refer business clients needing websites or software, and earn ₹1,500–₹2,000 per verified client.',
    totalTime: 'PT5M',
    step: steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.title,
      text: s.desc,
    })),
  };

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      {/* Header */}
      <section className="py-20 border-b border-border/80 bg-gradient-to-b from-card/80 to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary border-primary/30 bg-primary/5">
            Step-By-Step Journey
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-foreground">
            How the Growth Associate Workflow Works
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            From initial application to attending your selection meeting, onboarding into the portal, and earning weekly commission settlements.
          </p>
        </div>
      </section>

      {/* 9-Step Sequence */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {steps.map((st) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.step}
                  className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6 hover:border-primary/40 transition-all shadow-sm"
                >
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-2xl font-bold text-primary/40">{st.step}</span>
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-foreground">{st.title}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {st.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Operational Boundaries Notice */}
          <div className="mt-12 p-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 text-xs text-amber-900 dark:text-amber-200 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm text-amber-800 dark:text-amber-300">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Operational Governance & Clear Boundaries
            </div>
            <p className="leading-relaxed">
              Referral associates act strictly as independent referral introducers. Growth Associates do not negotiate binding legal contracts, verify client bank payments, approve client work deliverables, or alter internal financial records. All commercial pricing, payment verification, and technical deliverables are managed exclusively by authorized USolve corporate directors.
            </p>
          </div>

          <div className="text-center pt-12">
            <Button asChild size="lg" className="gap-2 text-xs shadow-sm">
              <Link href="/join-us">
                Submit Your Associate Application
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
