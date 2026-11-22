'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function RolesPage() {
  return (
    <PlaceholderModule
      title="Roles & Permissions (RBAC)"
      moduleKey="roles"
      description="System roles definition, granular permissions catalog, and multi-tenant security policies."
      icon={ShieldCheck}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Role & Permissions' },
      ]}
      plannedCapabilities={[
        'Visual role permission matrix editor with database transaction safety',
        'Custom administrative role creation with least-privilege scoping',
        'User role assignment and revocation management with audit logging',
        'Direct synchronization with PostgreSQL RLS security policies',
      ]}
    />
  );
}
