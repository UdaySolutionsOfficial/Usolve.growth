'use client';

import React from 'react';
import { UserPlus } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function RecruitmentPage() {
  return (
    <PlaceholderModule
      title="Recruitment & Associate Onboarding"
      moduleKey="recruitment"
      description="Manage candidate hiring pipelines, candidate resume screening, and Growth Associate partner intake workflows."
      icon={UserPlus}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Recruitment' },
      ]}
      plannedCapabilities={[
        'Growth Associate applicant review and approval pipeline',
        'Automated onboarding invite generation with secure temporary tokens',
        'Candidate interview scheduling and scorecards',
        'Integration with Resend email triggers for onboarding packets (Phase 2)',
      ]}
    />
  );
}
