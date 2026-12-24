import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/seo';

export const dynamic = 'force-static';

/** Open to search engines and to AI crawlers alike; llms.txt gives the latter a short map of the site. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/' }], sitemap: `${SITE}/sitemap.xml`, host: SITE };
}
