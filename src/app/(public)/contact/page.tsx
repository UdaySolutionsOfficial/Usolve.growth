import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Mail, MapPin, Phone, ShieldCheck, Clock, MessageSquare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ContactForm } from '@/features/inquiries/components/contact-form';
import { Skeleton } from '@/components/ui/skeleton';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Contact USolve — Website & Software Development Inquiries (Rajahmundry / India)',
  description:
    'Get a custom quote for budget-friendly website development, bespoke software, SEO, or Meta advertising from USolve Business Solutions (Rajahmundry, Andhra Pradesh, India).',
  path: '/contact/',
  keywords: [
    'contact USolve',
    'hire website developer Rajahmundry',
    'affordable software company Andhra Pradesh',
    'website quotation India',
    'Uday Solutions contact',
  ],
});

export default function ContactPage() {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="py-20 border-b border-border/80 bg-gradient-to-b from-card/80 to-background">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Badge variant="outline" className="text-xs uppercase tracking-wider text-primary border-primary/30 bg-primary/5">
            Get in Touch
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-foreground">
            Let&apos;s Engineer Your Digital Growth
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Have a project in mind, an existing system to re-architect, or a marketing question? Reach out to our solutions team.
          </p>
        </div>
      </section>

      {/* Main Content: Form + Contact Info */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12">
            {/* Contact Information & Channels */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Commercial Inquiries</h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">
                  We work closely with leadership teams to design tailored technical systems and multi-channel acquisition funnels.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3 p-4 rounded-xl border border-border/80 bg-card">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs text-foreground uppercase tracking-wider">
                      Direct Email
                    </h3>
                    <p className="text-sm font-medium text-foreground mt-0.5">contact@usolve.in</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Monitored by solutions engineering leadership.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-xl border border-border/80 bg-card">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs text-foreground uppercase tracking-wider">
                      Response SLA
                    </h3>
                    <p className="text-sm font-medium text-foreground mt-0.5">&lt; 24 Business Hours</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Detailed proposal and technical roadmap turnaround.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-xl border border-border/80 bg-card">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs text-foreground uppercase tracking-wider">
                      Operations Hub
                    </h3>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      Rajahmundry, Andhra Pradesh, India
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Serving local businesses, pan-India &amp; global client deployments.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border/60 bg-muted/20 text-xs text-muted-foreground space-y-1">
                <span className="font-semibold text-foreground block">Are you seeking employment or associate referral?</span>
                <p>
                  For candidate applications, visit our dedicated{' '}
                  <a href="/join-us" className="text-primary underline font-medium">
                    Growth Associate page
                  </a>{' '}
                  to apply directly.
                </p>
              </div>
            </div>

            {/* Business Inquiry Form */}
            <div className="lg:col-span-7">
              <Card className="border-border/80 shadow-elevated p-6 sm:p-10 bg-card">
                <CardHeader className="p-0 pb-6">
                  <CardTitle className="text-xl">Submit a Business Inquiry</CardTitle>
                  <CardDescription className="text-xs">
                    Please provide your project context. All submissions are encrypted and reviewed by executive engineers.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
                    <ContactForm />
                  </Suspense>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
