import type { Metadata, Viewport } from 'next';
import dynamic from 'next/dynamic';
import './globals.css';
import { ThemeProvider } from '@/features/themes/theme-provider';
import { AuthProvider } from '@/features/authentication/context/auth-context';
import { SmoothScrollProvider } from '@/components/providers/smooth-scroll-provider';
import { PwaInstallProvider } from '@/features/pwa/pwa-install-context';
import { siteConfig } from '@/config/site';

const StardustCursor = dynamic(() => import('@/components/ui/stardust-cursor'), {
  ssr: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} Growth Platform — Refer & Earn Remote Opportunities & Digital Solutions`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: 'USolve Growth Platform',
  authors: [{ name: 'Uday Kiran', url: siteConfig.mainSiteUrl }],
  creator: siteConfig.fullName,
  publisher: siteConfig.fullName,
  keywords: siteConfig.defaultKeywords,
  alternates: {
    canonical: `${siteConfig.url}/`,
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: `${siteConfig.url}/`,
    siteName: 'USolve Growth Platform',
    title: `${siteConfig.name} — Refer & Earn Remote Opportunities & Digital Solutions`,
    description: siteConfig.description,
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
    title: `${siteConfig.name} Growth Platform — Remote Referral Income & Software Solutions`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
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
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'USolve Portal',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/assets/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/assets/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/assets/brand/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased text-foreground">
        <ThemeProvider>
          <AuthProvider>
            <PwaInstallProvider>
              <SmoothScrollProvider>
                <StardustCursor />
                {children}
              </SmoothScrollProvider>
            </PwaInstallProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
