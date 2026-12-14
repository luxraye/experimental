const NBSP = new RegExp("[\\u00a0\\u2007\\u202f]", "g");
const ZERO_WIDTH = new RegExp("[\\u200b-\\u200d\\ufeff]", "g");
const SUPERSCRIPTS = /[¹²³⁰-⁹]+$/;

export function squish(value: string): string {
  return value.replace(NBSP, " ").replace(ZERO_WIDTH, "").replace(/\s+/g, " ").trim();
}

/** Lower-case lookup key: no accents-insensitive tricks, just case, spaces and dashes. */
export function lookupKey(value: string): string {
  return squish(value).toLowerCase().replace(/[._]+/g, " ").replace(/\s+/g, " ").trim();
}

/** Strip footnote markers such as "Kweneng¹", "Kweneng*", "2023 (p)", "Central [a]". */
export function stripFootnotes(value: string): string {
  return squish(value)
    .replace(SUPERSCRIPTS, "")
    .replace(/\s*\[[a-z0-9*]{1,3}\]\s*$/i, "")
    .replace(/\s*\((?:p|r|e|prov|provisional|revised|estimate)\)\s*$/i, "")
    .replace(/[*†‡]+$/, "")
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = prev[0]!;
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j]!;
      prev[j] = Math.min(
        prev[j]! + 1,
        prev[j - 1]! + 1,
        diagonal + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      diagonal = temp;
    }
  }
  return prev[b.length]!;
}

/** Closest canonical value within `maxDistance` edits, only when the best match is unique. */
export function closestMatch(
  value: string,
  candidates: readonly string[],
  maxDistance = 2,
): string | null {
  const key = lookupKey(value);
  if (key.length < 5) return null;
  let best: string | null = null;
  let bestDistance = Infinity;
  let tie = false;
  for (const candidate of candidates) {
    const distance = levenshtein(key, lookupKey(candidate));
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
      tie = false;
    } else if (distance === bestDistance) tie = true;
  }
  return best !== null && bestDistance <= maxDistance && !tie ? best : null;
}

export function titleCase(value: string): string {
  const s = squish(value).toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
