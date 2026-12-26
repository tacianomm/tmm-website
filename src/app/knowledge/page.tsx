import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/seo';
import '@/styles/boards/education.css';

export const metadata: Metadata = pageMeta('/knowledge');

export default function Page() {
  return (<><JsonLd path="/knowledge" /><Board name="education" /></>);
}
