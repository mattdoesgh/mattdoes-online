// Homepage — a publication cover resolving into a reader-first editorial index.
// Selection and signal derivation belong upstream in lib/editorial-*.js; this
// renderer keeps the complete static reading and navigation path in document flow.
import {
  ArchivalLabel,
  ArticleRow,
  HomeCover,
  NotebookDay,
  PageShell,
  Time,
  safeUrl,
  type ArticleRowProps,
  type HomeCoverColor,
  type HomeCoverComposition,
  type NotebookDayProps,
} from '../../src/index';

export interface IndexSite {
  config?: { title?: string; footerText?: string; status?: string };
  bio?: string;
  identity?: { name?: string; handle?: string };
  nowPlaying?: string;
}

export interface HomeArticle extends ArticleRowProps {
  kind: string;
}

export interface HomeTopic {
  name: string;
  path: string;
  count: number;
}

export interface HomeListeningLead {
  track?: string;
  artist?: string;
  album?: string;
}

export interface EditorialHome {
  featured: HomeArticle | null;
  recentWriting: HomeArticle[];
  recentNotebookDays: NotebookDayProps[];
  developedTopics: HomeTopic[];
  listeningLead: HomeListeningLead | null;
}

export interface EditorialSignal {
  kind: 'derived-seed';
  seed: number;
  basis: string[];
  variant?: string;
}

export interface EditorialSignals {
  section: EditorialSignal;
  color: EditorialSignal & { variant: HomeCoverColor };
  composition: EditorialSignal & { variant: HomeCoverComposition };
}

export interface IndexPageProps {
  site: IndexSite;
  editorial: EditorialHome;
  signals: EditorialSignals;
}

function wordmark(site: IndexSite) {
  const identity = site.identity || {};
  const brand = (site.config?.title || '').split('.')[0] || identity.name || '';
  const nameLen = identity.name && brand.toLowerCase().startsWith(identity.name.toLowerCase())
    ? identity.name.length
    : brand.length;
  return { name: brand.slice(0, nameLen), suffix: brand.slice(nameLen) };
}

function signalSource(signal: EditorialSignal) {
  return signal.basis.join(' · ');
}

export function IndexPage({ site, editorial, signals }: IndexPageProps) {
  const { name, suffix } = wordmark(site);
  const featured = editorial.featured;
  const listening = editorial.listeningLead;

  return (
    <PageShell
      active="home"
      siteTitle={site.config?.title}
      manualStatus={site.config?.status}
      nowPlaying={site.nowPlaying || ''}
      footerText={site.config?.footerText ?? ''}
    >
      <main className="page page--home" id="main">
        <HomeCover
          name={name}
          suffix={suffix}
          bio={site.bio}
          colorSignal={signals.color.variant}
          compositionSignal={signals.composition.variant}
          signalValue={`${signals.color.variant} / ${signals.composition.variant}`}
          signalSource={`color inputs: ${signalSource(signals.color)}; composition inputs: ${signalSource(signals.composition)}`}
        />

        <section className="home-index" id="editorial-index" aria-labelledby="editorial-index-title">
          <header className="home-index__head">
            <ArchivalLabel index="02" code="/blog/">editorial index / reader-first projection</ArchivalLabel>
            <h2 id="editorial-index-title">recent work and notebook signals</h2>
            <a href="/blog/">full writing archive →</a>
          </header>

          {featured ? (
            <article className={`home-feature home-feature--${featured.kind}`}>
              <p className="home-feature__meta">
                <span>{featured.kind}</span>
                <Time date={featured.date} format="day" />
              </p>
              <h2><a href={safeUrl(featured.url)}>{featured.title}</a></h2>
              {featured.summary ? <p>{featured.summary}</p> : null}
              <a className="home-feature__link" href={safeUrl(featured.url)}>open the reading room →</a>
            </article>
          ) : (
            <p className="muted">Nothing published yet.</p>
          )}

          {editorial.recentWriting.length ? (
            <section className="home-writing" aria-labelledby="home-writing-title">
              <header>
                <h2 id="home-writing-title">recent writing</h2>
                <a href="/blog/">all writing ↗</a>
              </header>
              {editorial.recentWriting.map(entry => (
                <ArticleRow key={entry.url} {...entry} showKind />
              ))}
            </section>
          ) : null}

          <section className="home-notebook" aria-labelledby="home-notebook-title">
            <header>
              <h2 id="home-notebook-title">recent Thoughts</h2>
              <a href="/thoughts/">open the notebook ↗</a>
            </header>
            {editorial.recentNotebookDays.length
              ? editorial.recentNotebookDays.map(day => (
                  <NotebookDay key={day.date} {...day} permalinkBase="/thoughts/" />
                ))
              : <p className="muted">The notebook is empty for now.</p>}
          </section>

          <aside className="home-listening" aria-labelledby="home-listening-title">
            <ArchivalLabel index="03" code="/listening/">Listening / ambient signal source</ArchivalLabel>
            <h2 id="home-listening-title">{listening?.track || 'recent Listening'}</h2>
            {listening ? <p>{[listening.artist, listening.album].filter(Boolean).join(' · ')}</p> : null}
            <a href="/listening/">open the silent timeline ↘</a>
          </aside>

          {editorial.developedTopics.length ? (
            <nav className="home-topics" aria-label="Developed Topic paths">
              <span>developed Topics</span>
              {editorial.developedTopics.map(topic => (
                <a key={topic.path} href={safeUrl(topic.path)}>{topic.name} <small>{topic.count}</small></a>
              ))}
            </nav>
          ) : null}
        </section>
      </main>
    </PageShell>
  );
}
