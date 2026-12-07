export type RacerNameLink = {
  name: string;
  slug: string;
};

export type RacerNameSegment = string | RacerNameLink;

/** A character that continues a personal name, so a shorter name cannot match inside it. */
function connectsName(text: string, index: number): boolean {
  const char = text[index];
  if (!char) return false;
  if (/[\p{L}\p{M}\p{N}]/u.test(char)) return true;
  if (char === "-") return true;
  if (char === "'" || char === "’") {
    const next = text[index + 1];
    return next !== undefined && next !== "s" && next !== "S";
  }
  return false;
}

function isWholeName(text: string, start: number, end: number): boolean {
  const before = start > 0 && connectsName(text, start - 1);
  const after = end < text.length && connectsName(text, end);
  return !before && !after;
}

/**
 * Split `text` so the first exact, case-sensitive mention of each racer's full
 * name can be linked. Longer names are matched first, so a shorter name cannot
 * take part of a longer one. The joined segment text is identical to `text`.
 */
export function linkRacerNames(
  text: string,
  racers: readonly RacerNameLink[],
): RacerNameSegment[] {
  const byLength = racers
    .filter((racer) => racer.slug.length > 0 && racer.name.length > 0 && racer.name === racer.name.trim())
    .sort((a, b) => b.name.length - a.name.length);

  const usedSlugs = new Set<string>();
  const usedNames = new Set<string>();
  const matches: { start: number; end: number; slug: string }[] = [];

  for (const racer of byLength) {
    if (usedSlugs.has(racer.slug) || usedNames.has(racer.name)) continue;
    let from = 0;
    while (from < text.length) {
      const start = text.indexOf(racer.name, from);
      if (start === -1) break;
      const end = start + racer.name.length;
      const overlaps = matches.some((match) => start < match.end && end > match.start);
      if (!overlaps && isWholeName(text, start, end)) {
        matches.push({ start, end, slug: racer.slug });
        usedSlugs.add(racer.slug);
        usedNames.add(racer.name);
        break;
      }
      from = start + 1;
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const segments: RacerNameSegment[] = [];
  let cursor = 0;
  for (const match of matches) {
    if (match.start > cursor) segments.push(text.slice(cursor, match.start));
    segments.push({ name: text.slice(match.start, match.end), slug: match.slug });
    cursor = match.end;
  }
  if (cursor < text.length) segments.push(text.slice(cursor));
  return segments;
}
