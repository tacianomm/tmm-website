import type { Metadata } from 'next';
import Board from '@/components/Board';
import '@/styles/boards/about.css';

export const metadata: Metadata = { title: 'About' };

export default function Page() {
  return <Board name="about" />;
}
