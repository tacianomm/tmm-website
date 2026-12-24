import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectPage, { Beat, BeatP, Shot } from '@/components/Project';
import { projects } from '../../../../content/projects';
import '@/styles/boards/project.css';

export function generateStaticParams() { return projects.map((p) => ({ slug: p.meta.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const p = projects.find((x) => x.meta.slug === slug);
  return { title: p ? p.meta.summary : 'Project' };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const i = projects.findIndex((x) => x.meta.slug === slug);
  if (i < 0) notFound();
  const { default: Body, meta } = projects[i];
  return (
    <ProjectPage meta={meta} index={i + 1} total={projects.length} next={projects[(i + 1) % projects.length].meta}>
      <Body components={{ Beat, Shot, p: BeatP }} />
    </ProjectPage>
  );
}
