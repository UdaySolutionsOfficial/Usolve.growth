'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function ServicesPage() {
  return (
    <PlaceholderModule
      title="Services & Pricing Administration"
      moduleKey="services"
      description="Manage USolve official service catalogs, rate cards, multi-currency pricing packages (INR & USD), and scope of work templates."
      icon={Layers}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Services & Pricing' },
      ]}
      plannedCapabilities={[
        'Tiered package pricing builder (Basic, Professional, Enterprise)',
        'INR (Domestic) and USD (International) pricing parity management',
        'Service deliverable checklists and timeline calculators',
        'Exportable client-facing PDF pitch sheets and capability cards',
      ]}
    />
  );
}
