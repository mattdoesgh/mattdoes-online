import { MarginNote, ThemeProvider } from '@mattdoes/ds';

function Sample({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <ThemeProvider theme={theme}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(6rem, 1fr) minmax(0, 24rem) minmax(6rem, 1fr)',
          gap: '1.5rem',
          padding: '2rem',
          background: 'var(--color-canvas)',
          color: 'var(--color-ink)',
        }}
      >
        <MarginNote label="01">
          <p>Margin notation travels beside the reading line, then moves inline when the frame narrows.</p>
        </MarginNote>
        <p style={{ gridColumn: 2, margin: 0, fontFamily: 'var(--font-reading)', fontSize: '1.25rem', lineHeight: 1.58 }}>
          A calm reading column is the agreement that the authored sentence gets the longest uninterrupted line.
        </p>
        <MarginNote label="02" side="end">
          <p>Newsreader owns sustained prose while the surrounding display type carries the expressive frame.</p>
        </MarginNote>
      </div>
    </ThemeProvider>
  );
}

export const Light = () => <Sample theme="light" />;

export const Dark = () => <Sample theme="dark" />;
