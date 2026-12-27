import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import manifest from '../../content/img-manifest.json';
import { heroHtml } from '@/lib/hero';
import { saidHtml } from '@/lib/said';
import { videosHtml } from '@/lib/videos';

type Img = { w: number; h: number; widths: number[] };
const images = manifest as Record<string, Img>;
const DEFAULT_SIZES = '(max-width: 760px) 92vw, 34vw';

export const srcSet = (slug: string, fmt: 'avif' | 'webp') => {
  const im = images[slug];
  if (!im) throw new Error(`Unknown image ${slug}`);
  return im.widths.map((w) => `/img/${slug}-${w}.${fmt} ${w}w`).join(', ');
};
const fallback = (slug: string) => `/img/${slug}-${images[slug].widths[images[slug].widths.length - 1]}.webp`;

/** A responsive AVIF/WebP picture for an image listed in content/img-manifest.json. */
export function Pic({ slug, alt, sizes = DEFAULT_SIZES, eager = false, ...rest }: { slug: string; alt: string; sizes?: string; eager?: boolean } & React.ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(slug, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(slug, 'webp')} sizes={sizes} />
      <img {...rest} alt={alt} src={fallback(slug)} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}

/** How wide each kind of board image is shown, so the browser picks the smallest file that is sharp enough. */
function sizesFor(cls: string) {
  if (/\bpci\b/.test(cls)) return '(max-width: 860px) 34vw, 12vw';          // photo clouds on About: small frames
  if (/\bab\b/.test(cls)) return '(max-width: 860px) 40vw, 17vw';          // the six photos at the top of About
  if (/\bfl\b/.test(cls)) return '(max-width: 860px) 78vw, 56vw';          // TEDx filmstrip on Awards: one large photo at a time
  if (/\btpi\b/.test(cls)) return '(max-width: 860px) 5vw, 3.2vw';          // tiny photos on the home timeline teaser
  if (/\byvi\b/.test(cls)) return '(max-width: 860px) 92vw, 56vw';         // video covers on Me
  if (/\bsrs\b/.test(cls)) return '(max-width: 860px) 30vw, 15vw';         // Serenidade screens on Work
  return DEFAULT_SIZES;
}

/** Top menu: "[ About ]" and "Let's talk ↗" in parts, so src/styles/menu.css can move the brackets, the word and the arrow. The words stay the same. */
const navHtml = (html: string) => html
  .replace(/>\[ ([^\]<]+) \]<\/a>/g, ' class="nl"><i>[</i> <span class="rw"><span class="rt" data-t="$1">$1</span></span> <i>]</i></a>')
  .replace(/(<a href="\/contact" class="m)("[^>]*>)Let's talk ↗<\/a>/g, '$1 nt$2Let\'s talk <span class="rw"><span class="rt" data-t="↗">↗</span></span></a>');

/**
 * Board markup to final HTML, as a string: images become pictures and outside links open in a new tab.
 * The boards are served as static HTML (React does not walk them on load), which keeps the home page's
 * few thousand elements out of the hydration work. Internal links are picked up by <Links />.
 * The home hero is rewritten first, by lib/hero.ts.
 */
export function boardHtml(html: string, first = true) {
  html = navHtml(html);
  // A page without the hero starts with its own pictures: the first two load at once, the first with priority, so the largest thing on the first screen is not found late.
  // Home's second half (home2) is far below the first screen: its pictures wait.
  let lead = !first || /class="hf"/.test(html) ? 0 : 2;
  html = html.replace(/<img\b([^>]*)>/g, (tag, attrs: string) => {
    const m = /\bsrc="img:([^"]+)"/.exec(attrs);
    if (!m) return tag;
    const slug = m[1];
    const cls = /\bclass="([^"]*)"/.exec(attrs)?.[1] ?? '';
    const rest = attrs.replace(m[0], '').replace(/\s+/g, ' ').trim();
    const sizes = sizesFor(cls);
    const load = lead-- > 0 ? (lead === 1 ? 'fetchpriority="high"' : 'loading="eager"') : 'loading="lazy"';
    return `<picture><source type="image/avif" srcset="${srcSet(slug, 'avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcSet(slug, 'webp')}" sizes="${sizes}"><img ${rest} src="${fallback(slug)}" ${load} decoding="async"></picture>`;
  });
  return html.replace(/<a\b([^>]*\bhref="https?:[^"]*"[^>]*)>/g, (tag, attrs: string) => (/\btarget=/.test(attrs) ? tag : `<a${attrs} target="_blank" rel="noopener noreferrer">`));
}

/** Small partials (nav, footer) as React nodes, for pages that are React components themselves. */
export function renderHtml(html: string) {
  html = navHtml(html);
  const options: HTMLReactParserOptions = {
    replace(node: DOMNode) {
      if (!(node instanceof Element)) return;
      if (node.name === 'img' && node.attribs.src?.startsWith('img:')) {
        const { alt, ...props } = attributesToProps(node.attribs) as Record<string, unknown> & { alt?: string };
        delete (props as Record<string, unknown>).src;
        return <Pic slug={node.attribs.src.slice(4)} alt={alt ?? ''} sizes={sizesFor(node.attribs.class ?? '')} {...props} />;
      }
      if (node.name === 'a' && node.attribs.href?.startsWith('/')) {
        const { href, ...rest } = attributesToProps(node.attribs) as { href: string } & Record<string, unknown>;
        return <Link href={href} {...rest}>{domToReact(node.children as DOMNode[], options)}</Link>;
      }
      if (node.name === 'a' && /^https?:/.test(node.attribs.href ?? '')) {
        return <a {...attributesToProps(node.attribs)} target="_blank" rel="noopener noreferrer">{domToReact(node.children as DOMNode[], options)}</a>;
      }
    },
  };
  return parse(html, options);
}

export function readBoard(name: string) {
  return fs.readFileSync(path.join(process.cwd(), 'content/boards', `${name}.html`), 'utf8');
}

/** One canvas board, served as static HTML from content/boards/<name>.html. */
export default function Board({ name, className = '' }: { name: string; className?: string }) {
  return <div className={`board b-${name} ${className}`} dangerouslySetInnerHTML={{ __html: boardHtml(heroHtml(name, readBoard(name)).replace('<!-- said: src/lib/said.ts -->', saidHtml).replace('<!-- videos: src/lib/videos.ts -->', videosHtml), name !== 'home2') }} />;
}
