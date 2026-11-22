import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Code2,
  Globe,
  Megaphone,
  Video,
  BarChart2,
  ShieldCheck,
  Users,
  Sparkles,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  ArrowUpRight,
  MessageSquare,
  HelpCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { siteConfig } from '@/config/site';

export default function HomePage() {
  const serviceCards = [
    {
      id: 'website-development',
      name: 'Website Development',
      badge: 'High Conversion',
      description:
        'High-performance corporate web platforms, bespoke web design, and headless CMS architectures engineered for speed, SEO, and enterprise conversion.',
      icon: Globe,
      features: ['Modern Next.js & React Architectures', 'Core Web Vitals & Speed Optimization', 'Corporate & E-Commerce Platforms', 'Enterprise CMS & CDN Delivery'],
    },
    {
      id: 'software-development',
      name: 'Software Development',
      badge: 'Enterprise Architecture',
      description:
        'Tailored SaaS platforms, internal business management systems, custom CRM pipelines, and scalable multi-tenant cloud architectures.',
      icon: Code2,
      features: ['Custom Business Operating Systems', 'Database Architecture & Security', 'API & Webhook Infrastructure', 'PostgreSQL & Multi-tenant RBAC'],
    },
    {
      id: 'digital-marketing',
      name: 'Digital Marketing',
      badge: 'Performance Growth',
      description:
        'Data-driven multi-channel customer acquisition, technical SEO, and conversion rate optimization (CRO) strategies.',
      icon: Megaphone,
      features: ['Technical & Organic SEO Growth', 'Conversion Funnel Engineering', 'Digital Campaign Management', 'Performance Attribution & Analytics'],
    },
    {
      id: 'content-creation',
      name: 'Content Creation',
      badge: 'Visual Branding',
      description:
        'High-impact visual narratives, promotional commercial video assets, corporate copywriting, and brand design assets.',
      icon: Video,
      features: ['B2B Brand Identity & Design Systems', 'Promotional & Social Creatives', 'Corporate Copywriting & Storytelling', 'Multi-format Marketing Assets'],
    },
    {
      id: 'meta-advertising',
      name: 'Meta Advertising',
      badge: 'ROAS Optimization',
      description:
        'End-to-end paid social advertising across Facebook & Instagram with precision targeting, pixel telemetry, and audience retargeting.',
      icon: BarChart2,
      features: ['Meta Pixel & CAPI Conversions API', 'Audience Segmentation & Lookalikes', 'Creative A/B Multi-variant Testing', 'Lead Generation & Sales Retargeting'],
    },
  ];

  const approaches = [
    {
      step: '01',
      title: 'Strategic Architecture',
      description: 'We analyze your commercial model, tech stack requirements, and target customer behavior before writing a single line of code.',
    },
    {
      step: '02',
      title: 'Precision Engineering',
      description: 'Full-stack systems and high-converting creative assets crafted using modern, robust standards without bloated legacy frameworks.',
    },
    {
      step: '03',
      title: 'Telemetry & Verification',
      description: 'Rigorous security testing, speed optimization, and end-to-end analytics tracking installed prior to production rollout.',
    },
    {
      step: '04',
      title: 'Scalable Growth',
      description: 'Ongoing maintenance, performance marketing iterations, and architectural scaling as your business expands.',
    },
  ];

  const associateSteps = [
    {
      num: '1',
      title: 'Apply Online',
      desc: 'Submit your candidate application detailing your background, schedule preference, and industry network.',
    },
    {
      num: '2',
      title: 'Attend Selection Meeting',
      desc: 'Brief virtual session with our partnership director to align on USolve offerings, terms, and pitch collateral.',
    },
    {
      num: '3',
      title: 'Receive Official Invitation',
      desc: 'Get your secure one-time onboarding link to set your password and access the private Associate Portal.',
    },
    {
      num: '4',
      title: 'Introduce Prospects & Earn',
      desc: 'Recommend genuine businesses needing tech or marketing. Earn standard ₹1,500–₹2,000 per qualifying client.',
    },
  ];

  const homeFaqs = [
    {
      q: 'What types of companies does USolve work with?',
      a: 'We partner with startups, growing SMBs, and established enterprises requiring high-performance websites, custom SaaS tools, or revenue-driven marketing and advertising.',
    },
    {
      q: 'What is a USolve Growth Associate?',
      a: 'A Growth Associate is an independent, commission-based referral partner who introduces businesses needing software, websites, or marketing to USolve. It is a flexible, performance-driven opportunity, not salaried employment.',
    },
    {
      q: 'When does an introduced client become commission-eligible?',
      a: 'A client becomes commission-eligible once at least 50% of the agreed project value has been verified as received by USolve.',
    },
    {
      q: 'How does USolve ensure data privacy and system security?',
      a: 'All platform interactions are backed by PostgreSQL Row Level Security (RLS) hosted in the secure Mumbai ap-south-1 region, with zero client-side master secrets and Cloudflare Turnstile protection.',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* 1. Cinematic Hero Section */}
      <section className="relative overflow-hidden border-b border-border/80 bg-gradient-to-b from-card/80 via-background to-background py-20 sm:py-32">
        {/* Subtle decorative background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>Next-Generation Digital Growth Partner</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-foreground leading-[1.08]">
                Turning Ideas Into <br />
                <span className="text-primary bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                  Digital Experiences.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
                USolve builds websites, software, and digital marketing solutions that help businesses grow. From custom cloud systems to high-converting advertising funnels, we deliver engineered business outcomes.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Button asChild size="lg" className="gap-2 shadow-sm text-sm">
                  <Link href="/services">
                    Explore Our Services
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="text-sm">
                  <Link href="/join-us">Join Our Team as Associate</Link>
                </Button>
              </div>

              {/* Service Badges */}
              <div className="pt-6 border-t border-border/60 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Web & Software Engineering
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Digital & Meta Ads
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Global Associate Network
                </span>
              </div>
            </div>

            {/* Hero 3D Visual Composition */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-md aspect-square rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card/50 to-muted/20 p-8 shadow-elevated flex items-center justify-center group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-transparent opacity-60" />

                <img
                  src="/assets/brand/usolve-3d-crystalline-sapphire-cyan.png"
                  alt="USolve Engineered Brand Architecture"
                  className="relative z-10 w-4/5 h-4/5 object-contain filter drop-shadow-2xl transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute bottom-4 left-4 right-4 z-20 rounded-xl border border-border/60 bg-background/80 backdrop-blur-md p-3 text-xs flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-medium text-foreground">USolve Systems Core</span>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">v2.0 • Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Introduction */}
      <section className="py-20 border-b border-border/60">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
              Who We Are
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              An Agile Partner for the Modern Digital Economy
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              We bridge software engineering, brand storytelling, and performance acquisition under one cohesive roof. Instead of dealing with separate design agencies, independent programmers, and media buyers, USolve provides an integrated growth engine designed to scale client revenue.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Services Overview */}
      <section className="py-20 sm:py-28">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Five Specialized Pillars
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground mt-1">
                USolve Core Capabilities
              </h2>
            </div>
            <Button asChild variant="outline" size="sm" className="gap-1.5 self-start sm:self-auto text-xs">
              <Link href="/services">
                View All Services Details
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {serviceCards.map((srv) => {
              const Icon = srv.icon;
              return (
                <Card key={srv.id} className="border-border/80 flex flex-col justify-between hover:border-primary/40 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge variant="outline" className="text-[10px] bg-muted/40">
                        {srv.badge}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{srv.name}</CardTitle>
                    <CardDescription className="text-xs leading-relaxed mt-1">
                      {srv.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <ul className="space-y-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
                      {srv.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}

            {/* Growth Associate Card in Grid */}
            <Card className="border-primary/40 bg-gradient-to-br from-primary/[0.04] to-transparent flex flex-col justify-between sm:col-span-2 lg:col-span-1">
              <CardHeader>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Users className="h-5 w-5" />
                  </div>
                  <Badge variant="success" className="text-[10px]">
                    Referral Network
                  </Badge>
                </div>
                <CardTitle className="text-lg">Growth Associate Network</CardTitle>
                <CardDescription className="text-xs leading-relaxed mt-1">
                  Connect businesses to USolve. Earn ₹1,500 standard commission per qualifying client, with ₹10,000 paid at your 5-client milestone.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button asChild size="sm" className="w-full gap-2 text-xs">
                  <Link href="/join-us">
                    Apply to Join Network
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. Why USolve */}
      <section className="py-20 border-t border-border/60 bg-muted/20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary mb-2">
              The USolve Difference
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Why Forward-Thinking Businesses Choose USolve
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Outcome-Driven Focus</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                We design and build around business metrics: revenue, customer conversion, and technical uptime, not vanity metrics.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Clean, Scalable Architecture</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Modern Next.js, React, and PostgreSQL foundations that don't crumble as transaction volume or traffic multiplies.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Transparent Operations</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Clear scopes, verified milestones, and transparent commission accounting for both clients and growth associates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Our Approach / How We Work */}
      <section className="py-20 sm:py-28">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Delivery Methodology
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-foreground mt-1">
              How We Execute Client Solutions
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {approaches.map((app) => (
              <div key={app.step} className="p-6 rounded-2xl border border-border bg-card space-y-3 relative group">
                <div className="text-2xl font-mono font-bold text-primary/40 group-hover:text-primary transition-colors">
                  {app.step}
                </div>
                <h3 className="font-semibold text-base text-foreground">{app.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{app.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Verified Project Showcase Structure */}
      <section className="py-20 border-t border-border/60 bg-card/40">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Engineered Solutions
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground mt-1">
                Selected Work & Systems
              </h2>
            </div>
            <Button asChild variant="outline" size="sm" className="gap-1.5 self-start sm:self-auto text-xs">
              <Link href="/work">
                Explore Full Case Studies
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Real project case studies from USolve portfolio directory */}
            <div className="rounded-2xl border border-border overflow-hidden bg-card group hover:border-primary/40 transition-all flex flex-col justify-between">
              <div className="aspect-video bg-muted/40 relative flex items-center justify-center p-6 border-b border-border/60">
                <div className="text-center space-y-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">Web & Logistics</span>
                  <h4 className="text-base font-bold text-foreground">Surya School Bus Tracking System</h4>
                </div>
              </div>
              <div className="p-6 space-y-2">
                <Badge variant="outline" className="text-[10px]">Production System</Badge>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Real-time school bus GPS tracking management console with route administration and parent notification telemetries.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-border overflow-hidden bg-card group hover:border-primary/40 transition-all flex flex-col justify-between">
              <div className="aspect-video bg-muted/40 relative flex items-center justify-center p-6 border-b border-border/60">
                <div className="text-center space-y-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">E-Commerce & Branding</span>
                  <h4 className="text-base font-bold text-foreground">Sn Olympia Fitness Brand Portal</h4>
                </div>
              </div>
              <div className="p-6 space-y-2">
                <Badge variant="outline" className="text-[10px]">High-Converting Web</Badge>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Modern fitness studio membership acquisition portal with dynamic schedule selectors, class booking, and brand identity.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-border overflow-hidden bg-card group hover:border-primary/40 transition-all flex flex-col justify-between">
              <div className="aspect-video bg-muted/40 relative flex items-center justify-center p-6 border-b border-border/60">
                <div className="text-center space-y-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">Commercial Branding</span>
                  <h4 className="text-base font-bold text-foreground">Priyanka Jewelers Digital Showcase</h4>
                </div>
              </div>
              <div className="p-6 space-y-2">
                <Badge variant="outline" className="text-[10px]">Digital Catalog</Badge>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Luxury jewelry collection showcase with rich visual galleries, WhatsApp inquiry routing, and mobile-optimized layouts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Join USolve Network & Associate Opportunity */}
      <section className="py-20 sm:py-28 border-t border-border/60 bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <Badge variant="outline" className="text-xs font-semibold uppercase tracking-wider border-primary/30 text-primary bg-primary/5">
                Worldwide Referral Partnership
              </Badge>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
                Become a USolve Growth Associate
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Connect your business network to USolve's engineering and marketing services. Participate part-time, full-time, or flexibly. Earn transparent commissions on qualifying paying clients with dedicated dashboard tracking.
              </p>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-xl border bg-card/60">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-foreground">Standard Commission: ₹1,500</h4>
                    <p className="text-[11px] text-muted-foreground">Paid on qualifying client projects when 50% invoice value is cleared.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl border bg-card/60">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-foreground">5-Client Milestone: ₹10,000 Total</h4>
                    <p className="text-[11px] text-muted-foreground">Commission increases to ₹2,000 for all first 5 clients retrospectively upon hitting 5 qualifying clients.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl border bg-card/60">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-foreground">Weekly Friday Settlements</h4>
                    <p className="text-[11px] text-muted-foreground">Direct bank transfer with transparent ledger accounting.</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Button asChild size="lg" className="text-xs gap-2">
                  <Link href="/join-us">
                    Apply as Growth Associate
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="text-xs">
                  <Link href="/how-it-works">Learn How It Works</Link>
                </Button>
              </div>
            </div>

            {/* Associate Visual Cards */}
            <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
              {associateSteps.map((s) => (
                <div key={s.num} className="p-5 rounded-2xl border border-border bg-card space-y-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs">
                    {s.num}
                  </div>
                  <h4 className="font-semibold text-sm text-foreground">{s.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Frequently Asked Questions */}
      <section className="py-20 border-t border-border/60">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
              Got Questions?
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {homeFaqs.map((faq, idx) => (
              <div key={idx} className="p-6 rounded-2xl border border-border bg-card space-y-2">
                <h3 className="font-semibold text-base text-foreground flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-primary shrink-0" />
                  {faq.q}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>

          <div className="text-center pt-2">
            <Button asChild variant="outline" size="sm" className="text-xs">
              <Link href="/faq">View Full FAQ Directory</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 9. Strong Contact CTA */}
      <section className="py-20 border-t border-border/60 bg-gradient-to-t from-card/80 to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-gradient-to-r from-primary/10 via-card to-card p-8 sm:p-14 text-center space-y-6 max-w-4xl mx-auto shadow-elevated">
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary bg-background">
              Start a Conversation
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-foreground">
              Ready to Accelerate Your Digital Growth?
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Whether you need an enterprise web platform, custom SaaS architecture, or a high-converting advertising campaign, let's discuss your roadmap.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button asChild size="lg" className="text-xs gap-2 shadow-sm">
                <Link href="/contact">
                  <MessageSquare className="h-4 w-4" />
                  Discuss Your Project
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-xs">
                <Link href="/join-us">Apply as Growth Associate</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
