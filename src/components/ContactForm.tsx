'use client';
import { useEffect } from 'react';

const ENDPOINT = 'https://stats.sender.net/forms/dL9zqg/subscribe';

/**
 * Behaviour for the "Send a message" form drawn on the Contact board (the markup is in content/boards/contact.html).
 * It posts to the same Sender.net list the current site uses (form dL9zqg) with one JSON request, the one Sender's own
 * embed sends, so no third-party script is loaded. Without JavaScript the form opens an email instead.
 * T-276: move to a more modern tool.
 */
export default function ContactForm() {
  useEffect(() => {
    const form = document.querySelector<HTMLFormElement>('form.cf');
    if (!form) return;
    const input = form.querySelector<HTMLInputElement>('#cf-email')!;
    const button = form.querySelector<HTMLButtonElement>('button')!;
    const label = form.querySelector<HTMLElement>('.cf-l')!;
    const msg = form.querySelector<HTMLElement>('.cf-msg')!;
    let state: 'idle' | 'sending' | 'done' = 'idle';
    const onSubmit = async (e: SubmitEvent) => {
      e.preventDefault();
      if (state !== 'idle') return;
      const done = () => { state = 'done'; label.textContent = 'Sent'; button.disabled = true; input.readOnly = true; msg.textContent = 'Thank you. Your email is saved.'; };
      if (new FormData(form).get('company')) { done(); return; } // filled only by bots
      state = 'sending'; label.textContent = 'Sending'; button.disabled = true; msg.textContent = '';
      try {
        const res = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email: input.value.trim(), firstname: '', site_visit: true, url: window.location.href }),
        });
        const json = (await res.json()) as { success?: boolean };
        if (!json.success) throw new Error('refused');
        done();
      } catch {
        state = 'idle'; label.textContent = 'Send'; button.disabled = false;
        msg.innerHTML = 'That did not go through. Write to me at <a href="mailto:tacianomm@gmail.com">tacianomm@gmail.com</a>';
      }
    };
    form.addEventListener('submit', onSubmit);
    return () => form.removeEventListener('submit', onSubmit);
  }, []);
  return null;
}
