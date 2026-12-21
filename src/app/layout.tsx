import type { Metadata, Viewport } from 'next';
import { SITE_CONFIG } from '@/config/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.brand.url),
  title: `${SITE_CONFIG.brand.name} — ${SITE_CONFIG.brand.tagline}`,
  description: SITE_CONFIG.brand.description,
  openGraph: {
    title: `${SITE_CONFIG.brand.name} — ${SITE_CONFIG.brand.tagline}`,
    description: SITE_CONFIG.brand.description,
    type: 'website',
    url: SITE_CONFIG.brand.url,
    siteName: SITE_CONFIG.brand.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.brand.name} — ${SITE_CONFIG.brand.tagline}`,
    description: SITE_CONFIG.brand.description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#F1ECEA',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top">{children}</body>
    </html>
  );
}
