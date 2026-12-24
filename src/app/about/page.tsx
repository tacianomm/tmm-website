import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/seo';
import '@/styles/boards/about.css';

export const metadata: Metadata = pageMeta('/about');

export default function Page() {
  return (<><JsonLd path="/about" /><Board name="about" /></>);
}
