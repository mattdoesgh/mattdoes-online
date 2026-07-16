import { DerivedSignalDisclosure, ThemeProvider } from '@mattdoes/ds';

const sample = (
  <DerivedSignalDisclosure
    value="cyan scan / 0.42"
    source="recent track identity and playback state"
    open
  >
    The value controls decorative color and geometry only.
  </DerivedSignalDisclosure>
);

export const Light = () => <ThemeProvider theme="light">{sample}</ThemeProvider>;

export const Dark = () => <ThemeProvider theme="dark">{sample}</ThemeProvider>;
