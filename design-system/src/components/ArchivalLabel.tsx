import type { ReactNode } from 'react';

export interface ArchivalLabelProps {
  /** Optional human-readable sequence or room number. */
  index?: ReactNode;
  /** The archival subject shown as the label's primary text. */
  children: ReactNode;
  /** Optional real catalog, route, or record identifier. */
  code?: ReactNode;
}

/** A compact archival label whose visible metadata remains meaningful without styling. */
export function ArchivalLabel({ index, children, code }: ArchivalLabelProps) {
  return (
    <span className="archival-label">
      {index != null ? <span className="archival-label__index">{index}</span> : null}
      <span className="archival-label__subject">{children}</span>
      {code != null ? <span className="archival-label__code">{code}</span> : null}
    </span>
  );
}
