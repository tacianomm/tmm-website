import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/seo';
import '@/styles/boards/timeline.css';

export const metadata: Metadata = pageMeta('/timeline');

export default function Page() {
  return (<><JsonLd path="/timeline" /><Board name="timeline" /></>);
}
