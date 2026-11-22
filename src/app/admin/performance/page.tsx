'use client';

import React from 'react';
import { TrendingUp } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function PerformancePage() {
  return (
    <PlaceholderModule
      title="Employee Performance & KPIs"
      moduleKey="performance"
      description="Performance evaluation cycles, project delivery SLA metrics, and individual engineering/marketing objective key results (OKRs)."
      icon={TrendingUp}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Employee Performance' },
      ]}
      plannedCapabilities={[
        'Quarterly 360-degree review workflow and management feedback',
        'Project delivery SLA tracking and code quality metrics',
        'Sales and associate referral KPI scorecards',
        'Performance improvement plan (PIP) documentation and tracking',
      ]}
    />
  );
}
