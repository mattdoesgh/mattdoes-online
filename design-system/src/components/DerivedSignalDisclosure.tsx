import type { ReactNode } from 'react';

export interface DerivedSignalDisclosureProps {
  /** Visible name for the derived value. */
  label?: ReactNode;
  /** The deterministic value surfaced by the composition. */
  value: ReactNode;
  /** A truthful description of the real inputs used to derive the value. */
  source: ReactNode;
  /** Optional additional explanation of the derivation. */
  children?: ReactNode;
  /** Expand the native disclosure in the static render. */
  open?: boolean;
}

/** A no-script disclosure that keeps a derived visual value tied to its provenance. */
export function DerivedSignalDisclosure({
  label = 'derived visual signal',
  value,
  source,
  children,
  open = false,
}: DerivedSignalDisclosureProps) {
  return (
    <details className="derived-signal-disclosure" open={open || undefined}>
      <summary>
        <span className="derived-signal-disclosure__label">{label}</span>
        <span className="derived-signal-disclosure__value">{value}</span>
      </summary>
      <dl>
        <div>
          <dt>derived from</dt>
          <dd>{source}</dd>
        </div>
      </dl>
      {children ? <div className="derived-signal-disclosure__note">{children}</div> : null}
    </details>
  );
}
