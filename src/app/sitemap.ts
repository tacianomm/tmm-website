import type { MetadataRoute } from 'next';
import { PAGES, SITE } from '@/lib/seo';
import { projects } from '../../content/projects';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    ...PAGES.map((p) => ({ url: `${SITE}${p.path === '/' ? '' : p.path}`, lastModified, changeFrequency: 'monthly' as const, priority: p.path === '/' ? 1 : 0.8 })),
    ...projects.map((p) => ({ url: `${SITE}/work/${p.meta.slug}`, lastModified, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];
}
