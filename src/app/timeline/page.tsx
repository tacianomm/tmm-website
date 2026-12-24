import type { Metadata } from 'next';
import Board from '@/components/Board';
import '@/styles/boards/timeline.css';

export const metadata: Metadata = { title: 'Timeline' };

export default function Page() {
  return <Board name="timeline" />;
}
