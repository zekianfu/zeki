import type { CSSProperties } from 'react';
import { me } from '@/content/me';

const rows = [
  { label: 'Email', text: me.email, href: `mailto:${me.email}`, copy: true },
  { label: 'Phone', text: me.phone, href: `tel:${me.phone.replace(/[^+\d]/g, '')}`, copy: true },
  { label: 'LinkedIn', text: me.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), href: me.linkedin, copy: false },
  { label: 'CV', text: me.cv && 'Open my CV', href: me.cv && (process.env.NEXT_PUBLIC_BASE_PATH || '') + me.cv, copy: false },
].filter(r => r.text);

export function Contact() {
  return (
    <section className="world" id="contact" data-ink="#0b1c5c" aria-label="Contact" style={{ '--rows': rows.length } as CSSProperties}>
      <p className="name" aria-hidden="true"><span className="half ze"><i>Z</i><i>E</i></span><span className="half ki"><i>K</i><i>I</i></span></p>
      <img className="me" id="me" alt="" />
      <h2>Have a job or a project in mind? Tell me about it.</h2>
      <ul className="rows" id="rows">
        {rows.map(r => (
          <li key={r.label}>
            <a href={r.href} aria-label={`${r.label}: ${r.text}`}>{r.text}</a>
            {r.copy && <button type="button" data-copy={r.text} aria-label={`Copy ${r.label.toLowerCase()}`}>Copy</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}
