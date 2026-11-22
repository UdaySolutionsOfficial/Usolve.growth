import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/page-header';
import { siteConfig } from '@/config/site';

export default function ServicesPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        title="Services & Capabilities"
        description="Comprehensive digital engineering, growth marketing, and creative production solutions engineered by USolve."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services' },
        ]}
        actions={
          <Button asChild variant="outline" size="sm" className="gap-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Overview
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        {siteConfig.services.map((service) => (
          <Card key={service.id} className="border-border/80">
            <CardHeader>
              <CardTitle className="text-xl">{service.name}</CardTitle>
              <CardDescription className="text-sm leading-relaxed pt-1">
                {service.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
                Key Technical Deliverables:
              </h4>
              <ul className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                {service.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
