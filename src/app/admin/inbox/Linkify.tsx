import React from 'react';
import styles from './inbox.module.css';

/**
 * Turns URLs inside a message into clickable links.
 *
 * Deliberately requires an explicit `http://`, `https://` or `www.` prefix.
 *
 * The tempting alternative — matching any `word.word` as a bare domain — is
 * actively wrong on this data. A real lead sent us
 * "Share info.ali.mohammad.badyari", and a bare-domain rule turns that into a
 * dead link the moment a telecaller reads it. Under-linking is a small
 * annoyance; linking someone's name is a bug you get blamed for.
 */
const URL_RE = /((?:https?:\/\/|www\.)[^\s<>()[\]{}"'`]+)/gi;

/** Punctuation that ends a sentence rather than belonging to the URL. */
const TRAILING = /[.,!?;:)\]}>]+$/;

export function Linkify({ text }: { text: string }) {
  const nodes: React.ReactNode[] = [];
  const re = new RegExp(URL_RE.source, 'gi');
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    let url = m[0];

    // "see https://cognera.in." — the full stop is punctuation, not the URL.
    const tail = url.match(TRAILING);
    if (tail) url = url.slice(0, -tail[0].length);
    if (!url) continue;

    if (m.index > last) nodes.push(text.slice(last, m.index));

    // A bare www. link has no scheme, and href without one is treated as a
    // relative path — which would navigate inside the panel instead of out.
    const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;

    nodes.push(
      <a
        key={`${m.index}-${url}`}
        href={href}
        target="_blank"
        // noreferrer as well as noopener: these URLs come from strangers on
        // WhatsApp, and there is no reason to leak the panel's address to them.
        rel="noopener noreferrer nofollow"
        className={styles.msgLink}
        onClick={(e) => e.stopPropagation()}
      >
        {url}
      </a>,
    );

    last = m.index + url.length;
  }

  if (last < text.length) nodes.push(text.slice(last));

  return <>{nodes}</>;
}
