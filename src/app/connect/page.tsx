import type { Metadata } from 'next';
import Board from '@/components/Board';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/seo';
import ContactForm from '@/components/ContactForm';
import faq from '../../../content/faq.json';
import { jsonLd } from '@/lib/seo';
import '@/styles/boards/contact.css';

export const metadata: Metadata = pageMeta('/connect');

export default function Page() {
  return (<><JsonLd path="/connect" /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }) }} /><Board name="contact" /><ContactForm /></>);
}
