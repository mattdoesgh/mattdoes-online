import {
  PageShell,
  ArticleRow,
  safeUrl,
  type DateInput,
} from '../../src/index';

export interface TopicItem {
  kind: string;
  title?: string;
  url: string;
  date: DateInput;
  excerpt: string;
  topics: string[];
  catalogIndex?: number;
  catalogEmphasis?: 'poster' | 'index';
  catalogVariant?: 'split' | 'stamp' | 'field';
}

export interface TopicSummary {
  name: string;
  path: string;
  count: number;
  counts: Record<string, number>;
  latestAt?: string | null;
  items: TopicItem[];
}

export interface TopicPageProps {
  siteConfig: { title?: string; footerText?: string; status?: string };
  topic: TopicSummary;
  allTopics: { name: string; path: string; count: number }[];
  nowPlaying?: string;
}

/** One durable cross-kind topic projection derived from the Content model. */
export function TopicPage({ siteConfig, topic, allTopics, nowPlaying = '' }: TopicPageProps) {
  const topicKey = topic.name.trim().toLowerCase();
  const sharedCounts = new Map<string, number>();
  for (const item of topic.items) {
    for (const name of item.topics) {
      const key = name.trim().toLowerCase();
      if (key && key !== topicKey) sharedCounts.set(key, (sharedCounts.get(key) || 0) + 1);
    }
  }
  // One accidental co-tag is not enough to imply a useful connection.
  const relatedTopics = allTopics
    .map((other) => ({ other, shared: sharedCounts.get(other.name.trim().toLowerCase()) || 0 }))
    .filter(({ other, shared }) => other.path !== topic.path && shared >= 2)
    .sort((a, b) => b.shared - a.shared || a.other.name.localeCompare(b.other.name))
    .slice(0, 5)
    .map(({ other }) => other);
  const tagPaths = Object.fromEntries(allTopics.map(other => [other.name.trim().toLowerCase(), other.path]));

  return (
    <PageShell
      active="blog"
      siteTitle={siteConfig.title}
      manualStatus={siteConfig.status}
      nowPlaying={nowPlaying}
      footerText={siteConfig.footerText ?? ''}
    >
      <main className="page page--archive page--single-column topic-page page--topic-catalog" id="main">
        <section className="timeline topic-path writing-catalog topic-catalog" aria-labelledby="topic-title">
          <header className="post-head">
            <h1 id="topic-title">{topic.name}</h1>
          </header>
          <div className="topic-path__entries catalog-stack">
            {topic.items.map((item, index) => (
              <ArticleRow
                key={`${item.url}:${index}`}
                url={safeUrl(item.url)}
                title={item.title || item.excerpt}
                summary={item.title ? item.excerpt : undefined}
                date={item.date}
                kind={item.kind}
                tags={item.topics}
                tagPaths={tagPaths}
                showKind
                catalogIndex={item.catalogIndex}
                catalogEmphasis={item.catalogEmphasis}
                catalogVariant={item.catalogVariant}
                surface="topic"
              />
            ))}
          </div>

          {relatedTopics.length ? (
            <nav className="topic-related" aria-label="related topics">
              <h2>related</h2>
              <ul>
                {relatedTopics.map((other) => (
                  <li key={other.path}><a href={safeUrl(other.path)}>{other.name}</a></li>
                ))}
              </ul>
            </nav>
          ) : null}
        </section>
      </main>
    </PageShell>
  );
}
