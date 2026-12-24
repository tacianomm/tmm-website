'use client';
import { useState } from 'react';

const ENDPOINT = 'https://stats.sender.net/forms/dL9zqg/subscribe';

/**
 * The drawn "Send a message" field and button, wired to the same Sender.net list the current site uses
 * (form dL9zqg). No third-party script: one JSON request, the same one Sender's own embed sends.
 * Without JavaScript the form falls back to opening an email. T-276: move to a more modern tool.
 */
export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === 'sending' || state === 'done') return;
    const data = new FormData(e.currentTarget);
    const email = String(data.get('email') ?? '').trim();
    if (data.get('company')) { setState('done'); return; } // filled only by bots
    setState('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, firstname: '', site_visit: true, url: window.location.href }),
      });
      const json = (await res.json()) as { success?: boolean };
      setState(json.success ? 'done' : 'error');
    } catch {
      setState('error');
    }
  }

  return (
    <form className="cf" onSubmit={onSubmit} action="mailto:tacianomm@gmail.com" method="post" encType="text/plain">
      <label className="m" htmlFor="cf-email" style={{ display: 'block', marginBottom: '.6cqw', color: '#8FA9A8' }}>Your email</label>
      <input id="cf-email" className="fi" type="email" name="email" required autoComplete="email" inputMode="email" maxLength={320} placeholder="you@company.com" readOnly={state === 'done'} />
      <input className="cf-hp" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="pill on" type="submit" disabled={state === 'sending' || state === 'done'} style={{ marginTop: '1.4cqw', width: '100%', boxSizing: 'border-box', justifyContent: 'center' }}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.15cqw', height: '1.15cqw', minWidth: 14, minHeight: 14, flex: 'none' }}>
          <path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z" /><path d="M20.7 3.3 9.34 14.66" />
        </svg>
        {state === 'sending' ? 'Sending' : state === 'done' ? 'Sent' : 'Send'}
      </button>
      <p className="m cf-msg" role="status" aria-live="polite">
        {state === 'done' && 'Thank you. Your email is saved.'}
        {state === 'error' && <>That did not go through. Write to me at <a href="mailto:tacianomm@gmail.com">tacianomm@gmail.com</a></>}
      </p>
    </form>
  );
}
