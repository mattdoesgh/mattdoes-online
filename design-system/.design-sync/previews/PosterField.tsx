import {
  ArchivalLabel,
  DerivedSignalDisclosure,
  PosterField,
  ThemeProvider,
} from '@mattdoes/ds';

function TrackSignal({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <ThemeProvider theme={theme}>
      <PosterField label="Selected-track visual poster" glyph="S">
        <ArchivalLabel index="01" code="LISTEN.0713.0042">selected track / silent instrument</ArchivalLabel>
        <h2>Movement 6</h2>
        <p>Floating Points, Pharoah Sanders &amp; the London Symphony Orchestra</p>
        <DerivedSignalDisclosure
          value="cyan scan / 0.42"
          source="recent track identity and playback state"
        />
      </PosterField>
    </ThemeProvider>
  );
}

export const Light = () => <TrackSignal theme="light" />;

export const Dark = () => <TrackSignal theme="dark" />;
