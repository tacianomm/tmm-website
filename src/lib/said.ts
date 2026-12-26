import items from '../../content/testimonials.json';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const arrow = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

/** Home: a short piece of every recommendation, side by side in a strip that slides (components/Carousel.tsx).
 *  Without scripts it still scrolls sideways by touch, trackpad or keyboard. Full texts are on /testimonials. */
export const saidHtml = () => `<section data-bg="green" id="said" style="background: #0B2B28; padding: 9cqw 2.2cqw 8cqw"><p class="m rv" style="color: #9FE5CC">( In their words )</p><h2 class="k rv" style="font-size: max(6.6cqw, calc(6.6 * var(--kmin, 0px))); max-width: 70cqw; margin: 1cqw 0 4.4cqw">What people remember <span class="s" style="font-size: 1.04em">after the project ends.</span></h2>`
  + `<div class="rv" data-car role="region" aria-roledescription="carousel" aria-label="Recommendations"><div class="tmh" tabindex="0">`
  + items.map((t, i) => `<figure class="tmh-c" role="group" aria-label="${i + 1} of ${items.length}"><span class="tmh-q s" aria-hidden="true">“</span><blockquote><p class="b">${esc(t.short)}</p></blockquote><figcaption><img class="tmh-p" src="/img/tm-${t.img}-176.webp" alt="" width="176" height="176" loading="lazy" decoding="async"><span class="tmh-w"><strong>${esc(t.name)}</strong><span class="m">${esc(t.role)}</span><span class="m tmh-r">${esc(t.rel)}</span></span></figcaption></figure>`).join('')
  + `</div><div class="tmh-n"><button type="button" data-go="-1" aria-label="Previous recommendations">${arrow('M19 12H5M12 19l-7-7 7-7')}</button><button type="button" data-go="1" aria-label="Next recommendations">${arrow('M5 12h14M12 5l7 7-7 7')}</button><span class="tmh-b" aria-hidden="true"><i></i></span><a class="go m" href="/testimonials">All eight recommendations ↗</a></div></div></section>`;
