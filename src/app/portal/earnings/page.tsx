'use client';

import React from 'react';
import { Wallet } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function EarningsPage() {
  return (
    <PlaceholderModule
      title="My Earnings & Commission Statements"
      moduleKey="earnings"
      description="View detailed commission calculations, cleared settlements, historical earnings ledger, and tax withholding statements."
      icon={Wallet}
      breadcrumbs={[
        { label: 'Portal', href: '/portal' },
        { label: 'My Earnings' },
      ]}
      plannedCapabilities={[
        'Itemized commission ledger showing deal size, percentage, and payout date',
        'Multi-currency balance displays (INR for domestic, USD for foreign clients)',
        'Weekly payout notification and transaction bank UTR references',
        'Downloadable monthly earning statements and TDS certificates',
      ]}
    />
  );
}
