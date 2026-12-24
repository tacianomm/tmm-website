'use client';
import { useEffect } from 'react';

type SenderWindow = Window & { Sender?: string; sender?: { (...args: unknown[]): void; q?: unknown[]; l?: number } };

/** The Sender.net sign-up form from the current site (same account and form ids). T-276: replace with a more modern tool. */
export default function SenderForm() {
  useEffect(() => {
    const w = window as SenderWindow;
    if (!w.sender) {
      w.Sender = 'sender';
      const fn: NonNullable<SenderWindow['sender']> = (...args: unknown[]) => { (fn.q = fn.q || []).push(args); };
      fn.l = Date.now();
      w.sender = fn;
      const s = document.createElement('script');
      s.async = true; s.src = 'https://cdn.sender.net/accounts_resources/universal.js';
      document.head.appendChild(s);
    }
    const t = setTimeout(() => w.sender?.('135c4561a75487'), 200);
    return () => clearTimeout(t);
  }, []);
  return <div className="sender-form-field" data-sender-form-id="dL9zqg" style={{ textAlign: 'left', minHeight: 220 }} />;
}
