'use client';

import React from 'react';
import { MessageSquare, Clock, ShieldCheck, Mail } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function MessagesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Associate Communications & Messaging"
        description="Direct encrypted communication channel between Growth Associates and USolve project managers."
        breadcrumbs={[
          { label: 'Portal', href: '/portal' },
          { label: 'Messages' },
        ]}
      />

      <Card className="border-border/80 max-w-2xl mx-auto text-center p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto mb-4">
          <MessageSquare className="h-7 w-7" />
        </div>
        <Badge variant="outline" className="mb-2 text-xs">
          Scheduled for Phase 5
        </Badge>
        <CardTitle className="text-xl font-bold text-foreground">
          Real-Time Associate Communication Hub
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
          Integrated private messaging between associates and dedicated account managers will go live in Phase 5. In the meantime, all referral status updates and scheduled meetings appear live in your dashboard.
        </CardDescription>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild variant="outline" size="sm" className="gap-2 text-xs">
            <a href="mailto:contact@usolve.in">
              <Mail className="h-4 w-4" />
              Email USolve Support
            </a>
          </Button>
        </div>
      </Card>
    </div>
  );
}
