const ORIGIN = "https://anystride.com";

/** Head-only alternate for pages that have a markdown mirror. `/` is served as `/index.md`. */
export function markdownAlternate(path: string): { canonical: string; types: { "text/markdown": string } } {
  const md = path === "/" ? "/index.md" : `${path}.md`;
  return { canonical: path, types: { "text/markdown": `${ORIGIN}${md}` } };
}

export function markdownMirrorUrl(path: string): string {
  return markdownAlternate(path).types["text/markdown"];
}
