import React from 'react';
import type { Metadata } from 'next';
import HomePageClient from '@/components/public/home-client';
import { createPageMetadata } from '@/config/site';

export const metadata: Metadata = createPageMetadata({
  title: 'USolve Growth Platform — Refer & Earn Remote Work & Software Solutions',
  description:
    'Join the USolve Growth Associate program (₹0 fee): flexible part-time & remote work from home for students, homemakers & professionals. Earn ₹1,500–₹2,000 per verified client referral with weekly payouts. Plus budget-friendly website & custom software engineering in Rajahmundry, Andhra Pradesh & India.',
  path: '/',
  keywords: [
    'refer and earn India without investment',
    'part time work from home jobs India',
    'remote work for college students India',
    'work from home jobs for homemakers without investment',
    'online earning without investment',
    'weekly payout referral program India',
    'USolve Growth Associate',
    'Uday Solutions Rajahmundry',
    'website development company in Rajahmundry',
    'budget friendly custom software India',
  ],
});

export default function HomePage() {
  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Do I need any technical knowledge, coding skills, or sales experience to join USolve?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Your only role as a USolve Growth Associate is identifying businesses that need websites, custom software, digital marketing, or Meta ads and submitting their contact info in your portal. USolve handles all discovery calls, proposals, pricing, and engineering delivery.',
            },
          },
          {
            '@type': 'Question',
            name: 'How and when do Growth Associates receive commission payouts?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Standard commission payouts are settled weekly via direct NEFT/IMPS bank transfer or Instant UPI, plus an optional Emergency Mid-Cycle Payout feature once your referred client clears the 50% project milestone.',
            },
          },
          {
            '@type': 'Question',
            name: 'How does the 5-Client Milestone bonus work?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Clients 1 through 4 earn ₹1,500 base commission each. Upon reaching 5 qualifying clients, your rate retroactively upgrades to ₹2,000 across all 5 clients (₹10,000 total earned), and every subsequent client from client 6 onward earns ₹2,000 permanently.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is there any joining fee, deposit, or quota for students or homemakers?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Zero. Registering as a USolve Growth Associate is 100% free with ₹0 investment, zero monthly quotas, and flexible part-time hours suitable for students, homemakers, freelancers, and full-time professionals.',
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <HomePageClient />
    </>
  );
}
