'use client';

import React from 'react';
import { Sliders } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function AssociateSettingsPage() {
  return (
    <PlaceholderModule
      title="Account & Security Settings"
      moduleKey="settings"
      description="Configure password security, session management, multi-factor authentication, and payout email notifications."
      icon={Sliders}
      breadcrumbs={[
        { label: 'Portal', href: '/portal' },
        { label: 'Account Settings' },
      ]}
      plannedCapabilities={[
        'Password change and active login session termination',
        'Multi-factor authentication (MFA / TOTP) via Supabase Auth',
        'Notification frequency settings (Instant deal alert, Daily digest, Weekly payout)',
        'Theme preference persistence (Light / Dark / System mode)',
      ]}
    />
  );
}
