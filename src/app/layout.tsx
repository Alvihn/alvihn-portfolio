import type { Metadata, Viewport } from 'next';
import './globals.css';
import { site, siteUrl } from '@/data/site';
import { Backdrop } from '@/components/Backdrop';
import { bootScript } from '@/lib/motion';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: siteUrl }],
  creator: site.name,
  keywords: ['Alvin Tamale', 'software engineer', 'full-stack developer', 'systems builder', 'Kampala', 'Uganda', 'AI', 'fintech', 'agritech', 'Spring Boot', 'Next.js', 'Python'],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: site.name, locale: 'en_US', url: '/', title: site.title, description: site.tagline, images: [{ url: '/og.png', width: 1200, height: 630, alt: site.title }] },
  twitter: { card: 'summary_large_image', title: site.title, description: site.tagline, images: ['/og.png'] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: '#0b0a14', colorScheme: 'dark' };

// suppressHydrationWarning: bootScript sets data-motion / data-intro on <html> before React hydrates
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><head>
  <script dangerouslySetInnerHTML={{ __html: bootScript }} />
</head><body>
  <Backdrop />
  {children}
</body></html>}
