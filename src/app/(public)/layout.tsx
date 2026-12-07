import React from 'react';
import { PublicHeader } from '@/components/navigation/public-header';
import { PublicFooter } from '@/components/navigation/public-footer';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': 'https://growth.usolve.in/#organization',
        name: 'USolve Business Solutions',
        alternateName: ['USolve', 'Uday Solutions', 'USolve Growth Platform'],
        url: 'https://growth.usolve.in/',
        mainEntityOfPage: 'https://usolve.in/',
        sameAs: ['https://usolve.in', 'https://growth.usolve.in'],
        logo: 'https://growth.usolve.in/assets/brand/logo-usolve-transparent.png',
        image: 'https://growth.usolve.in/assets/brand/usolve-banner-opt.jpg',
        email: 'contact@usolve.in',
        founder: {
          '@type': 'Person',
          name: 'Uday Kiran',
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Rajahmundry',
          addressRegion: 'Andhra Pradesh',
          addressCountry: 'IN',
        },
        areaServed: [
          { '@type': 'City', name: 'Rajahmundry' },
          { '@type': 'State', name: 'Andhra Pradesh' },
          { '@type': 'Country', name: 'India' },
          { '@type': 'Place', name: 'Worldwide' },
        ],
        priceRange: '₹₹',
        description:
          'USolve (Uday Solutions) is a budget-friendly software engineering, website development, digital marketing, content creation, and Meta advertising company based in Rajahmundry, Andhra Pradesh, India, operating the USolve Growth Associate remote referral partner platform.',
        knowsAbout: [
          'Website Development',
          'Custom Software Engineering',
          'SaaS and ERP Systems',
          'Budget-Friendly Web Design',
          'Digital Marketing and Technical SEO',
          'Meta Advertising and Lead Generation',
          'Content Creation',
          'Remote Commission Referral Partner Program',
          'Part-Time Work From Home Opportunities for Students and Homemakers',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://growth.usolve.in/#website',
        url: 'https://growth.usolve.in/',
        name: 'USolve Growth Platform',
        description:
          'Become a USolve Growth Associate: flexible remote refer-and-earn program with ₹1,500–₹2,000 per verified client and weekly payouts, alongside enterprise web & software services.',
        inLanguage: 'en-IN',
        publisher: {
          '@id': 'https://growth.usolve.in/#organization',
        },
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-background w-full overflow-x-clip relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHeader />
      <main className="flex-1 w-full overflow-x-clip relative">{children}</main>
      <PublicFooter />
    </div>
  );
}
