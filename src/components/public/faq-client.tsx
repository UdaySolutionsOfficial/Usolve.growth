'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HelpCircle, ArrowRight, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function FaqPage() {
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All FAQs' },
    { id: 'services', label: 'Services & Delivery' },
    { id: 'working', label: 'Working with USolve' },
    { id: 'recruitment', label: 'Recruitment & Roles' },
    { id: 'commissions', label: 'Commissions & Payouts' },
    { id: 'international', label: 'International Associates' },
  ];

  const allFaqs = [
    {
      category: 'services',
      q: 'What specific services does USolve engineer?',
      a: 'We provide five core commercial disciplines: 1) High-converting Website Development (Next.js, Headless CMS, E-Commerce), 2) Custom Software Development (SaaS, internal CRM, ERPs), 3) Digital Marketing (Technical SEO, Conversion Optimization), 4) Content Creation (Brand identity, commercial video, copywriting), and 5) Meta Advertising (Facebook & Instagram paid acquisition via CAPI).',
    },
    {
      category: 'services',
      q: 'Does USolve provide fixed-price milestone delivery?',
      a: 'Yes. All client software and website development projects are quoted with explicit scopes of work, technical architecture roadmaps, and milestone-based payment schedules.',
    },
    {
      category: 'working',
      q: 'What is the standard engagement model for clients?',
      a: 'Clients engage USolve either through fixed-scope milestone contracts (for custom software and new website builds) or monthly ongoing retainers (for continuous digital marketing, Meta ad management, and cloud maintenance).',
    },
    {
      category: 'recruitment',
      q: 'Who is eligible to apply as a USolve Growth Associate?',
      a: 'We welcome independent business developers, marketing agency owners, IT consultants, freelancers, working professionals, and proactive university students. You must have access to business decision-makers and conduct yourself with professional integrity.',
    },
    {
      category: 'recruitment',
      q: 'Is prior technical or software development knowledge required?',
      a: 'No. Growth Associates do not write code or scope server architectures. USolve provides full technical sales collateral and conducts all client technical discovery calls.',
    },
    {
      category: 'commissions',
      q: 'What are the exact commission rates for Growth Associates?',
      a: 'Standard commission is ₹1,500 per qualifying client. Upon reaching 5 qualifying clients, commission increases to ₹2,000 retrospectively for all first five clients (yielding ₹10,000 total). Every subsequent qualifying client pays ₹2,000 each.',
    },
    {
      category: 'commissions',
      q: 'When does a client referral become commission-eligible?',
      a: 'A client referral becomes commission-eligible when at least 50% of the agreed project contract value has been verified as received into USolve corporate accounts.',
    },
    {
      category: 'commissions',
      q: 'How frequently are commissions disbursed?',
      a: 'Commission settlements are executed weekly every Friday via direct bank transfer. The associate portal provides itemized transaction logs and tax deduction (TDS) statements.',
    },
    {
      category: 'international',
      q: 'Can associates outside India participate?',
      a: 'Yes. International associates are welcome. Rates and settlements for international transactions are handled in USD or local currency wire transfers according to agreed terms.',
    },
    {
      category: 'recruitment',
      q: 'What happens after I submit a candidate application?',
      a: 'Our partnership team reviews applications within 24 to 48 hours. Shortlisted candidates are invited to schedule an introductory video meeting. Approved associates receive an official account invitation to join the USolve portal.',
    },
  ];

  const filteredFaqs =
    activeCategory === 'all'
      ? allFaqs
      : allFaqs.filter((f) => f.category === activeCategory);

  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="py-20 border-b border-border/80 bg-gradient-to-b from-card/80 to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary border-primary/30 bg-primary/5">
            Knowledge Base
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-foreground">
            Frequently Asked Questions
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Everything you need to know about USolve services, client engagements, and our Growth Associate referral network.
          </p>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`text-xs px-3.5 py-1.5 rounded-full border transition-all ${
                  activeCategory === cat.id
                    ? 'border-primary bg-primary text-primary-foreground font-semibold shadow-sm'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion List */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-4">
          {filteredFaqs.map((faq, idx) => (
            <div key={idx} className="p-6 rounded-2xl border border-border/80 bg-card space-y-2 shadow-sm">
              <h3 className="font-semibold text-base text-foreground flex items-center gap-2.5">
                <HelpCircle className="h-4 w-4 text-primary shrink-0" />
                {faq.q}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pl-7">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20 border-t border-border/80 bg-muted/20">
        <div className="container mx-auto max-w-4xl px-4 text-center space-y-6">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary bg-background">
            Still Have Questions?
          </Badge>
          <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">
            We Are Here to Assist
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Reach out directly to our team with any specific technical inquiries or partnership questions.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="gap-2 text-xs shadow-sm">
              <Link href="/contact">
                <MessageSquare className="h-4 w-4" />
                Contact Our Team
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-xs">
              <Link href="/join-us">Apply as Associate</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
