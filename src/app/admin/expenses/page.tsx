'use client';

import React from 'react';
import { Receipt } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function ExpensesPage() {
  return (
    <PlaceholderModule
      title="Expenses & Operational Overhead"
      moduleKey="expenses"
      description="Track server infrastructure costs, SaaS software tooling subscriptions, hardware assets, and corporate vendor disbursements."
      icon={Receipt}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Expenses' },
      ]}
      plannedCapabilities={[
        'Recurring vendor subscription tracker (Cloud, APIs, Domains, Design assets)',
        'Expense categorization with departmental cost-center allocation',
        'Receipt scan upload and OCR storage in Supabase Storage bucket',
        'Tax write-off summaries and fiscal year expense auditing',
      ]}
    />
  );
}
