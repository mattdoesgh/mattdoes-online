import type { ReactNode } from 'react';

export interface MarginNoteProps {
  /** Visible annotation number or short archival label. */
  label: ReactNode;
  /** Note content, kept in ordinary document order at every viewport. */
  children: ReactNode;
  /** Preferred wide-screen margin; narrow screens always place the note inline. */
  side?: 'start' | 'end';
}

/** A reading annotation that occupies a margin when space permits and moves inline when it does not. */
export function MarginNote({ label, children, side = 'start' }: MarginNoteProps) {
  const accessibleLabel = typeof label === 'string' || typeof label === 'number'
    ? `margin note: ${label}`
    : 'margin note';
  return (
    <aside className="margin-note" data-side={side} aria-label={accessibleLabel}>
      <span className="margin-note__label">{label}</span>
      <div className="margin-note__body">{children}</div>
    </aside>
  );
}
