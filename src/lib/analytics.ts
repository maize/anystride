"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { GA_MEASUREMENT_ID, isGaMeasurementId } from "./ga-id";
import {
  ENGAGED_TIME_MSEC,
  PRODUCT_EVENTS,
  isEngagementPath,
  productEventParameters,
  publicPagePath,
  type AnalyticsValue,
  type ProductEvent,
} from "./product-events";
import { isPlanFunnelEvent, withStoredPlanExperiment } from "./plan-experiment";
import { capturePostHogProductEvent } from "./posthog";
import { isImpossibleBrowser } from "./impossible-browser";

const COLLECT_URL = "https://www.google-analytics.com/g/collect";
const seen = new Set<string>();
let lastPagePath = "";
let initialPageViewConsumed = false;

export function canTrackAnalytics() {
  if (typeof window === "undefined" || process.env.NODE_ENV !== "production") return false;
  if (!["anystride.com", "www.anystride.com"].includes(window.location.hostname)) return false;
  if (isImpossibleBrowser()) return false;
  if (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return false;
  return true;
}

function accountPath() {
  const path = window.location.pathname ?? "";
  return path === "/account" || path.startsWith("/account/");
}

function tagQueueReady() {
  return Array.isArray((window as Window & { dataLayer?: unknown }).dataLayer);
}

function clientId() {
  const existing = document.cookie.match(/(?:^|; )_ga=GA\d+\.\d+\.(\d+\.\d+)(?:;|$)/);
  if (existing) return existing[1];
  const key = "anystride_cid";
  let created = "";
  try {
    const stored = window.sessionStorage.getItem(key);
    if (stored && /^\d{1,20}\.\d{1,12}$/.test(stored)) created = stored;
  } catch { /* Storage is optional. */ }
  if (!created) {
    created = `${Math.floor(Math.random() * 1e10)}.${Math.floor(Date.now() / 1000)}`;
    try { window.sessionStorage.setItem(key, created); } catch { /* The hit still carries this id. */ }
  }
  // The tag adopts an existing _ga cookie, so a beacon sent before the script loads stays the same client.
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `_ga=GA1.1.${created}; Path=/; Max-Age=63072000; SameSite=Lax${secure}`;
  } catch { /* A blocked cookie still identifies this hit. */ }
  return created;
}

function readGaSession() {
  const measurementId = isGaMeasurementId(GA_MEASUREMENT_ID) ? GA_MEASUREMENT_ID : "";
  if (!measurementId) return null;
  const prefix = `_ga_${measurementId.slice(2)}=`;
  const raw = document.cookie.split("; ").find((part) => part.startsWith(prefix))?.slice(prefix.length);
  if (!raw) return null;
  let decoded = raw;
  try { decoded = decodeURIComponent(raw); } catch { return null; }
  const current = decoded.match(/^GS1\.1\.(\d+)\.(\d+)/) ?? decoded.match(/^GS2\.1\.s(\d+)\$o(\d+)/);
  if (!current) return null;
  return { sid: current[1], sct: current[2] };
}

let fallbackSession: { sid: string; sct: string } | null = null;

function sessionParams() {
  const fromCookie = readGaSession();
  if (fromCookie) return fromCookie;
  const key = "anystride:ga-session";
  try {
    const stored = window.sessionStorage.getItem(key);
    if (stored && /^\d{10,12}\.\d{1,6}$/.test(stored)) {
      const [sid, sct] = stored.split(".");
      return { sid, sct };
    }
  } catch { /* Storage is optional. */ }
  if (!fallbackSession) fallbackSession = { sid: String(Math.floor(Date.now() / 1000)), sct: "1" };
  try { window.sessionStorage.setItem(key, `${fallbackSession.sid}.${fallbackSession.sct}`); } catch { /* This document still reuses the id. */ }
  return fallbackSession;
}

function collectDocumentLocation() {
  const { origin, pathname, hostname } = window.location;
  if ((hostname !== "anystride.com" && hostname !== "www.anystride.com") || (origin !== "https://anystride.com" && origin !== "https://www.anystride.com")) return null;
  if (typeof pathname !== "string" || !pathname.startsWith("/") || pathname.length > 180 || pathname.includes("@") || pathname.includes("\\") || pathname.includes("%")) return `${origin}/`;
  return `${origin}${pathname}`;
}

