'use client';

import React from 'react';
import { MessageSquare } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function AssociateMessagesPage() {
  return (
    <PlaceholderModule
      title="Messages & Support Desk"
      moduleKey="messages"
      description="Direct communication with your dedicated USolve Partnership Manager and deal engineering advisors."
      icon={MessageSquare}
      breadcrumbs={[
        { label: 'Portal', href: '/portal' },
        { label: 'Messages' },
      ]}
      plannedCapabilities={[
        'Encrypted direct chat with your assigned USolve Growth Director',
        'Deal-specific inquiry threads for quick scope & pricing clarifications',
        'Official platform announcements and seasonal commission bonus alerts',
        'Offline email dispatch via Resend when away from the portal (Phase 2)',
      ]}
    />
  );
}
