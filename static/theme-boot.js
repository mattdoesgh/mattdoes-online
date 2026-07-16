// theme-boot.js — applies the visitor's saved theme + accent BEFORE first
// paint, so a navigation never flashes the default dark/pink before the
// deferred tweaks.js gets a chance to run. Loaded *synchronously* in the
// document <head>, ahead of the stylesheet — that ordering is the whole
// point, so it must never be deferred/async.
//
// This deliberately duplicates the ACCENTS map and TWEAK_DEFAULTS from
// static/tweaks.js (its apply()). Keep the two in sync — test/contrast.test.js
// parses the tweaks.js map, and theme-boot must resolve accents identically.
(function () {
  var ACCENTS = {
    warm:  "oklch(0.65 0.09 65)",
    pink:  "#f77bc9",
    blue:  "oklch(0.65 0.12 240)",
    green: "oklch(0.65 0.12 150)"
  };
  var theme = "system", accent = "pink";   // tweaks.js TWEAK_DEFAULTS
  try {
    var raw = localStorage.getItem('mdo:tweaks:v1');
    if (raw) {
      var p = JSON.parse(raw);
      if (p && typeof p === 'object') {
        if (p.theme === 'system' || p.theme === 'light' || p.theme === 'dark') {
          theme = p.theme;
        } else if ('dark' in p) {
          // Backward-compatible read of the v1 dark:boolean preference.
          theme = p.dark ? 'dark' : 'light';
        }
        if (typeof p.accent === 'string') accent = p.accent;
      }
    }
  } catch (e) { /* private mode / bad JSON — keep the system/pink defaults */ }

  var resolved = theme;
  if (theme === 'system') {
    try {
      resolved = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) {
      // Leave data-theme unset so the CSS media-query fallback follows the OS.
      resolved = '';
    }
  }
  var r = document.documentElement;
  r.dataset.themeChoice = theme;
  if (resolved) r.dataset.theme = resolved;
  else r.removeAttribute('data-theme');
  r.style.setProperty('--accent', ACCENTS[accent] || ACCENTS.warm);
})();
