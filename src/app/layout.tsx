import type { Metadata, Viewport } from 'next';
import './globals.css';
import '@/styles/backdrop.css';
import '@/styles/site.css';
import Motion from '@/components/Motion';
import MobileMenu from '@/components/MobileMenu';

export const metadata: Metadata = {
  title: { default: 'Taciano Moraes, AI product leader', template: '%s · Taciano Moraes' },
  description: 'I led AI products at scale. Now I build the agents myself. Portfolio of Taciano Moraes, AI product leader in Toronto.',
};
export const viewport: Viewport = { themeColor: '#06111C', width: 'device-width', initialScale: 1 };

// Runs before first paint: lets the motion script hide what it will reveal, unless the visitor asked for reduced motion.
const boot = `(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('js')},3500)}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/tektur-latin-wdth-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <div className="aurora" aria-hidden="true"><i /></div>
        <a className="skip" href="#main">Skip to content</a>
        <main id="main">{children}</main>
        <MobileMenu />
        <Motion />
      </body>
    </html>
  );
}
