'use client';

import React from 'react';
import { Target } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function ProspectsPage() {
  return (
    <PlaceholderModule
      title="My Prospects & Referrals"
      moduleKey="prospects"
      description="Submit new corporate leads, track qualification stages, and monitor closing timelines for your referred accounts."
      icon={Target}
      breadcrumbs={[
        { label: 'Portal', href: '/portal' },
        { label: 'My Prospects' },
      ]}
      plannedCapabilities={[
        'Client submission intake form with automated lead collision validation',
        'Visual sales pipeline tracker (Submitted, Meeting Booked, Proposal Sent, Won, Lost)',
        'Deal notes and client requirements upload',
        'Direct link to assigned USolve sales engineer',
      ]}
    />
  );
}
