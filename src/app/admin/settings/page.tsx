'use client';

import React from 'react';
import { Settings } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function SettingsPage() {
  return (
    <PlaceholderModule
      title="Platform Settings & Configuration"
      moduleKey="settings"
      description="Corporate company information, regional localization settings (INR/USD), branding variables, and third-party API configurations."
      icon={Settings}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Settings' },
      ]}
      plannedCapabilities={[
        'Company legal entities, GSTIN, and international invoicing parameters',
        'Currency formats and base conversion rates (USD to INR)',
        'Resend API configuration and transactional email template management (Phase 2)',
        'Storage bucket lifecycle policies and backup schedules',
      ]}
    />
  );
}
