'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  CheckCircle2,
  Users,
  Target,
  Wallet,
  Calendar,
  Globe,
  ArrowDown,
  ShieldAlert,
  HelpCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { CandidateApplicationForm } from '@/features/recruitment/components/candidate-application-form';

export default function JoinUsPage() {
  const formRef = useRef<HTMLDivElement>(null);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const associateFaqs = [
    {
      q: 'Can students or working professionals apply?',
      a: 'Yes! The Growth Associate program is designed with full schedule flexibility (Part-time, Full-time, or Flexible hours). You can participate alongside your studies, full-time employment, or independent consulting business.',
    },
    {
      q: 'Is this a fixed-salary or compulsory 9-to-5 job?',
      a: 'No. This is an independent, performance-based referral partner relationship. Earnings are directly tied to qualifying paying clients introduced by you who clear milestones with USolve.',
    },
    {
      q: 'How does the commission model work?',
      a: 'You earn a standard ₹1,500 on qualifying clients. When you reach your 5-client milestone, your commission for all first 5 clients is retroactively elevated to ₹2,000 each (yielding ₹10,000 total). Every subsequent qualifying client pays ₹2,000 each.',
    },
    {
      q: 'When does an introduced client become commission-eligible?',
      a: 'A client becomes commission-eligible when at least 50% of the agreed project contract value has been verified as received by USolve.',
    },
    {
      q: 'Can I participate if I reside outside India?',
      a: 'Yes. USolve accepts international associates. International client projects and settlements are handled via wire or international transfer, subject to country-specific regulatory and tax guidelines.',
    },
    {
      q: 'When are commission settlements processed?',
      a: 'Standard settlements are executed weekly every Friday via direct bank transfer. The platform also supports an Emergency Payout request mechanism for eligible cleared earnings.',
    },
    {
      q: 'Is prior software or technical experience required?',
      a: 'No technical coding knowledge is necessary. USolve handles all software engineering, scoping calls, client proposals, and project delivery. Your role is identifying businesses that need websites, software, digital marketing, or Meta ads and introducing them to our team.',
    },
    {
      q: 'What is the selection and onboarding process?',
      a: 'Submit the application form below. Our partnership directors review submissions daily. If approved, you will attend a brief virtual meeting, receive a secure one-time onboarding link, set your password, and enter the private Associate Portal.',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 sm:py-28 border-b border-border/80 bg-gradient-to-b from-card/80 via-background to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>Worldwide Referral Partner Network</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-foreground leading-[1.08]">
                Become a USolve <br />
                <span className="text-primary bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                  Growth Associate.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Turn your professional network into recurring income. Connect businesses that need high-performance websites, custom software, digital marketing, or Meta advertising to USolve.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Button
                  size="lg"
                  onClick={scrollToForm}
                  className="gap-2 text-sm font-semibold shadow-elevated bg-primary hover:bg-primary/90 px-8 py-6 text-base"
                >
                  I'M INTERESTED — APPLY NOW
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button asChild variant="outline" size="lg" className="text-sm">
                  <Link href="/how-it-works">Review Step-by-Step Flow</Link>
                </Button>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-primary" />
                  Flexible Schedule
                </span>
                <span className="flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-emerald-500" />
                  Weekly Friday Settlements
                </span>
                <span className="flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-blue-500" />
                  India & Worldwide Eligibility
                </span>
              </div>
            </div>

            {/* Visual Card Composition */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-md rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-elevated space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-border/60">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold">
                      ₹
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">Commission Structure</h4>
                      <p className="text-[11px] text-muted-foreground">Clear, transparent rules</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px] bg-muted/40">Verified Payouts</Badge>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-muted/30 border border-border/40">
                    <div>
                      <p className="font-semibold text-foreground">Standard Commission</p>
                      <p className="text-[10px] text-muted-foreground">Per qualifying paying client</p>
                    </div>
                    <span className="font-bold text-base text-foreground font-mono">₹1,500</span>
                  </div>

                  <div className="flex justify-between items-center p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-950 dark:text-emerald-200">
                    <div>
                      <p className="font-semibold text-emerald-700 dark:text-emerald-300">5-Client Milestone Bonus</p>
                      <p className="text-[10px] text-emerald-600/80 dark:text-emerald-400">₹2,000 retrospective on all 5</p>
                    </div>
                    <span className="font-bold text-base font-mono text-emerald-600 dark:text-emerald-400">₹10,000</span>
                  </div>

                  <div className="flex justify-between items-center p-3 rounded-xl bg-muted/30 border border-border/40">
                    <div>
                      <p className="font-semibold text-foreground">Subsequent Clients</p>
                      <p className="text-[10px] text-muted-foreground">Client 6 and onward</p>
                    </div>
                    <span className="font-bold text-base text-foreground font-mono">₹2,000 each</span>
                  </div>
                </div>

                <p className="text-[11px] text-muted-foreground leading-relaxed italic border-t border-border/40 pt-3">
                  * A client becomes commission-eligible when at least 50% of agreed project value is verified as received by USolve.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Overview & Key Parameters */}
      <section className="py-20 border-b border-border/60">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
              Program Transparency
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              How the Associate Opportunity Operates
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We provide full transparency. You focus on connecting business decision-makers; our technical team handles all project estimation, sales presentations, contracting, and delivery.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="border-border/80">
              <CardHeader>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-2">
                  <Users className="h-5 w-5" />
                </div>
                <CardTitle className="text-base">Who Can Apply?</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  Business developers, agency founders, independent IT consultants, freelancers, working professionals, and university students with strong local or online business networks.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border/80">
              <CardHeader>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
                  <Target className="h-5 w-5" />
                </div>
                <CardTitle className="text-base">Your Core Responsibility</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  Identify companies that need a website rebuild, bespoke SaaS software, digital marketing campaigns, or Meta advertising. Submit prospective client details into your private portal.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border/80">
              <CardHeader>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 mb-2">
                  <Calendar className="h-5 w-5" />
                </div>
                <CardTitle className="text-base">Weekly Settlement Cycle</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  Verified commission earnings are automatically cleared every Friday via direct bank transfer with itemized accounting vouchers and tax deduction (TDS) receipts.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Candidate Application Form Section */}
      <section ref={formRef} id="apply-form" className="py-20 sm:py-28 bg-muted/20 scroll-mt-16">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-3">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary bg-background">
              Step 1 of Onboarding
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Candidate Application Form
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
              Please provide accurate professional information. Our partnership team reviews all applications and responds within 24 to 48 hours.
            </p>
          </div>

          <Card className="border-border/80 shadow-elevated p-6 sm:p-10 bg-card">
            <CandidateApplicationForm />
          </Card>
        </div>
      </section>

      {/* Program FAQs */}
      <section className="py-20 border-t border-border/60">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
              Associate FAQs
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Questions About Becoming an Associate?
            </h2>
          </div>

          <div className="space-y-4">
            {associateFaqs.map((faq, idx) => (
              <div key={idx} className="p-6 rounded-2xl border border-border bg-card space-y-2">
                <h3 className="font-semibold text-sm sm:text-base text-foreground flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-primary shrink-0" />
                  {faq.q}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
