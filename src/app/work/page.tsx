import type { Metadata } from 'next';
import Board from '@/components/Board';
import '@/styles/boards/work.css';

export const metadata: Metadata = { title: 'Work' };

export default function Page() {
  return <Board name="work" />;
}
