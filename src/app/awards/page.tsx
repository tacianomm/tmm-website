import type { Metadata } from 'next';
import Board from '@/components/Board';
import '@/styles/boards/awards.css';

export const metadata: Metadata = { title: 'Awards and teaching' };

export default function Page() {
  return <Board name="awards" />;
}
