import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/seo';
import ContactForm from '@/components/ContactForm';
import '@/styles/boards/contact.css';

export const metadata: Metadata = pageMeta('/contact');

export default function Page() {
  return (<><JsonLd path="/contact" /><Board name="contact" /><ContactForm /></>);
}