/** One collect hit. GA4 reads the property, client and event from the query string; a body-only POST is discarded. */
function sendCollect(event: string, params: Record<string, AnalyticsValue>) {
  const measurementId = isGaMeasurementId(GA_MEASUREMENT_ID) ? GA_MEASUREMENT_ID : null;
  if (!measurementId || typeof document === "undefined") return;
  const hit = new URLSearchParams();
  hit.set("v", "2");
  hit.set("tid", measurementId);
  hit.set("cid", clientId());
  hit.set("en", event);
  hit.set("_s", "1");
  const session = sessionParams();
  hit.set("sid", session.sid);
  hit.set("sct", session.sct);
  hit.set("seg", "1");
  const location = collectDocumentLocation();
  if (location) hit.set("dl", location);
  for (const [key, value] of Object.entries(params)) {
    if (key === "items" && Array.isArray(value)) {
      value.forEach((item, index) => {
        if (!item || typeof item.item_id !== "string" || typeof item.item_category !== "string" || typeof item.price !== "number") return;
        hit.set(`pr${index + 1}`, `id${item.item_id}~ca${item.item_category}~pr${item.price}~qt${item.quantity}`);
      });
    } else if (key === "currency" && typeof value === "string") {
      hit.set("cu", value);
      hit.set("ep.currency", value);
    } else if (typeof value === "number") hit.set(`epn.${key}`, String(value));
    else if (typeof value === "string") hit.set(`ep.${key}`, value);
  }
  const url = `${COLLECT_URL}?${hit.toString()}`;
  try {
    if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon(url)) return;
  } catch { /* Fall through to fetch. */ }
  try {
    void fetch(url, { method: "POST", keepalive: true, mode: "no-cors" }).catch(() => {});
  } catch { /* Analytics is best-effort. */ }
}

function deliver(event: string, params: Record<string, AnalyticsValue>) {
  // The tag queue does not exist until GoogleAnalytics has run, and sendGAEvent
  // drops the hit when that queue is missing. Stripe redirects and pagehide also
  // unload the document before a queued hit is flushed. Purchase stays on the
  // beacon because the order page shows email addresses and does not load the tag.
  // Plan activation on /account/free-plans is the same: the workspace does not
  // load the tag, and a public page can submit before the queue exists.
  const beacon = event === "begin_checkout" || event === "checkout_abandon" || event === "purchase" || (!tagQueueReady() && (event === "view_item" || accountPath() || isPlanFunnelEvent(event)));
  if (beacon) {
    sendCollect(event, params);
    return;
  }
  sendGAEvent("event", event, accountPath() ? { ...params, transport_type: "beacon" } : params);
}

export function claimAnalyticsOnce(key: string, persistence: "session" | "local" = "session") {
  if (!canTrackAnalytics()) return false;
  const id = `anystride:event:${key}`;
  if (seen.has(id)) return false;
  try {
    const box = persistence === "local" ? window.localStorage : window.sessionStorage;
    if (box.getItem(id)) {
      seen.add(id);
      return false;
    }
    box.setItem(id, "1");
  } catch { /* A blocked store still counts once in this document. */ }
  seen.add(id);
  return true;
}

export function trackProductEvent(event: ProductEvent, parameters: Record<string, unknown> = {}) {
  if (!canTrackAnalytics() || !PRODUCT_EVENTS.includes(event)) return;
  const attributed = withStoredPlanExperiment(event, parameters);
  // A blocked/unavailable analytics provider must never interrupt training.
  try { deliver(event, productEventParameters(attributed)); } catch { /* Analytics is best-effort. */ }
  capturePostHogProductEvent(event, attributed);
}

export function trackProductEventOnce(key: string, event: ProductEvent, parameters: Record<string, unknown> = {}, persistence: "session" | "local" = "session") {
  if (!claimAnalyticsOnce(key, persistence)) return;
  trackProductEvent(event, parameters);
}

export function trackPageView(pathname: string) {
  if (!canTrackAnalytics()) return;
  const path = publicPagePath(pathname);
  const origin = window.location.origin;
  if (!path || (origin !== "https://anystride.com" && origin !== "https://www.anystride.com")) return;
  // The Google tag already sends the document's first page view. Later App Router
  // pathnames send one more, without the query string, and never repeat a path.
  if (!initialPageViewConsumed) {
    initialPageViewConsumed = true;
    lastPagePath = path;
    return;
  }
  if (path === lastPagePath) return;
  lastPagePath = path;
  try { deliver("page_view", { page_path: path, page_location: `${origin}${path}` }); } catch { /* Analytics is best-effort. */ }
}

export function trackScrollDepth(pathname: string, percent: number) {
  if (!canTrackAnalytics() || !isEngagementPath(pathname)) return;
  if (percent !== 25 && percent !== 50 && percent !== 75 && percent !== 90) return;
  const path = publicPagePath(pathname);
  if (!path) return;
  try { deliver("scroll_depth", { page_path: path, percent_scrolled: percent }); } catch { /* Analytics is best-effort. */ }
}

export function trackEngagedTime(pathname: string) {
  if (!canTrackAnalytics() || !isEngagementPath(pathname)) return;
  const path = publicPagePath(pathname);
  if (!path) return;
  try { deliver("engaged_time", { page_path: path, engagement_time_msec: ENGAGED_TIME_MSEC }); } catch { /* Analytics is best-effort. */ }
}
