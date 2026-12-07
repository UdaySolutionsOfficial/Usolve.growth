import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Globe,
  Code2,
  Megaphone,
  Video,
  BarChart2,
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/page-header';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Website Development, Custom Software & Digital Marketing Services',
  description:
    'Budget-friendly and enterprise technology solutions from USolve (Uday Solutions) in Rajahmundry, Andhra Pradesh & India: Next.js websites, custom SaaS software, technical SEO, content creation, and Meta ads.',
  path: '/services/',
  keywords: [
    'website development company in Rajahmundry',
    'budget friendly website design India',
    'custom software development Andhra Pradesh',
    'Next.js SaaS development India',
    'digital marketing SEO agency Rajahmundry',
    'Meta advertising management India',
  ],
});

export default function ServicesPage() {
  const servicesJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Software Engineering, Website Development & Digital Marketing',
    provider: {
      '@id': 'https://growth.usolve.in/#organization',
    },
    areaServed: ['Rajahmundry', 'Andhra Pradesh', 'India', 'Worldwide'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'USolve Digital Engineering & Growth Services',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Website Development',
            description:
              'High-performance Next.js corporate websites, e-commerce platforms, and SEO-ready landing pages.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Custom Software Development',
            description:
              'Tailored SaaS products, custom CRM/ERP portals, school bus GPS tracking systems, and cloud APIs.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Digital Marketing & SEO',
            description:
              'Organic search, local SEO, AEO/GEO, and conversion rate optimization campaigns.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Content Creation',
            description:
              'Commercial video assets, B2B brand storytelling, and corporate copywriting.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Meta Advertising',
            description:
              'Facebook & Instagram paid lead acquisition campaigns with Meta Pixel and Conversions API (CAPI).',
          },
        },
      ],
    },
  };
  const servicesDetail = [
    {
      id: 'website-development',
      name: 'Website Development',
      tagline: 'High-Performance Web Platforms & Headless Architecture',
      icon: Globe,
      description:
        'We engineer fast, accessible, and conversion-focused websites that position your company as an industry authority and turn visitors into qualified sales opportunities.',
      capabilities: [
        {
          title: 'Corporate & Business Websites',
          desc: 'Modern, high-credibility digital homes tailored for B2B enterprises, consultancy firms, and tech startups.',
        },
        {
          title: 'High-Converting Landing Pages',
          desc: 'Laser-focused sales and lead-capture landing pages designed with optimal page speed and frictionless forms.',
        },
        {
          title: 'E-Commerce Platforms',
          desc: 'Scalable online storefronts with secure multi-currency payment gateways, inventory sync, and mobile checkout.',
        },
        {
          title: 'Responsive & Accessible Web Design',
          desc: 'Fluid layouts tested across desktop, tablet, and mobile devices ensuring compliance with modern accessibility standards.',
        },
        {
          title: 'Ongoing Maintenance & Retainers',
          desc: 'Proactive speed optimization, security updates, SSL monitoring, and continuous Core Web Vitals refinement.',
        },
      ],
      technologies: ['Next.js', 'React', 'Tailwind CSS', 'TypeScript', 'Node.js', 'Headless CMS', 'Cloudflare CDN'],
    },
    {
      id: 'software-development',
      name: 'Software Development',
      tagline: 'Custom SaaS, CRM & Internal Business Operating Systems',
      icon: Code2,
      description:
        'When off-the-shelf software falls short, we design and build bespoke cloud applications, workflow automations, and multi-tenant platforms tailored to your exact business rules.',
      capabilities: [
        {
          title: 'Custom Cloud Applications & SaaS',
          desc: 'Full-stack software products built from ground up with clean modular architecture and robust multi-tenant models.',
        },
        {
          title: 'Business Management & ERP Systems',
          desc: 'Automated internal operations tools connecting sales pipelines, inventory tracking, staff tasking, and payroll.',
        },
        {
          title: 'Tailored CRM Architectures',
          desc: 'Proprietary client relationship management consoles with automated deal stages, collision checks, and attribution.',
        },
        {
          title: 'Executive Dashboards & Business Intelligence',
          desc: 'Real-time telemetry and reporting portals with role-based visibility and interactive charts.',
        },
        {
          title: 'API & Webhook Ecosystems',
          desc: 'Secure REST and GraphQL endpoints connecting legacy third-party databases, banking APIs, and payment systems.',
        },
      ],
      technologies: ['PostgreSQL', 'Supabase', 'React', 'Next.js', 'Node.js', 'Docker', 'Redis', 'REST/Webhooks'],
    },
    {
      id: 'digital-marketing',
      name: 'Digital Marketing',
      tagline: 'Data-Driven Customer Acquisition & Technical SEO',
      icon: Megaphone,
      description:
        'Strategic multi-channel growth campaigns focused on sustainable organic visibility, qualified customer acquisition, and measurable return on marketing spend.',
      capabilities: [
        {
          title: 'Technical & On-Page SEO',
          desc: 'In-depth site architecture optimization, schema markup, semantic content modeling, and Core Web Vitals speed tuning.',
        },
        {
          title: 'Conversion Rate Optimization (CRO)',
          desc: 'Rigorous A/B testing, user journey heatmaps, and funnel drop-off analysis to maximize existing site traffic value.',
        },
        {
          title: 'Digital Campaign Management',
          desc: 'Integrated campaign roadmaps aligning product launches, seasonal promotions, and B2B brand awareness.',
        },
        {
          title: 'Performance Analytics & Attribution',
          desc: 'Multi-touch attribution models and automated KPI dashboards measuring true customer acquisition cost (CAC).',
        },
      ],
      technologies: ['Google Analytics 4', 'Search Console', 'Ahrefs/Semrush', 'Hotjar', 'Attribution Modeling'],
    },
    {
      id: 'content-creation',
      name: 'Content Creation',
      tagline: 'B2B Brand Identity, Commercial Video & Editorial Storytelling',
      icon: Video,
      description:
        'Compelling visual assets, brand design systems, and corporate narratives that capture executive attention and communicate complex value propositions clearly.',
      capabilities: [
        {
          title: 'Corporate Copywriting & Pitch Decks',
          desc: 'High-clarity messaging for sales decks, whitepapers, service one-pagers, and executive proposals.',
        },
        {
          title: 'Commercial Video & Motion Creatives',
          desc: 'Short-form promotional videos, product demo motion graphics, and animated social video assets.',
        },
        {
          title: 'Visual Brand Identity & Guidelines',
          desc: 'Typography scales, cohesive color palettes, icon systems, and brand style guides.',
        },
        {
          title: 'Social & Digital Marketing Creatives',
          desc: 'High-density graphic design batches for continuous organic and paid social distribution.',
        },
      ],
      technologies: ['Adobe Creative Suite', 'Figma', 'DaVinci Resolve', 'Motion Graphics', 'Typography Systems'],
    },
    {
      id: 'meta-advertising',
      name: 'Meta Advertising',
      tagline: 'Precision Paid Social Acquisition across Facebook & Instagram',
      icon: BarChart2,
      description:
        'Enterprise paid social advertising combining server-side telemetry (CAPI), audience segmentation, and multi-variant creative testing to maximize ROAS.',
      capabilities: [
        {
          title: 'Meta Conversions API (CAPI) & Pixel Setup',
          desc: 'Server-side telemetry tracking resilient against iOS browser restrictions and ad-blockers for accurate event attribution.',
        },
        {
          title: 'Audience Segmentation & Lookalike Modeling',
          desc: 'Custom audience modeling based on high-value customer LTV cohorts and behavioral intent triggers.',
        },
        {
          title: 'Creative A/B & Multi-Variant Testing',
          desc: 'Continuous creative experimentation testing visual hooks, angles, copy variants, and call-to-actions.',
        },
        {
          title: 'Full-Funnel Retargeting Architecture',
          desc: 'Strategic sequential ad delivery nurturing warm website visitors through qualification to closed sales.',
        },
      ],
      technologies: ['Meta Ads Manager', 'Conversions API (CAPI)', 'Lookalike Audiences', 'Dynamic Product Ads'],
    },
  ];

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesJsonLd) }}
      />
      {/* Services Hero Header */}
      <section className="py-20 border-b border-border/80 bg-gradient-to-b from-card/80 to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary border-primary/30 bg-primary/5">
            USolve Disciplines
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-foreground">
            Core Services & Engineering Capabilities
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            From modern web engineering to custom cloud software, brand content creation, and Meta paid advertising, our multidisciplinary team delivers verified business impact.
          </p>
        </div>
      </section>

      {/* Services Detailed List */}
      <section className="py-16 sm:py-24 space-y-16">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {servicesDetail.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.id}
                id={srv.id}
                className="rounded-3xl border border-border/80 bg-card p-6 sm:p-10 shadow-card hover:border-primary/40 transition-all scroll-mt-24 space-y-8"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border/60">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-foreground">{srv.name}</h2>
                        <p className="text-xs font-semibold text-primary">{srv.tagline}</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed pt-2">
                      {srv.description}
                    </p>
                  </div>

                  <Button asChild size="sm" className="gap-2 shrink-0 self-start lg:self-center text-xs">
                    <Link href={`/contact?service=${encodeURIComponent(srv.name)}`}>
                      <MessageSquare className="h-4 w-4" />
                      Discuss a {srv.name} Project
                    </Link>
                  </Button>
                </div>

                {/* Capabilities Grid */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
                    Key Technical Deliverables:
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {srv.capabilities.map((cap, cIdx) => (
                      <div key={cIdx} className="p-4 rounded-xl border border-border/60 bg-muted/20 space-y-1.5">
                        <h4 className="font-semibold text-xs text-foreground flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                          {cap.title}
                        </h4>
                        <p className="text-[11px] text-muted-foreground leading-relaxed pl-6">
                          {cap.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technology Badges */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/40">
                  <span className="text-[11px] font-semibold text-muted-foreground mr-2">Key Stack:</span>
                  {srv.technologies.map((tech) => (
                    <Badge key={tech} variant="outline" className="text-[10px] bg-background">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-border/80 bg-muted/20">
        <div className="container mx-auto max-w-4xl px-4 text-center space-y-6">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary bg-background">
            Collaborate With Us
          </Badge>
          <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">
            Have a Specific Project or Retainer Requirement?
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Our software architects and digital strategists are available for initial scoping conversations and detailed proposal preparation.
          </p>
          <Button asChild size="lg" className="gap-2 text-xs shadow-sm">
            <Link href="/contact">
              Schedule Scoping Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
