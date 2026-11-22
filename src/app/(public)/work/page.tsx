'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Globe,
  Code2,
  Layers,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function WorkPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Projects' },
    { id: 'software', label: 'Software & Systems' },
    { id: 'web', label: 'Web Platforms' },
    { id: 'ecommerce', label: 'E-Commerce & Brand' },
  ];

  // Genuine verified projects from USolve platform records
  const projects = [
    {
      id: 'surya-school-bus',
      title: 'Surya School Bus Tracking System',
      category: 'software',
      categoryLabel: 'Software & IoT Logistics',
      description:
        'A comprehensive school transportation management system enabling administrative route tracking, live GPS telemetries, and automated arrival alerts for student safety.',
      technologies: ['React', 'Node.js', 'PostgreSQL', 'WebSockets', 'Google Maps API'],
      outcomes: [
        'Real-time vehicle location telemetry tracking',
        'Automated geofencing and stop notification triggers',
        'Multi-role administrative console for dispatchers and fleet managers',
      ],
      status: 'Production System',
    },
    {
      id: 'sn-olympia-fitness',
      title: 'Sn Olympia Fitness Hub',
      category: 'web',
      categoryLabel: 'Web Platform & Membership',
      description:
        'A high-converting web presence and digital membership acquisition system for a premier fitness gym, featuring dynamic class scheduling and trainer bios.',
      technologies: ['Next.js', 'Tailwind CSS', 'TypeScript', 'SEO Schema', 'WhatsApp Routing'],
      outcomes: [
        'Fast-loading mobile experience with 95+ Core Web Vitals score',
        'Direct inquiry funnel generating verified local leads',
        'Interactive class schedule and membership tier comparison',
      ],
      status: 'Live Web Platform',
    },
    {
      id: 'priyanka-jewelers',
      title: 'Priyanka Jewelers Digital Showcase',
      category: 'ecommerce',
      categoryLabel: 'E-Commerce & Luxury Catalog',
      description:
        'A bespoke digital jewelry catalog and brand showcase presenting handcrafted gold and diamond collections with high-resolution imagery and direct inquiry routing.',
      technologies: ['React', 'Modern CSS', 'Cloudflare CDN', 'Responsive Design'],
      outcomes: [
        'Optimized visual media delivery for high-resolution jewelry pieces',
        'Streamlined mobile navigation for direct WhatsApp consultation',
        'Categorized catalog architecture for bridal and festive collections',
      ],
      status: 'Live Digital Showcase',
    },
    {
      id: 'diyas-n-duas',
      title: 'DiyasNDuas E-Commerce Storefront',
      category: 'ecommerce',
      categoryLabel: 'E-Commerce Platform',
      description:
        'An online specialty retail platform offering artisanal ceremonial goods, featuring secure checkout, automated order notifications, and inventory categorization.',
      technologies: ['Next.js', 'Tailwind CSS', 'Payment Gateway Integration', 'PostgreSQL'],
      outcomes: [
        'Frictionless checkout experience optimized for domestic Indian shoppers',
        'Automated order confirmation and dispatch telemetry',
        'Dynamic festive campaign banners and promotional discount engine',
      ],
      status: 'Production Storefront',
    },
    {
      id: 'uday-solutions',
      title: 'Uday Solutions Enterprise Portal',
      category: 'web',
      categoryLabel: 'Corporate Web Platform',
      description:
        'A clean corporate technology consulting portal designed to communicate industrial enterprise IT capabilities, technical certifications, and client case studies.',
      technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
      outcomes: [
        'Enterprise positioning tailored for industrial B2B procurement',
        'Structured service tier specifications and technical download sheets',
        'Validated corporate contact and RFP submission pipeline',
      ],
      status: 'Enterprise Web Platform',
    },
  ];

  const filteredProjects =
    selectedCategory === 'all'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <div className="flex flex-col">
      {/* Work Hero Header */}
      <section className="py-20 border-b border-border/80 bg-gradient-to-b from-card/80 to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary border-primary/30 bg-primary/5">
            Verified Portfolio
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-foreground">
            Our Work & Client Deployments
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            A selection of verified web platforms, custom internal systems, and digital commercial assets engineered by USolve.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`text-xs px-3.5 py-1.5 rounded-full border transition-all ${
                  selectedCategory === cat.id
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

      {/* Projects Grid */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <Card
                key={project.id}
                className="border-border/80 flex flex-col justify-between hover:border-primary/40 transition-all overflow-hidden group shadow-card hover:shadow-card-hover"
              >
                <div className="aspect-video bg-muted/30 border-b border-border/60 p-6 flex flex-col justify-between relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px] bg-background">
                      {project.status}
                    </Badge>
                    <span className="text-[10px] font-mono text-muted-foreground uppercase">
                      {project.categoryLabel}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {project.title}
                    </h3>
                  </div>
                </div>

                <CardContent className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {project.description}
                    </p>

                    <div className="space-y-1.5 border-t border-border/60 pt-3">
                      <span className="text-[10px] font-semibold text-foreground uppercase tracking-wider block">
                        Verified Deliverables:
                      </span>
                      {project.outcomes.map((out, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{out}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border/60 flex flex-wrap gap-1.5">
                    {project.technologies.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted/60 text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Genuine Transparency Note */}
          <div className="mt-16 p-6 rounded-2xl border border-dashed border-border bg-muted/20 text-center max-w-2xl mx-auto space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Authentic Portfolio Policy
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              USolve never fabricates client case studies, ratings, or awards. Every item listed above represents genuine commercial software or web engineering completed for businesses.
            </p>
          </div>
        </div>
      </section>

      {/* Work CTA */}
      <section className="py-20 border-t border-border/80 bg-card/60">
        <div className="container mx-auto max-w-4xl px-4 text-center space-y-6">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary">
            Start Your Build
          </Badge>
          <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">
            Ready to Engineer a Tailored System for Your Business?
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Connect directly with our engineering team to review technical architecture, project scope, and fixed-price delivery milestones.
          </p>
          <Button asChild size="lg" className="gap-2 text-xs shadow-sm">
            <Link href="/contact">
              <MessageSquare className="h-4 w-4" />
              Discuss a Custom Project
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
