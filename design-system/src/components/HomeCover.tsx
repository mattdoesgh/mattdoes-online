import type { ReactNode } from 'react';
import { ArchivalLabel } from './ArchivalLabel';
import { DerivedSignalDisclosure } from './DerivedSignalDisclosure';
import { PosterField } from './PosterField';

export type HomeCoverColor = 'cyan-scan' | 'amber-index' | 'violet-raster' | 'lime-field';
export type HomeCoverComposition = 'grid' | 'poster' | 'field';

export interface HomeCoverProps {
  /** The stable first and quieter second parts of the publication wordmark. */
  name: string;
  suffix?: string;
  /** Quiet authored description kept visible before enhancement. */
  bio?: ReactNode;
  /** Finite visual mappings derived upstream from public editorial data. */
  colorSignal: HomeCoverColor;
  compositionSignal: HomeCoverComposition;
  /** Human-readable derived value and the public inputs that produced it. */
  signalValue: ReactNode;
  signalSource: ReactNode;
}

/** Static publication cover; the optional browser layer only retunes its decorative field. */
export function HomeCover({
  name,
  suffix = '',
  bio,
  colorSignal,
  compositionSignal,
  signalValue,
  signalSource,
}: HomeCoverProps) {
  return (
    <section
      className="home-cover"
      aria-labelledby="home-title"
      data-home-cover
      data-cover-tune="rest"
      data-signal-color={colorSignal}
      data-signal-composition={compositionSignal}
    >
      <ArchivalLabel index="01" code="/">home / cover to index</ArchivalLabel>
      <PosterField label="Publication cover visual field" glyph={(name || 'M').slice(0, 1)}>
        <p className="home-cover__serial">mattdoes.online / public editorial signal</p>
        <h1 id="home-title">
          <span>{name}</span>
          {suffix ? <span className="home-cover__suffix">{suffix}</span> : null}
          <span className="home-cover__dot" aria-hidden="true">.</span>
        </h1>
        {bio ? <div className="home-cover__bio">{bio}</div> : null}
        <nav className="home-cover__routes" aria-label="Cover routes">
          <a href="#editorial-index">open the index ↓</a>
          <a href="/listening/">Listening signal ↘</a>
        </nav>
        <button type="button" data-home-cover-control hidden>retune cover ↗</button>
        <p className="home-cover__instruction" data-home-cover-instruction hidden>
          press, drag, or touch the field; release returns it to rest
        </p>
        <DerivedSignalDisclosure value={signalValue} source={signalSource} />
      </PosterField>
    </section>
  );
}
