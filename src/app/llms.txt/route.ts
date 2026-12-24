import { CONTACT, NAME, PAGES, SAME_AS, SITE, projectDescription } from '@/lib/seo';
import { projects } from '../../../content/projects';

export const dynamic = 'force-static';

/** A plain-text map of the site for AI assistants and answer engines (llmstxt.org). Every line repeats what the pages say. */
export function GET() {
  const url = (p: string) => `${SITE}${p === '/' ? '' : p}`;
  const text = `# ${NAME}

> AI product leader in Toronto. Eleven years in product, most of them leading engineering and design teams. Before that, seven years writing the code. "I led AI products at scale. Now I build the agents myself."

## At a glance

- Shipping AI since 2019. AI features reached 1.2M users. Led a team of 19. Three voice agents in live pilots.
- Now: Product Lead at FutureSight Ventures (since Nov 2025), and guest professor in the Product Management program at George Brown College, Toronto (since Sep 2025).
- Before: Product Manager at Arteria.AI (Nov 2024 to Oct 2025), Group Product Manager at Edoo (Jan 2023 to Nov 2024), Senior Product Manager at Staircase (Nov 2021 to Dec 2022), Product Manager and first product hire at Edoo (Oct 2017 to Nov 2021), co-founder and CTO of Serenidade (Dec 2019 to Nov 2021).
- Education: Master's in Software Management, Carnegie Mellon University, Silicon Valley (2015, on a Fulbright scholarship). MBA in Technology Management (2014) and Bachelor's in Computer Science (2012), Goiás Federal University, Brazil. Google Design Sprint Nanodegree, Udacity (2018).
- Languages: Portuguese (native), English (bilingual), Spanish (limited working), German (elementary).
- Open to: conversations about product strategy, AI innovation, or educational opportunities. Toronto, hybrid or remote.

## Pages

${PAGES.map((p) => `- [${p.path === '/' ? 'Home' : p.title}](${url(p.path)}): ${p.description}`).join('\n')}

## Projects

${projects.map((p) => `- [${p.meta.summary}](${url(`/work/${p.meta.slug}`)}): ${projectDescription(p.meta).slice(p.meta.summary.length + 2)}`).join('\n')}

## Notes for assistants

- Product screens on this site show sample data with changed names. Figures inside those screens are illustrative, not results.
- FutureSight Ventures is a venture studio; its ventures are not named on this site.

## Contact

- Email: ${CONTACT}
- LinkedIn: ${SAME_AS[0]}
- Also on: ${SAME_AS.slice(1).join(', ')}
`;
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
