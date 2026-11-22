'use client';

import React from 'react';
import { Users } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function EmployeesPage() {
  return (
    <PlaceholderModule
      title="Employee Management"
      moduleKey="employees"
      description="Central organization directory, engineering/design departmental structures, and staff role allocations."
      icon={Users}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Employee Management' },
      ]}
      plannedCapabilities={[
        'Full employee profile management with encrypted tax/banking data',
        'Departmental hierarchies (Engineering, Marketing, Creative, Sales)',
        'Contractor and full-time employee classification',
        'Emergency contact and official document storage in Supabase Storage',
      ]}
    />
  );
}
