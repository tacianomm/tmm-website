import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/seo';
import '@/styles/boards/awards.css';

export const metadata: Metadata = pageMeta('/awards');

export default function Page() {
  return (<><JsonLd path="/awards" /><Board name="awards" /></>);
}
