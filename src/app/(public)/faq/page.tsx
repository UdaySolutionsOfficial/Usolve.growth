import React from 'react';
import type { Metadata } from 'next';
import FaqClient from '@/components/public/faq-client';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'Frequently Asked Questions — Commissions, Remote Work & Services',
  description:
    'Get clear answers on USolve Growth Associate commission payouts (₹1,500 to ₹2,000 per client), student & homemaker eligibility, 50% client qualification rules, and fixed-milestone website & software engineering.',
  path: '/faq/',
  keywords: [
    'USolve FAQ',
    'how refer and earn works USolve',
    'online earning without investment FAQ India',
    'fixed price website development India',
    'growth associate weekly payouts',
  ],
});

export default function FaqPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What specific services does USolve engineer?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'USolve provides Website Development (Next.js, Headless CMS, E-Commerce), Custom Software Development (SaaS, CRM, ERP, logistics tracking systems), Digital Marketing (Technical SEO, CRO), Content Creation, and Meta Advertising.',
        },
      },
      {
        '@type': 'Question',
        name: 'Who is eligible to apply as a USolve Growth Associate?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Independent business developers, marketing agency owners, IT consultants, freelancers, working professionals, homemakers, and university students across India and globally are welcome.',
        },
      },
      {
        '@type': 'Question',
        name: 'What are the exact commission rates for Growth Associates?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Standard commission is ₹1,500 per qualifying client. Upon reaching 5 qualifying clients, commission increases retrospectively to ₹2,000 across all first 5 clients (₹10,000 total) and ₹2,000 per client permanently thereafter.',
        },
      },
      {
        '@type': 'Question',
        name: 'When does a client referral become commission-eligible?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'A client referral becomes commission-eligible when at least 50% of the agreed project contract value has been verified as received into USolve corporate accounts.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can associates outside India participate?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. International associates are welcome, with transactions and settlements supported in INR or USD.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FaqClient />
    </>
  );
}
