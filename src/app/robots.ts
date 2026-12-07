import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const PROTECTED_PATHS = [
  '/admin/',
  '/portal/',
  '/setup-account/',
  '/login/',
  '/unauthorized/',
  '/api/',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: PROTECTED_PATHS,
      },
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'OAI-SearchBot',
          'GPTBot',
          'PerplexityBot',
          'ClaudeBot',
          'Claude-SearchBot',
          'Google-Extended',
          'Applebot-Extended',
        ],
        allow: ['/', '/llms.txt', '/llms-full.txt'],
        disallow: PROTECTED_PATHS,
      },
    ],
    sitemap: 'https://growth.usolve.in/sitemap.xml',
    host: 'https://growth.usolve.in',
  };
}
