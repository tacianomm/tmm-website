import { jsonLd, pageGraph, PAGES } from '@/lib/seo';
import type { ProjectMeta } from '@/components/Project';

/** Structured data for one page: what the page is, where it sits, and (for a project) the work it describes. */
export default function JsonLd({ path, title, description, project }: { path: string; title?: string; description?: string; project?: ProjectMeta }) {
  const page = PAGES.find((p) => p.path === path);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(pageGraph(path, title ?? page?.title ?? '', description ?? page?.description ?? '', project)) }} />;
}
