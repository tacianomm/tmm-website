import items from '../../content/videos.json';

export const CHANNEL = 'https://www.youtube.com/@tacianomm';
export const videos = items as { id: string; img: string; size: string; page?: string; kicker: string; title: string; text?: string; time: string; iso: string; date: string; lang?: string; alt: string }[];
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const card = (v: (typeof videos)[number]) => `<a class="yv yv-${v.size} rv" href="${watchUrl(v.id)}" data-yt="${v.id}" data-title="${esc(v.title)}"><span class="yv-f"><img class="yvi" src="img:${v.img}" alt="${esc(v.alt)}"><span class="yv-p" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/></svg></span><span class="yv-t m">${v.time}</span></span><span class="yv-c"><span class="m yv-k">${esc(v.kicker)}</span><strong class="k yv-n">${esc(v.title)}</strong>${v.text ? `<span class="b">${esc(v.text)}</span>` : ''}</span></a>`;

/** Me page: videos from content/videos.json. The TEDx talk in that list is on Highlights ("page"), as a link in the board (scripts/logos.py writes the one in the Talks grid). Each card is a plain link to YouTube; components/Videos.tsx plays it on the page instead.
 *  Nothing is requested from YouTube before a visitor presses play. */
export const videosHtml = () => `<section data-bg="navy" id="videos" style="background: #06111C; padding: 7cqw 2.2cqw 6cqw"><p class="m rv" style="color: #9FE5CC">( On video )</p><h2 class="k rv" style="font-size: max(6.6cqw, calc(6.6 * var(--kmin, 0px))); max-width: 80cqw; margin: 1cqw 0 4cqw">Life, <span class="s" style="font-size: 1.04em">when I'm not shipping.</span></h2><div class="yvg">`
  + videos.filter((v) => !v.page).map(card).join('')
  + `</div><p class="rv" style="margin-top: 3cqw"><a class="go b" href="${CHANNEL}">More on my YouTube channel ↗</a></p></section>`;
