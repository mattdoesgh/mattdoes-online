import { RegistrationMarks, ThemeProvider } from '@mattdoes/ds';

function Sample({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <ThemeProvider theme={theme}>
      <div
        style={{
          position: 'relative',
          minHeight: '16rem',
          padding: '2rem',
          background: 'var(--color-paper)',
          border: '1px solid var(--color-ink)',
          color: 'var(--color-ink)',
          fontFamily: 'var(--font-display)',
          fontSize: '3rem',
        }}
      >
        <RegistrationMarks />
        02
      </div>
    </ThemeProvider>
  );
}

export const Light = () => <Sample theme="light" />;

export const Dark = () => <Sample theme="dark" />;
