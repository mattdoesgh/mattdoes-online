import { NotebookDay, ThemeProvider } from '@mattdoes/ds';

const tagPaths = { craft: '/topics/craft/', music: '/topics/music/' };

function Sheet({ theme, long = false }: { theme: 'light' | 'dark'; long?: boolean }) {
  return (
    <ThemeProvider theme={theme}>
      <main className="page page--archive page--thoughts">
        <section className="notebook">
          <NotebookDay
            date="2026-07-15"
            sequence={1}
            topics={[
              { label: 'craft', count: 2, path: '/topics/craft/' },
              { label: 'music', count: 1, path: '/topics/music/' },
            ]}
            thoughts={[
              {
                id: 't-20260715-0815',
                date: '2026-07-15T13:15:00.000Z',
                html: '<p>A quiet interface can still have a strong point of view.</p>',
                tags: ['craft'],
                tagPaths,
              },
              {
                id: 't-20260715-1430',
                date: '2026-07-15T19:30:00.000Z',
                html: long
                  ? '<blockquote><p>The record sleeve is a better model than the dashboard, especially when the material needs room to breathe across several lines.</p></blockquote>'
                  : '<p>The record sleeve is a better model than the dashboard.</p>',
                tags: ['craft', 'music'],
                tagPaths,
                quote: long,
              },
            ]}
          />
        </section>
      </main>
    </ThemeProvider>
  );
}

export const Light = () => <Sheet theme="light" />;
export const Dark = () => <Sheet theme="dark" />;
export const LongQuote = () => <Sheet theme="light" long />;
