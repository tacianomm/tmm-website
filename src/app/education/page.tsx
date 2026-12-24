import type { Metadata } from 'next';
import Board from '@/components/Board';
import '@/styles/boards/education.css';

export const metadata: Metadata = { title: 'Education and skills' };

export default function Page() {
  return <Board name="education" />;
}
