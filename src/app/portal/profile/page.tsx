'use client';

import React from 'react';
import { User } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function AssociateProfilePage() {
  return (
    <PlaceholderModule
      title="My Associate Profile"
      moduleKey="profile"
      description="Manage your professional background, payout banking information, PAN/GST tax credentials, and contact details."
      icon={User}
      breadcrumbs={[
        { label: 'Portal', href: '/portal' },
        { label: 'My Profile' },
      ]}
      plannedCapabilities={[
        'Verified payout bank account details (Account number, IFSC, Beneficiary name)',
        'Indian PAN number / international W-8BEN tax verification',
        'Public referral biography and company/agency affiliation',
        'Custom affiliate referral code and branded link management',
      ]}
    />
  );
}
