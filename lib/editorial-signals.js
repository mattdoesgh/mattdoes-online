// lib/editorial-signals.js — pure visual-signal projection over public data.
//
// This module sits after the Content model's reader-facing projections and
// before React. It derives stable seeds only; CSS/JS consumers remain
// responsible for mapping those seeds to approved colors and compositions.
// Every seed carries the public-data basis that produced it so a renderer can
// label the value as derived rather than presenting it as telemetry.

function text(value) {
  return String(value ?? '').normalize('NFKC').trim();
}

function seedFrom(name, basis) {
  let hash = 0x811c9dc5;
  const input = [name, ...basis].join('\u001f');
  for (const char of input) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

const COLOR_VARIANTS = ['cyan-scan', 'amber-index', 'violet-raster', 'lime-field'];
const COMPOSITION_VARIANTS = ['grid', 'poster', 'field'];

function derivedSeed(name, basis, variants = []) {
  const seed = seedFrom(name, basis);
  return {
    kind: 'derived-seed',
    seed,
    basis,
    ...(variants.length ? { variant: variants[seed % variants.length] } : {}),
  };
}

function listeningTimestamp(entry) {
  const value = new Date(entry?.date).getTime();
  return Number.isFinite(value) ? value : 0;
}

function listeningIdentity(entry) {
  return [entry?.artist, entry?.track, entry?.album].map(text).join('\u001f');
}

function selectListeningRecord(listening) {
  return [...listening].filter(Boolean).sort((a, b) => {
    const precedence = Number(Boolean(b.nowPlaying)) - Number(Boolean(a.nowPlaying))
      || listeningTimestamp(b) - listeningTimestamp(a);
    if (precedence) return precedence;
    const left = listeningIdentity(a);
    const right = listeningIdentity(b);
    return left < right ? -1 : left > right ? 1 : 0;
  })[0] || null;
}

/**
 * Derive stable, explicitly sourced visual seeds from public projections.
 *
 * @param {object} input
 * @param {string} input.section public room key, such as `home` or `listening`
 * @param {{ featured?: { url?: string } | null, recentWriting?: object[] }} [input.editorial]
 * @param {{ path?: string }[]} [input.topics]
 * @param {{ artist?: string, track?: string, album?: string, date?: Date|string, nowPlaying?: boolean }[]} [input.listening]
 * @returns {{
 *   section: { kind: 'derived-seed', seed: number, basis: string[] },
 *   color: { kind: 'derived-seed', seed: number, basis: string[] },
 *   composition: { kind: 'derived-seed', seed: number, basis: string[] },
 * }}
 */
export function projectEditorialSignals({
  section = 'site',
  editorial = {},
  topics = [],
  listening = [],
} = {}) {
  const sectionKey = text(section).toLowerCase() || 'site';
  const sectionBasis = [`section:${sectionKey}`];
  const publicEditorial = editorial && typeof editorial === 'object' ? editorial : {};

  const selectedTrack = selectListeningRecord(Array.isArray(listening) ? listening : []);
  const trackBasis = selectedTrack
    ? [
        ['listening-artist', selectedTrack.artist],
        ['listening-track', selectedTrack.track],
        ['listening-album', selectedTrack.album],
      ].map(([label, value]) => `${label}:${text(value)}`).filter(value => !value.endsWith(':'))
    : [];

  const featuredUrl = text(publicEditorial.featured?.url);
  const writingBasis = (Array.isArray(publicEditorial.recentWriting) ? publicEditorial.recentWriting : [])
    .map(entry => text(entry?.url))
    .filter(Boolean)
    .sort()
    .map(url => `writing:${url}`);
  const topicBasis = (Array.isArray(topics) ? topics : [])
    .map(topic => text(topic?.path))
    .filter(Boolean)
    .sort()
    .map(path => `topic:${path}`);
  const compositionBasis = [
    ...(featuredUrl ? [`featured:${featuredUrl}`] : []),
    ...writingBasis,
    ...topicBasis,
  ];

  return {
    section: derivedSeed('section', sectionBasis),
    color: derivedSeed(
      'color',
      trackBasis.length ? trackBasis : (featuredUrl ? [`featured:${featuredUrl}`] : sectionBasis),
      COLOR_VARIANTS,
    ),
    composition: derivedSeed(
      'composition',
      compositionBasis.length ? compositionBasis : sectionBasis,
      COMPOSITION_VARIANTS,
    ),
  };
}
