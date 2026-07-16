import type { ReactNode } from 'react';
import { RegistrationMarks } from './RegistrationMarks';

export interface PosterFieldProps {
  /** Accessible name for the authored poster composition. */
  label: string;
  /** One or two decorative display characters; defaults to M. */
  glyph?: string;
  /** Semantic poster copy, headings, and disclosures. */
  children: ReactNode;
}

/** A static CSS/SVG poster field around authored semantic content. */
export function PosterField({ label, glyph = 'M', children }: PosterFieldProps) {
  return (
    <section className="poster-field" aria-label={label}>
      <RegistrationMarks />
      <svg
        className="poster-field__graphic"
        viewBox="0 0 100 100"
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect className="poster-field__base" x="0" y="0" width="100" height="100" />
        <path className="poster-field__line poster-field__line--primary" d="M-8 76 L38 26 L106 56" />
        <path className="poster-field__line poster-field__line--signal" d="M7 10 L78 92" />
        <circle className="poster-field__orbit" cx="64" cy="42" r="28" />
        <path className="poster-field__scan" d="M0 64 H100 M0 69 H100 M0 74 H100" />
        <rect className="poster-field__pixel poster-field__pixel--ink" x="13" y="18" width="13" height="13" />
        <rect className="poster-field__pixel poster-field__pixel--signal" x="74" y="70" width="18" height="18" />
        <text className="poster-field__glyph" x="4" y="58">{glyph.slice(0, 2)}</text>
      </svg>
      <div className="poster-field__content">{children}</div>
    </section>
  );
}
