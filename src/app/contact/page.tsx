import type { Metadata } from 'next';
import Board from '@/components/Board';
import '@/styles/boards/contact.css';

export const metadata: Metadata = { title: 'Contact' };

export default function Page() {
  return <Board name="contact" />;
}
