import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import manifest from '../../content/img-manifest.json';
import ContactForm from './ContactForm';

type Img = { w: number; h: number; widths: number[] };
const images = manifest as Record<string, Img>;

/** A responsive AVIF/WebP picture for an image listed in content/img-manifest.json. */
export function Pic({ slug, alt, sizes = '(max-width: 760px) 92vw, 34vw', eager = false, ...rest }: { slug: string; alt: string; sizes?: string; eager?: boolean } & React.ImgHTMLAttributes<HTMLImageElement>) {
  const im = images[slug];
  if (!im) throw new Error(`Unknown image ${slug}`);
  const set = (fmt: string) => im.widths.map((w) => `/img/${slug}-${w}.${fmt} ${w}w`).join(', ');
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...rest} alt={alt} src={`/img/${slug}-${im.widths[im.widths.length - 1]}.webp`} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}

/** Board markup to React: images become pictures, internal links become client links, outside links open in a new tab. */
export function renderHtml(html: string) {
  const options: HTMLReactParserOptions = {
    replace(node: DOMNode) {
      if (!(node instanceof Element)) return;
      if (node.name === 'img' && node.attribs.src?.startsWith('img:')) {
        const cls = node.attribs.class ?? '';
        const eager = /\bfx\b/.test(cls);
        const { alt, ...props } = attributesToProps(node.attribs) as Record<string, unknown> & { alt?: string };
        delete (props as Record<string, unknown>).src;
        return <Pic slug={node.attribs.src.slice(4)} alt={alt ?? ''} eager={eager} sizes={eager ? '140vw' : /\b(rc|gr)\b/.test(cls) ? '(max-width: 760px) 46vw, 18vw' : undefined} {...props} />;
      }
      if (node.name === 'a' && node.attribs.href?.startsWith('/')) {
        const { href, ...rest } = attributesToProps(node.attribs) as { href: string } & Record<string, unknown>;
        return <Link href={href} {...rest}>{domToReact(node.children as DOMNode[], options)}</Link>;
      }
      if (node.name === 'a' && /^https?:/.test(node.attribs.href ?? '')) {
        return <a {...attributesToProps(node.attribs)} target="_blank" rel="noopener noreferrer">{domToReact(node.children as DOMNode[], options)}</a>;
      }
      if (node.name === 'div' && 'data-sender-form' in node.attribs) return <ContactForm />;
    },
  };
  return parse(html, options);
}

export function readBoard(name: string) {
  return fs.readFileSync(path.join(process.cwd(), 'content/boards', `${name}.html`), 'utf8');
}

/** One canvas board, rendered from content/boards/<name>.html. */
export default function Board({ name, className = '' }: { name: string; className?: string }) {
  return <div className={`board b-${name} ${className}`}>{renderHtml(readBoard(name))}</div>;
}
