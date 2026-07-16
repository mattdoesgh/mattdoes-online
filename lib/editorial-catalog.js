const COMPOSITION_VARIANTS = ['split', 'stamp', 'field'];
const POSTER_INTERVAL = 5;

function hashText(value) {
  let hash = 2166136261;
  for (const character of String(value || '')) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function isLongForm(entry) {
  return entry?.kind === 'journal' || entry?.kind === 'making';
}

function stableDateIdentity(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : value.toISOString();
  }
  return String(value || '');
}

/**
 * Add finite catalog composition metadata to existing public Content records.
 * The first long-form entry and every fifth entry after it become posters.
 * Thoughts remain untouched so their Notebook grammar is never flattened into
 * the Writing catalog. Pure and deterministic: no clock, I/O, or frontmatter.
 */
export function projectEditorialCatalog(entries = []) {
  let longFormIndex = 0;
  return entries.map(entry => {
    if (!isLongForm(entry)) return { ...entry };

    longFormIndex += 1;
    const identity = [entry.kind, entry.url, entry.title, stableDateIdentity(entry.date)].filter(Boolean).join('|');
    return {
      ...entry,
      catalogIndex: longFormIndex,
      catalogEmphasis: (longFormIndex - 1) % POSTER_INTERVAL === 0 ? 'poster' : 'index',
      catalogVariant: COMPOSITION_VARIANTS[hashText(identity) % COMPOSITION_VARIANTS.length],
    };
  });
}

export { COMPOSITION_VARIANTS, POSTER_INTERVAL };
