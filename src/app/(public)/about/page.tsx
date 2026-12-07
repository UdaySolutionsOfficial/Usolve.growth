import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  Code2,
  Sparkles,
  Target,
  Users,
  Compass,
  ArrowRight,
  Layers,
  HeartHandshake,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'About USolve (Uday Solutions) — Digital Engineering & Partner Network',
  description:
    'Founded in India (Rajahmundry, Andhra Pradesh), USolve (Uday Solutions) builds budget-friendly websites, custom software, and performance marketing alongside our worldwide Growth Associate referral network.',
  path: '/about/',
  keywords: [
    'About USolve',
    'Uday Solutions',
    'Uday Kiran USolve',
    'software company in Rajahmundry',
    'USolve partner network India',
  ],
});

export default function AboutPage() {
  const values = [
    {
      title: 'Engineered for Performance',
      description:
        'We believe every piece of software or marketing asset must produce measurable commercial value. We reject unnecessary complexity in favor of resilient, maintainable architectures.',
      icon: Code2,
    },
    {
      title: 'Full-Funnel Integration',
      description:
        'Software engineering and digital marketing should not exist in silos. We design websites and applications specifically built to support customer conversion, pixel tracking, and paid acquisition.',
      icon: Layers,
    },
    {
      title: 'Integrity & Data Isolation',
      description:
        'Enterprise trust requires rigorous database security. We enforce strict Row Level Security (RLS) and transparent referral accounting across all business relationships.',
      icon: ShieldCheck,
    },
    {
      title: 'Empowering Partners',
      description:
        'Through our Growth Associate network, we share business value with independent consultants and referral partners worldwide based on actual verified client success.',
      icon: Users,
    },
  ];

  return (
    <div className="flex flex-col">
      {/* About Hero Header */}
      <section className="py-20 border-b border-border/80 bg-gradient-to-b from-card/80 to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary border-primary/30 bg-primary/5">
            About USolve
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-foreground max-w-3xl leading-tight">
            Bridging Software Engineering and Digital Growth.
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            USolve is a software company providing website development, custom software engineering, digital marketing, content creation, and Meta advertising for modern commercial enterprises.
          </p>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
                Our Philosophy
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Technology is the Foundation. Growth is the Objective.
              </h2>
              <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                <p>
                  Many businesses struggle with fragmented vendors: web agencies that do not understand custom database architecture, software developers who disregard SEO and conversion funnels, and marketing teams running ads to broken landing pages.
                </p>
                <p>
                  At USolve, we treat technical development and marketing as one continuous discipline. A website is not just a digital brochure; it is an active sales channel. A software platform is not just code; it is a driver of operational efficiency and recurring revenue.
                </p>
              </div>

              <div className="pt-2">
                <Button asChild size="sm" className="gap-2 text-xs">
                  <Link href="/services">
                    Explore Our Service Disciplines
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* 3D Visual Asset from brand folder */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-md aspect-square rounded-3xl border border-border/80 bg-gradient-to-tr from-card via-card/50 to-muted/20 p-8 shadow-elevated flex items-center justify-center overflow-hidden">
                <img
                  src="/assets/brand/usolve-3d-ribbon-white-blue-glass.png"
                  alt="USolve Architectural Vision"
                  className="w-4/5 h-4/5 object-contain filter drop-shadow-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="py-20 border-t border-border/60 bg-muted/20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary bg-background">
              Guiding Principles
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              How We Approach Client & Partner Relationships
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, idx) => {
              const Icon = v.icon;
              return (
                <div key={idx} className="p-6 rounded-2xl border border-border bg-card space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-base text-foreground">{v.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{v.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Collaborative Model Section */}
      <section className="py-20 border-t border-border/60">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-card space-y-6">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
              Global Associate Partnership
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              A Transparent, Global Network of Referral Partners
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We operate an open, flexible referral associate program. We collaborate with independent consultants, agency leaders, and business developers who introduce verified enterprise clients. In return, we provide real-time deal tracking through the Growth Associate Portal and transparent milestone-based commission settlements.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="sm" className="text-xs gap-1.5">
                <Link href="/join-us">
                  Learn About Growth Associate Network
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="text-xs">
                <Link href="/contact">Contact Our Team</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
