'use client';

import React from 'react';
import { Briefcase } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function CrmPage() {
  return (
    <PlaceholderModule
      title="Client CRM & Enterprise Accounts"
      moduleKey="crm"
      description="Central client accounts, customer communication timelines, enterprise contracts, and referral attribution."
      icon={Briefcase}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Client CRM' },
      ]}
      plannedCapabilities={[
        'Full B2B client profile lifecycle (Lead, Opportunity, Active Client, Churned)',
        'Associate referral attribution locking with duplicate lead collision detection',
        'Commercial proposal generation and signed agreement archiving',
        'Client contact directory with multi-stakeholder mapping',
      ]}
    />
  );
}
