import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectPage, { Beat, BeatP, Shot } from '@/components/Project';
import { projects } from '../../../../content/projects';
import JsonLd from '@/components/JsonLd';
import { pageMeta, projectDescription } from '@/lib/seo';
import '@/styles/boards/project.css';

export function generateStaticParams() { return projects.map((p) => ({ slug: p.meta.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const p = projects.find((x) => x.meta.slug === slug);
  return p ? pageMeta(`/work/${slug}`, { title: p.meta.summary, description: projectDescription(p.meta) }) : { title: 'Project' };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const i = projects.findIndex((x) => x.meta.slug === slug);
  if (i < 0) notFound();
  const { default: Body, meta } = projects[i];
  return (<>
    <JsonLd path={`/work/${slug}`} title={meta.summary} description={projectDescription(meta)} project={meta} />
    <ProjectPage meta={meta} index={i + 1} total={projects.length} next={projects[(i + 1) % projects.length].meta}>
      <Body components={{ Beat, Shot, p: BeatP }} />
    </ProjectPage>
  </>);
}
