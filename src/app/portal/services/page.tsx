'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function AssociateServicesPage() {
  return (
    <PlaceholderModule
      title="Services, Pricing & Pitch Materials"
      moduleKey="services"
      description="Access USolve's official pitch decks, portfolio references, standard rate cards, and proposal builders to win client trust."
      icon={Layers}
      breadcrumbs={[
        { label: 'Portal', href: '/portal' },
        { label: 'Services & Pricing' },
      ]}
      plannedCapabilities={[
        'Downloadable branded slide decks and PDF one-pagers for all 5 services',
        'Transparent baseline rate cards in INR and USD for quick quoting',
        'Case study summaries and portfolio screenshots for prospective clients',
        'Sales objection handling guide and core value propositions',
      ]}
    />
  );
}
