import React from 'react';
import Link from 'next/link';
import { ArrowRight, Code2, Globe, Megaphone, Video, BarChart2, ShieldCheck, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { siteConfig } from '@/config/site';

export default function HomePage() {
  const serviceIcons = [Globe, Code2, Megaphone, Video, BarChart2];

  return (
    <div className="flex flex-col">
      {/* Editorial Corporate Hero */}
      <section className="relative overflow-hidden border-b border-border/80 bg-gradient-to-b from-card/80 to-background py-20 sm:py-28">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <Badge variant="outline" className="px-3 py-1 text-xs font-medium border-primary/30 text-primary bg-primary/5">
              USolve Growth Platform — Phase 1 Technical Foundation
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-foreground leading-[1.1]">
              Architecting Digital Growth for <span className="text-primary">Modern Enterprises</span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              USolve empowers forward-thinking companies through engineered software solutions, high-converting digital platforms, strategic brand content, and performance advertising.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button asChild size="lg" className="gap-2 shadow-sm">
                <Link href="/services">
                  Explore Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/careers">Growth Associate Program</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Portfolio Foundation */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Core Capabilities
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground mt-1">
                USolve Specialized Disciplines
              </h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Five specialized service pillars designed to accelerate client revenue, brand equity, and technology infrastructure.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {siteConfig.services.map((service, index) => {
              const Icon = serviceIcons[index % serviceIcons.length];
              return (
                <Card key={service.id} className="border-border/80 flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-3">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                    <CardDescription className="text-xs leading-relaxed">
                      {service.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <ul className="space-y-1.5 border-t border-border/60 pt-4 text-xs text-muted-foreground">
                      {service.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary/60" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}

            {/* Growth Associate Network Card */}
            <Card className="border-primary/30 bg-primary/[0.02] flex flex-col justify-between sm:col-span-2 lg:col-span-1">
              <CardHeader>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-3">
                  <Users className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Growth Associate Network</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  Join USolve as a verified referral partner. Recommend quality enterprise clients and earn transparent tiered commissions with dedicated dashboard tracking.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button asChild variant="outline" size="sm" className="w-full gap-2 border-primary/30">
                  <Link href="/careers">
                    Learn About Associate Program
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Engineering Architecture Pillar Notice */}
      <section className="border-t border-border/80 bg-muted/20 py-12">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
                  <ShieldCheck className="h-4 w-4" />
                  Architectural Standard
                </div>
                <h3 className="text-lg font-bold text-foreground">
                  Unified Platform & Central Database Foundation
                </h3>
                <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                  Public corporate website, administrative business console, and private associate portal share a unified Next.js App Router codebase, Tailwind design system, and central Supabase PostgreSQL database with strict Row Level Security.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild variant="outline" size="sm">
                  <Link href="/login">Corporate Login</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/admin">Admin Console</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
