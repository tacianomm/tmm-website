import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import Filmstrip from '@/components/Filmstrip';
import Videos from '@/components/Videos';
import { pageMeta } from '@/lib/seo';
import '@/styles/boards/awards.css';
import '@/styles/filmstrip.css';

export const metadata: Metadata = pageMeta('/highlights');

export default function Page() {
  return (<><JsonLd path="/highlights" /><Board name="awards" /><Filmstrip /><Videos /></>);
}
