'use client';

import React from 'react';
import { MessageSquare } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function MessagesPage() {
  return (
    <PlaceholderModule
      title="Communications & Messaging Hub"
      moduleKey="messages"
      description="Direct messaging channels between USolve leadership, project delivery leads, and Growth Associates."
      icon={MessageSquare}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Messages' },
      ]}
      plannedCapabilities={[
        'Real-time encrypted chat threads powered by Supabase Realtime',
        'Direct associate deal discussion channels and client context tags',
        'Broadcast announcement dispatcher for all registered growth associates',
        'Email notification fallbacks via Resend for offline recipients (Phase 2)',
      ]}
    />
  );
}
