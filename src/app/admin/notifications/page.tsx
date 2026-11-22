'use client';

import React from 'react';
import { Bell } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function NotificationsPage() {
  return (
    <PlaceholderModule
      title="System Notifications & Alerts"
      moduleKey="notifications"
      description="Configure automated alert triggers, system health notifications, deal status broadcasts, and administrative escalation rules."
      icon={Bell}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Notifications' },
      ]}
      plannedCapabilities={[
        'Real-time in-app notification center powered by Supabase Realtime',
        'Configurable alert criteria for deal updates, payout approvals, and errors',
        'Notification delivery preference center (In-App, Email, SMS/WhatsApp)',
        'Historical notification archiving with read/unread telemetry',
      ]}
    />
  );
}
