import type { DateInput } from '../lib/format';
import { safeUrl } from '../lib/format';
import { Time } from './Time';
import { TagList } from './Tag';
import { TimelineRow } from './TimelineRow';

export interface ArticleRowProps {
  /** Permalink to the post. Sanitized before use. */
  url: string;
  /** Post title. */
  title: string;
  /** Publish date (absolute instant; rendered in Central Time). */
  date: DateInput;
  /** One-line summary, shown after the title with an em-dash. */
  summary?: string;
  /** Reading time, e.g. `"4 min"`. Shown in the gutter on single-kind lists. */
  readTime?: string;
  /** Post tags, rendered as inline chips. */
  tags?: string[];
  /** Post kind, e.g. `"journal"` / `"making"`. Required when `showKind`. */
  kind?: string;
  /**
   * Mixed-kind timeline (e.g. /blog/): lead the gutter with the kind label,
   * put the date in the second slot, and stamp `data-kind` for kind filtering.
   * Single-kind listings (`false`, default) lead with the date and show the
   * read time instead.
   */
  showKind?: boolean;
  /** Normalized tag name → canonical Topic path. */
  tagPaths?: Record<string, string>;
  /** Build-derived archive rhythm; never authored as frontmatter. */
  catalogEmphasis?: 'poster' | 'index';
  /** Finite content-derived poster composition. */
  catalogVariant?: 'split' | 'stamp' | 'field';
  /** One-based long-form position in this catalog. */
  catalogIndex?: number;
  /** Fixed semantic variant for Topic/search-like catalog results. */
  surface?: 'timeline' | 'topic';
}

/** One article entry on a timeline (journal / making). */
export function ArticleRow({
  url,
  title,
  date,
  summary,
  readTime,
  tags,
  kind,
  showKind = false,
  tagPaths,
  catalogEmphasis,
  catalogVariant,
  catalogIndex,
  surface = 'timeline',
}: ArticleRowProps) {
  const titleLink = (
    <a className="article-row__title" href={safeUrl(url)}>
      <strong>{title}</strong>
    </a>
  );
  return (
    <TimelineRow
      kind={kind}
      tags={tags}
      className={['article-row', 'catalog-entry', surface === 'topic' ? `topic-entry topic-entry--${kind || 'post'}` : ''].filter(Boolean).join(' ')}
      as={surface === 'topic' ? 'article' : 'div'}
      featured={catalogEmphasis === 'poster'}
      catalogEmphasis={catalogEmphasis}
      catalogVariant={catalogVariant}
      catalogIndex={catalogIndex}
      gutter={
        <>
          <span className="kind">{showKind ? kind : <Time date={date} />}</span>
          <span className="when">{showKind ? <Time date={date} /> : readTime || ''}</span>
          {catalogIndex ? <span className="catalog-entry__number" aria-hidden="true">{String(catalogIndex).padStart(2, '0')}</span> : null}
        </>
      }
    >
      <div className="body article-row__body">
        {surface === 'topic' ? <h2 className="article-row__heading">{titleLink}</h2> : titleLink}
        {summary ? <span className="article-row__summary">{summary}</span> : null}
        {tags?.length ? (
          <span className="article-row__tags">
            <TagList tags={tags} tagPaths={tagPaths} />
          </span>
        ) : null}
      </div>
    </TimelineRow>
  );
}
