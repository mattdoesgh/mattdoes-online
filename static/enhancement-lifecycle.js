// enhancement-lifecycle.js — activation policy for the hands-on cover and
// Listening instrument. A consumer receives the current motion preference and
// may return a cleanup function that pauses its work.

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Run `enhance` for the current visible browser session. Consumers may attach
 * direct-interaction handlers or start animation work, then return the cleanup
 * that cancels that work when the session is suspended. In reduced motion the
 * session still runs for state and static signals, with `reducedMotion: true`.
 *
 * @param {(state: { reducedMotion: boolean }) => void | (() => void)} enhance
 * @returns {{ destroy: () => void }}
 */
export function createEnhancementLifecycle(enhance) {
  const motion = window.matchMedia?.(REDUCED_MOTION_QUERY);
  let suspend = null;
  let pagePresent = true;

  const start = () => {
    if (suspend || !pagePresent || document.prerendering || document.visibilityState !== 'visible') return;
    const cleanup = enhance({ reducedMotion: Boolean(motion?.matches) });
    suspend = typeof cleanup === 'function' ? cleanup : () => {};
  };
  const stop = () => {
    if (!suspend) return;
    const cleanup = suspend;
    suspend = null;
    cleanup();
  };
  const syncVisibility = () => {
    if (document.visibilityState === 'visible') start();
    else stop();
  };
  const restart = () => {
    stop();
    start();
  };
  const suspendPage = () => {
    pagePresent = false;
    stop();
  };
  const restoreFromCache = (event) => {
    if (!event.persisted) return;
    pagePresent = true;
    start();
  };

  document.addEventListener('visibilitychange', syncVisibility);
  document.addEventListener('prerenderingchange', syncVisibility);
  window.addEventListener('pagehide', suspendPage);
  window.addEventListener('pageshow', restoreFromCache);
  motion?.addEventListener?.('change', restart);
  start();

  return {
    destroy() {
      document.removeEventListener('visibilitychange', syncVisibility);
      document.removeEventListener('prerenderingchange', syncVisibility);
      window.removeEventListener('pagehide', suspendPage);
      window.removeEventListener('pageshow', restoreFromCache);
      motion?.removeEventListener?.('change', restart);
      stop();
    },
  };
}
