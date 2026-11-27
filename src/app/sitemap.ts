import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://usolve.in';
  const lastModified = new Date();

  const routes = [
    '',
    '/services',
    '/about',
    '/work',
    '/join-us',
    '/how-it-works',
    '/faq',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/associate-terms',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : route === '/join-us' || route === '/services' ? 0.9 : 0.7,
  }));
}
