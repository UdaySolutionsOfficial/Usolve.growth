import type { Metadata } from 'next';

export const siteConfig = {
  name: 'USolve',
  fullName: 'USolve Business Solutions',
  alternateName: 'Uday Solutions',
  description:
    'USolve Growth Platform — Earn ₹1,500 to ₹2,000 per verified client referral with flexible remote work from home for students, homemakers & professionals, plus budget-friendly website development, custom software, digital marketing, and Meta ads in Rajahmundry, Andhra Pradesh, and worldwide.',
  tagline: 'Growth Associate Program & Digital Solutions',
  url: 'https://growth.usolve.in',
  mainSiteUrl: 'https://usolve.in',
  ogImage: '/assets/brand/usolve-banner-opt.jpg',
  contactEmail: 'contact@usolve.in',
  location: {
    city: 'Rajahmundry',
    region: 'Andhra Pradesh',
    country: 'India',
    countryCode: 'IN',
  },
  links: {
    admin: '/admin',
    portal: '/portal',
    login: '/login',
    careers: '/careers',
    services: '/services',
    joinUs: '/join-us',
  },
  defaultKeywords: [
    'USolve',
    'USolve Growth Platform',
    'Uday Solutions',
    'USolve Growth Associate',
    'refer and earn India without investment',
    'part time work from home jobs India',
    'remote work for students India',
    'work from home for homemakers without investment',
    'online earning without investment India',
    'commission based remote referral program',
    'weekly payout refer and earn',
    'website development company in Rajahmundry',
    'software development company in Andhra Pradesh',
    'budget friendly website development India',
    'custom software solutions India',
    'digital marketing and Meta ads agency',
  ],
  services: [
    {
      id: 'web-development',
      name: 'Website Development',
      description:
        'High-performance corporate web platforms, headless CMS implementations, and dynamic web applications built for speed, SEO, and enterprise conversion.',
      features: [
        'Custom Next.js & React Architectures',
        'Speed Optimization & Core Web Vitals',
        'Enterprise CMS Integrations',
        'Security & Global CDN Delivery',
      ],
    },
    {
      id: 'software-development',
      name: 'Software Development',
      description:
        'Full-stack tailored SaaS products, internal business automation systems, API ecosystems, and scalable multi-tenant platforms.',
      features: [
        'Enterprise Cloud Systems',
        'Database Architecture & Optimization',
        'API & Webhook Infrastructure',
        'Security Hardening & RBAC',
      ],
    },
    {
      id: 'digital-marketing',
      name: 'Digital Marketing',
      description:
        'Data-driven multi-channel growth campaigns, search engine optimization (SEO), and targeted customer acquisition funnels.',
      features: [
        'Organic Search & Technical SEO',
        'Conversion Rate Optimization (CRO)',
        'Brand Positioning & Growth Strategy',
        'Attribution & Performance Analytics',
      ],
    },
    {
      id: 'content-creation',
      name: 'Content Creation',
      description:
        'High-impact visual narratives, commercial video assets, corporate copywriting, and brand storytelling designed for B2B engagement.',
      features: [
        'B2B Editorial Strategy',
        'Brand Identity & Design Guidelines',
        'Commercial Creative Direction',
        'Multi-format Campaign Production',
      ],
    },
    {
      id: 'meta-advertising',
      name: 'Meta Advertising',
      description:
        'End-to-end Meta (Facebook & Instagram) paid advertising infrastructure with strict ROAS optimization, pixel telemetry, and audience retargeting.',
      features: [
        'Meta Pixel & Conversions API (CAPI)',
        'Audience Segmentation & Lookalikes',
        'A/B Creative & Copy Testing',
        'Real-Time ROAS Monitoring',
      ],
    },
  ],
};

export function createPageMetadata({
  title,
  description,
  path,
  keywords = [],
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const normalizedPath = path === '/' ? '/' : path.endsWith('/') ? path : `${path}/`;
  const canonicalUrl = `${siteConfig.url}${normalizedPath}`;
  const fullTitle = title.includes('USolve') ? title : `${title} | ${siteConfig.name}`;

  return {
    title,
    description,
    keywords: Array.from(new Set([...keywords, ...siteConfig.defaultKeywords])),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: canonicalUrl,
      siteName: `${siteConfig.name} Growth Platform`,
      title: fullTitle,
      description,
      images: [
        {
          url: siteConfig.ogImage,
          width: 1920,
          height: 1080,
          alt: 'USolve — Where Code Meets Creativity | Website Development, Custom Software & Growth Associate Program',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [siteConfig.ogImage],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
            nocache: true,
            googleBot: {
              index: false,
              follow: false,
              noimageindex: true,
            },
          },
        }
      : {
          robots: {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              'max-image-preview': 'large',
              'max-snippet': -1,
              'max-video-preview': -1,
            },
          },
        }),
  };
}
