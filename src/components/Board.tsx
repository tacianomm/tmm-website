import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import manifest from '../../content/img-manifest.json';

type Img = { w: number; h: number; widths: number[] };
const images = manifest as Record<string, Img>;
const DEFAULT_SIZES = '(max-width: 760px) 92vw, 34vw';
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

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
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...rest} alt={alt} src={fallback(slug)} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}

/** How wide each kind of board image is shown, so the browser picks the smallest file that is sharp enough. */
function sizesFor(cls: string) {
  if (/\bfx\b/.test(cls)) return '140vw';                                   // hero fractals, bleed past the screen
  if (/\bgr\b/.test(cls)) return '(max-width: 860px) 24vw, 6vw';            // hero tiles at rest
  if (/\brc\b/.test(cls)) return '(max-width: 860px) 50vw, 18vw';           // hero tiles, opened
  if (/\bpc\b/.test(cls)) return '(max-width: 860px) 34vw, 12vw';          // photo clouds on About: small frames
  if (/\bab\b/.test(cls)) return '(max-width: 860px) 40vw, 17vw';          // the six photos at the top of About
  if (/\bfl\b/.test(cls)) return '(max-width: 860px) 78vw, 56vw';          // TEDx filmstrip on Awards: one large photo at a time
  if (/\btpi\b/.test(cls)) return '(max-width: 860px) 12vw, 6vw';          // tiny photos on the home timeline teaser
  return DEFAULT_SIZES;
}

/**
 * Board markup to final HTML, as a string: images become pictures and outside links open in a new tab.
 * The boards are served as static HTML (React does not walk them on load), which keeps the home page's
 * few thousand elements out of the hydration work. Internal links are picked up by <Links />.
 * The colour layer of a hero tile (img.rc) is only seen on hover, so it starts blank and Motion fills it in.
 */
export function boardHtml(html: string) {
  // A page without a hero fractal starts with its own pictures: the first two load at once, the first with priority, so the largest thing on the first screen is not found late.
  let lead = /class="fx\b/.test(html) ? 0 : 2;
  html = html.replace(/<img\b([^>]*)>/g, (tag, attrs: string) => {
    const m = /\bsrc="img:([^"]+)"/.exec(attrs);
    if (!m) return tag;
    const slug = m[1];
    const cls = /\bclass="([^"]*)"/.exec(attrs)?.[1] ?? '';
    const rest = attrs.replace(m[0], '').replace(/\s+/g, ' ').trim();
    const sizes = sizesFor(cls);
    if (/\brc\b/.test(cls)) {
      return `<picture><source type="image/avif" data-srcset="${srcSet(slug, 'avif')}" sizes="${sizes}"><source type="image/webp" data-srcset="${srcSet(slug, 'webp')}" sizes="${sizes}"><img ${rest} src="${BLANK}" data-src="${fallback(slug)}" decoding="async"></picture>`;
    }
    const load = lead-- > 0 ? (lead === 1 ? 'fetchpriority="high"' : 'loading="eager"') : 'loading="lazy"';
    // The hero's second and third fractal only crossfade where the fractal is not drawn live (phones, touch screens): with a mouse on a wide screen they are never fetched
    const skip = /\bf[12]\b/.test(cls) ? `<source media="(min-width: 861px) and (hover: hover) and (pointer: fine)" srcset="${BLANK}">` : '';
    return `<picture>${skip}<source type="image/avif" srcset="${srcSet(slug, 'avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcSet(slug, 'webp')}" sizes="${sizes}"><img ${rest} src="${fallback(slug)}" ${load} decoding="async"></picture>`;
  });
  return html.replace(/<a\b([^>]*\bhref="https?:[^"]*"[^>]*)>/g, (tag, attrs: string) => (/\btarget=/.test(attrs) ? tag : `<a${attrs} target="_blank" rel="noopener noreferrer">`));
}

/** Small partials (nav, footer) as React nodes, for pages that are React components themselves. */
export function renderHtml(html: string) {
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
  return <div className={`board b-${name} ${className}`} dangerouslySetInnerHTML={{ __html: boardHtml(readBoard(name)) }} />;
}

/** Preload for the hero's first fractal, the largest thing painted on the home page (the phone and desktop heroes share it). */
export function HeroPreload({ slug, media }: { slug: string; media?: string }) {
  return <link rel="preload" as="image" type="image/avif" href={`/img/${slug}-${images[slug].widths[0]}.avif`} imageSrcSet={srcSet(slug, 'avif')} imageSizes="140vw" media={media} fetchPriority="high" />;
}
