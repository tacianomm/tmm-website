import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import Videos from '@/components/Videos';
import { pageMeta } from '@/lib/seo';
import '@/styles/boards/about.css';

export const metadata: Metadata = pageMeta('/me');

export default function Page() {
  return (<><JsonLd path="/me" /><Board name="about" /><Videos /></>);
}
