/**
 * Client analytics filter for automated browsers.
 * Server renders must not read navigator. Real visitors keep the same
 * experiment assignment; this helper only decides whether analytics may load.
 */
const IMPOSSIBLE_UA = /MSIE |Trident\/|Camino\//i;

export function isImpossibleBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  if (navigator.webdriver === true) return true;
  const ua = typeof navigator.userAgent === "string" ? navigator.userAgent : "";
  return IMPOSSIBLE_UA.test(ua);
}

/** Analytics scripts may load only after the browser check can run. */
export function shouldLoadClientAnalytics(): boolean {
  if (typeof window === "undefined") return false;
  return !isImpossibleBrowser();
}
