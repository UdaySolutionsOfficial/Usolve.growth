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
        '@type': 'Organization',
        '@id': 'https://usolve.in/#organization',
        name: 'USolve',
        legalName: 'USolve Business Solutions',
        url: 'https://usolve.in',
        logo: 'https://usolve.in/assets/brand/logo-usolve-transparent.png',
        email: 'contact@usolve.in',
        description:
          'Software company engineering website development, custom software architectures, digital marketing, content creation, and Meta advertising.',
      },
      {
        '@type': 'WebSite',
        '@id': 'https://usolve.in/#website',
        url: 'https://usolve.in',
        name: 'USolve Growth Platform',
        publisher: {
          '@id': 'https://usolve.in/#organization',
        },
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-background w-full overflow-x-hidden relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHeader />
      <main className="flex-1 w-full overflow-x-hidden relative">{children}</main>
      <PublicFooter />
    </div>
  );
}
