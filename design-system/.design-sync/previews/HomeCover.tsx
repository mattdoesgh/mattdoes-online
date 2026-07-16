import { HomeCover, ThemeProvider } from '@mattdoes/ds';

function Cover({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <ThemeProvider theme={theme}>
      <HomeCover
        name="matt"
        suffix="does"
        bio="Writing, notes, and instruments for noticing what a small system remembers."
        colorSignal="violet-raster"
        compositionSignal="field"
        signalValue="violet raster / field"
        signalSource="Listening artist, track, and album from the public recent snapshot"
      />
    </ThemeProvider>
  );
}

export const Light = () => <Cover theme="light" />;
export const Dark = () => <Cover theme="dark" />;
