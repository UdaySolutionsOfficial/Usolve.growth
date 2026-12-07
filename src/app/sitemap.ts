import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://growth.usolve.in';
  const lastModified = new Date();

  const routes = [
    { path: '/', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/join-us/', priority: 0.95, changeFrequency: 'weekly' as const },
    { path: '/services/', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/how-it-works/', priority: 0.85, changeFrequency: 'monthly' as const },
    { path: '/faq/', priority: 0.85, changeFrequency: 'monthly' as const },
    { path: '/work/', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/careers/', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/about/', priority: 0.75, changeFrequency: 'monthly' as const },
    { path: '/contact/', priority: 0.75, changeFrequency: 'monthly' as const },
    { path: '/privacy-policy/', priority: 0.4, changeFrequency: 'yearly' as const },
    { path: '/terms/', priority: 0.4, changeFrequency: 'yearly' as const },
    { path: '/associate-terms/', priority: 0.5, changeFrequency: 'yearly' as const },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
