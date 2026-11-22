'use client';

import React from 'react';
import { FolderGit2 } from 'lucide-react';
import { PlaceholderModule } from '@/components/shared/placeholder-module';

export default function ProjectsPage() {
  return (
    <PlaceholderModule
      title="Project Delivery & Engineering Milestones"
      moduleKey="projects"
      description="Track client website builds, custom software development sprints, digital marketing retainers, and Meta ad campaign rollouts."
      icon={FolderGit2}
      breadcrumbs={[
        { label: 'Admin', href: '/admin' },
        { label: 'Projects' },
      ]}
      plannedCapabilities={[
        'Sprint milestone management with delivery acceptance criteria',
        'Service-specific delivery boards (Web, Software, SEO, Content, Meta Ads)',
        'Client review and feedback collection portal',
        'Repository and design mockup attachment links',
      ]}
    />
  );
}
