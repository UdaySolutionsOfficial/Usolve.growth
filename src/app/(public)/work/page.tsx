import React from 'react';
import type { Metadata } from 'next';
import WorkClient from '@/components/public/work-client';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Portfolio & Verified Client Projects — Web, Software & E-Commerce',
  description:
    'Explore verified websites, SaaS systems, school bus GPS tracking platforms, and e-commerce builds engineered by USolve (Uday Solutions) for Indian and global businesses.',
  path: '/work/',
  keywords: [
    'USolve portfolio',
    'Uday Solutions projects',
    'Surya School Bus Tracking System',
    'website development portfolio Rajahmundry',
    'custom software case studies India',
  ],
});

export default function WorkPage() {
  return <WorkClient />;
}
