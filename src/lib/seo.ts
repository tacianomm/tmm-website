import type { Metadata } from 'next';
import type { ProjectMeta } from '@/components/Project';
import { videos, watchUrl } from '@/lib/videos';

/** Where the site will live after cutover. Canonical links, the sitemap and the structured data all point here. */
export const SITE = 'https://www.tacianomm.com.br';   // www is the address Vercel serves; the bare domain redirects to it (Taciano's domain setup, 26 Dec 2026)
export const NAME = 'Taciano Moraes';
export const OG_IMAGE = '/img/og.jpg';
export const SAME_AS = [
  'https://www.linkedin.com/in/tacianomm',
  'https://instagram.com/tacianomm',
  'https://www.youtube.com/user/tacianobacteria',
  'https://www.facebook.com/tacianomm',
  'https://www.goodreads.com/user/show/45270418-taciano-moraes',
];

/** One line per page, each taken from the page's own copy. Used for meta descriptions, the sitemap and llms.txt. */
export const PAGES: { path: string; title: string; description: string }[] = [
  { path: '/', title: 'Taciano Moraes, AI product leader', description: 'I led AI products at scale. Now I build the agents myself. Portfolio of Taciano Moraes, AI product leader in Toronto.' },
  { path: '/how', title: 'How I work', description: 'Less guessing, more learning: how I lead a product, from framing and customer discovery to roadmap, usability, delivery and metrics, plus Google Design Sprints.' },
  { path: '/testimonials', title: 'Testimonials', description: 'What people who worked with Taciano Moraes say: eight LinkedIn recommendations from colleagues, engineers he led and classmates, 2016 to 2026.' },
  { path: '/work', title: 'Work', description: 'What I built, and who I built it with: from AI agents for global banks and AI features for 1.2M users to three voice agents in live pilots.' },
  { path: '/timeline', title: 'Timeline', description: 'Eighteen years, one career: from developer in 2008 to AI product leader, through Carnegie Mellon, Edoo, Staircase, Arteria.AI and FutureSight Ventures.' },
  { path: '/knowledge', title: 'Education and skills', description: 'Learned in classrooms, sharpened in production: four degrees, a handful of short courses, and every skill mapped to the projects and roles that used it.' },
  { path: '/highlights', title: 'Awards and teaching', description: 'Awards earned, knowledge shared: a TED scholarship, a Fulbright scholarship, guest professor at George Brown College and eight TEDx events organized.' },
  { path: '/me', title: 'About', description: 'The person behind the professional: a product manager and educator in Toronto, and what I do outside work, from volunteering to sports.' },
  { path: '/connect', title: 'Contact', description: "Let's connect. I'm always open to discussing product strategy, AI innovation, or educational opportunities. Based in Toronto." },
];

/** Title, description, canonical link and share card for one page. */
export function pageMeta(path: string, over: { title?: string; description?: string } = {}): Metadata {
  const page = PAGES.find((p) => p.path === path);
  const title = over.title ?? page?.title ?? NAME;
  const description = over.description ?? page?.description ?? PAGES[0].description;
  const full = path === '/' ? title : `${title} · ${NAME}`;
  return {
    title: path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: path.startsWith('/work/') ? 'article' : 'website', url: path, siteName: NAME, title: full, description, locale: 'en_CA', images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'I led AI products at scale. Now I build the agents myself.' }] },
    twitter: { card: 'summary_large_image', title: full, description, images: [OG_IMAGE] },
  };
}

/** Summary, role and place, then as many of the page's own figures as fit in a search result (about 160 characters). */
export function projectDescription(m: ProjectMeta) {
  let text = `${m.summary}. ${m.role}, ${m.context.replace(' · ', ', ')}.`;
  const figures: string[] = [];
  for (const s of m.stats) {
    const next = [...figures, `${s.value} ${s.label.charAt(0).toLowerCase()}${s.label.slice(1)}`];
    if (`${text} ${next.join(', ')}.`.length > 158) break;
    figures.push(next[next.length - 1]);
  }
  if (figures.length) text += ` ${figures.join(', ')}.`;
  return text;
}

const PERSON_ID = `${SITE}/#person`;

/** Who the site is about, for search engines and answer engines. Every fact is on the site itself. */
export const personGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person', '@id': PERSON_ID, name: NAME, url: SITE, image: `${SITE}${OG_IMAGE}`,
      jobTitle: 'AI product leader',
      description: 'Eleven years in product, most of them leading engineering and design teams. Before that, seven years writing the code.',
      address: { '@type': 'PostalAddress', addressLocality: 'Toronto', addressRegion: 'ON', addressCountry: 'CA' },
      worksFor: { '@type': 'Organization', name: 'FutureSight Ventures' },
      hasOccupation: { '@type': 'Occupation', name: 'Product Lead' },
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'Carnegie Mellon University' },
        { '@type': 'CollegeOrUniversity', name: 'Goiás Federal University' },
      ],
      affiliation: { '@type': 'CollegeOrUniversity', name: 'George Brown College' },
      knowsAbout: ['AI agents', 'Voice agents', 'LLMs', 'Product strategy', 'Customer discovery', 'Design sprints', 'Team leadership'],
      knowsLanguage: ['Portuguese', 'English', 'Spanish', 'German'],
      sameAs: SAME_AS,
    },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: `${NAME}, AI product leader`, inLanguage: 'en', publisher: { '@id': PERSON_ID }, about: { '@id': PERSON_ID } },
  ],
};

/** Breadcrumb trail and, for a project page, the piece of work itself. */
export function pageGraph(path: string, title: string, description: string, project?: ProjectMeta) {
  const profile = path === '/' || path === '/me';
  const crumbs = [{ name: 'Home', path: '/' }, ...(path.startsWith('/work/') ? [{ name: 'Work', path: '/work' }] : []), ...(path === '/' ? [] : [{ name: title, path }])];
  const graph: Record<string, unknown>[] = [
    { '@type': profile ? 'ProfilePage' : 'WebPage', '@id': `${SITE}${path}#page`, url: `${SITE}${path === '/' ? '' : path}`, name: title, description, isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': PERSON_ID }, ...(profile ? { mainEntity: { '@id': PERSON_ID } } : {}) },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE}${c.path === '/' ? '' : c.path}` })) },
  ];
  if (project) graph.push({ '@type': 'CreativeWork', '@id': `${SITE}${path}#work`, name: project.summary, description, url: `${SITE}${path}`, creator: { '@id': PERSON_ID }, mainEntityOfPage: { '@id': `${SITE}${path}#page` } });
  videos.filter((v) => path === (v.page ?? '/me')).forEach((v) => graph.push({ '@type': 'VideoObject', '@id': `${SITE}${path}#video-${v.id}`, name: v.title, description: v.text ?? `${v.title}, a video by ${NAME}.`, thumbnailUrl: `${SITE}/img/${v.img}-1280.webp`, uploadDate: v.date, duration: v.iso, url: watchUrl(v.id), embedUrl: `https://www.youtube.com/embed/${v.id}`, inLanguage: v.lang, isPartOf: { '@id': `${SITE}${path}#page` } }));
  return { '@context': 'https://schema.org', '@graph': graph };
}

export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
