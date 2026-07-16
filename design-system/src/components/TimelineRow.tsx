import type { ReactNode } from 'react';

export interface TimelineRowProps {
  kind?: string;
  tags?: string[];
  gutter: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  featured?: boolean;
  catalogEmphasis?: 'poster' | 'index';
  catalogVariant?: 'split' | 'stamp' | 'field';
  catalogIndex?: number;
  className?: string;
  as?: 'div' | 'article';
}

/** Shared row shell for feed entries, preserving the `.row` data contract. */
export function TimelineRow({
  kind,
  tags = [],
  gutter,
  children,
  actions,
  featured = false,
  catalogEmphasis,
  catalogVariant,
  catalogIndex,
  className = '',
  as: Root = 'div',
}: TimelineRowProps) {
  const safeKind = kind ? kind.toLowerCase().replace(/[^a-z0-9-]+/g, '-') : '';
  const classes = ['row', safeKind ? `row--${safeKind}` : '', className].filter(Boolean).join(' ');
  return (
    <Root
      className={classes}
      data-kind={kind || undefined}
      data-tags={tags.join(' ')}
      data-featured={featured ? 'true' : undefined}
      data-catalog-emphasis={catalogEmphasis}
      data-catalog-variant={catalogVariant}
      data-catalog-index={catalogIndex}
    >
      <div className="gutter">{gutter}</div>
      <div>
        {children}
        {actions ? <div className="actions">{actions}</div> : null}
      </div>
    </Root>
  );
}
