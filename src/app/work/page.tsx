import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/seo';
import '@/styles/boards/work.css';

export const metadata: Metadata = pageMeta('/work');

export default function Page() {
  return (<><JsonLd path="/work" /><Board name="work" /></>);
}
