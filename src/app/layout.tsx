import type { Metadata, Viewport } from 'next';
import './globals.css';
import '@/styles/backdrop.css';
import '@/styles/site.css';
import '@/styles/serenidade.css';
import '@/styles/menu.css';
import '@/styles/ambient.css';
import '@/styles/footerfx.css';
import Motion from '@/components/Motion';
import Ambient from '@/components/Ambient';
import FooterFx from '@/components/FooterFx';
import MobileMenu from '@/components/MobileMenu';
import Links from '@/components/Links';
import { jsonLd, NAME, PAGES, pageMeta, personGraph, SITE } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  ...pageMeta('/'),
  title: { default: PAGES[0].title, template: `%s · ${NAME}` },
  authors: [{ name: NAME, url: SITE }],
  creator: NAME,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
};
export const viewport: Viewport = { themeColor: '#06111C', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/tektur-latin-wdth-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/instrument-serif-latin-400-italic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <div className="aurora" aria-hidden="true"><i /></div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personGraph) }} />
        <a className="skip" href="#main">Skip to content</a>
        <main id="main">{children}</main>
        <MobileMenu />
        <Links />
        <Motion />
        <Ambient />
        <FooterFx />
      </body>
    </html>
  );
}
