import React from 'react';
import type { Metadata } from 'next';
import JoinUsClient from '@/components/public/join-us-client';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Apply as a Growth Associate — Flexible Remote Refer & Earn Opportunity',
  description:
    'Free online registration for students, homemakers, freelancers, and professionals across India & worldwide. Work flexibly from home with zero coding and earn ₹1,500–₹2,000 per referred website, software, or marketing client.',
  path: '/join-us/',
  keywords: [
    'work from home jobs for students India',
    'work from home for housewives without investment',
    'part time remote jobs without experience',
    'refer and earn money online India',
    'commission based remote sales partner',
    'flexible online side income India',
    'USolve Growth Associate application',
  ],
});

export default function JoinUsPage() {
  const joinJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'JobPosting',
        title: 'USolve Growth Associate (Flexible Remote Commission Referral Partner)',
        description:
          'Independent, 100% free, flexible remote & part-time referral partner opportunity open to college students, homemakers, freelancers, and working professionals across India and worldwide. No coding or technical background required: simply introduce businesses needing website development, custom software, digital marketing, or Meta advertising, and earn ₹1,500 per qualifying client (upgrading retroactively to ₹2,000 per client at 5 clients = ₹10,000 total, and ₹2,000 permanently thereafter) paid via weekly UPI/bank transfers.',
        datePosted: '2026-12-01',
        validThrough: '2027-12-31',
        employmentType: ['PART_TIME', 'CONTRACTOR', 'OTHER'],
        hiringOrganization: {
          '@type': 'Organization',
          name: 'USolve Business Solutions',
          sameAs: 'https://growth.usolve.in/',
          logo: 'https://growth.usolve.in/assets/brand/logo-usolve-transparent.png',
        },
        jobLocationType: 'TELECOMMUTE',
        applicantLocationRequirements: [
          { '@type': 'Country', name: 'India' },
          { '@type': 'Place', name: 'Worldwide' },
        ],
        baseSalary: {
          '@type': 'MonetaryAmount',
          currency: 'INR',
          value: {
            '@type': 'QuantitativeValue',
            minValue: 1500,
            maxValue: 2000,
            unitText: 'OTHER',
          },
        },
        directApply: true,
        url: 'https://growth.usolve.in/join-us/',
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Can students, homemakers, or working professionals apply?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. The USolve Growth Associate program supports flexible, part-time, and dedicated schedules so college students, homemakers, freelancers, and employed professionals can refer businesses in their spare time.',
            },
          },
          {
            '@type': 'Question',
            name: 'When does an introduced client become commission-eligible?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'A referred client qualifies for commission payout as soon as at least 50% of the agreed project contract value is verified as received by USolve.',
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(joinJsonLd) }}
      />
      <JoinUsClient />
    </>
  );
}
