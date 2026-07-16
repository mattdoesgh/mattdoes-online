import { ArchivalLabel, ThemeProvider } from '@mattdoes/ds';

const sample = (
  <ArchivalLabel index="02" code="MDO.WRITE.0713">
    writing / catalog to poster
  </ArchivalLabel>
);

export const Light = () => <ThemeProvider theme="light">{sample}</ThemeProvider>;

export const Dark = () => <ThemeProvider theme="dark">{sample}</ThemeProvider>;
