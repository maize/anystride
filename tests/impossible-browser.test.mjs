import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./support/load-module.mjs";

const CHROME_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const SAFARI_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const FIREFOX_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0";
const MOBILE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IE11_UA = "Mozilla/5.0 (Windows NT 6.1; Trident/7.0; rv:11.0) like Gecko";
const IE10_UA = "Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 6.1; Trident/6.0)";
const CAMINO_UA = "Mozilla/5.0 (Macintosh; U; Intel Mac OS X; en-US; rv:1.9.2.28) Gecko/20120308 Camino/2.1.2 (like Firefox/3.6.28)";

function helper(globals = {}) {
  return load("src/lib/impossible-browser.ts", {}, globals);
}

test("isImpossibleBrowser matches webdriver, IE and Camino, and leaves real browsers alone", () => {
  assert.equal(helper({ navigator: { webdriver: true, userAgent: CHROME_UA } }).isImpossibleBrowser(), true);
  assert.equal(helper({ navigator: { userAgent: IE11_UA } }).isImpossibleBrowser(), true);
  assert.equal(helper({ navigator: { userAgent: IE10_UA } }).isImpossibleBrowser(), true);
  assert.equal(helper({ navigator: { userAgent: CAMINO_UA } }).isImpossibleBrowser(), true);
  for (const userAgent of [CHROME_UA, SAFARI_UA, FIREFOX_UA, MOBILE_UA]) {
    assert.equal(helper({ navigator: { userAgent } }).isImpossibleBrowser(), false);
  }
  assert.equal(helper({ navigator: { webdriver: false, userAgent: CHROME_UA } }).isImpossibleBrowser(), false);
  assert.equal(helper({}).isImpossibleBrowser(), false);
  assert.equal(helper({ navigator: undefined }).isImpossibleBrowser(), false);
});

test("shouldLoadClientAnalytics stays off on the server and for impossible browsers", () => {
  assert.equal(helper({}).shouldLoadClientAnalytics(), false);
  assert.equal(helper({ window: {}, navigator: { userAgent: CHROME_UA } }).shouldLoadClientAnalytics(), true);
  assert.equal(helper({ window: {}, navigator: { webdriver: true, userAgent: CHROME_UA } }).shouldLoadClientAnalytics(), false);
  assert.equal(helper({ window: {}, navigator: { userAgent: IE11_UA } }).shouldLoadClientAnalytics(), false);
  assert.equal(helper({ window: {}, navigator: { userAgent: CAMINO_UA } }).shouldLoadClientAnalytics(), false);
});

test("GA4 product events and page views do not fire for an impossible browser", () => {
  function client(navigator) {
    const ga = [];
    const posthog = [];
    const beacons = [];
    const api = load("src/lib/analytics.ts", {
      "@next/third-parties/google": { sendGAEvent: (...args) => ga.push(args) },
      "./posthog": { capturePostHogProductEvent: (...args) => posthog.push(args) },
    }, {
      process: { env: { NODE_ENV: "production", NEXT_PUBLIC_GA_ID: "G-TESTID" } },
      window: {
        location: { hostname: "anystride.com", origin: "https://anystride.com", pathname: "/coaching/match", protocol: "https:" },
        dataLayer: [],
        sessionStorage: { getItem: () => null, setItem() {} },
        localStorage: { getItem: () => null, setItem() {} },
      },
      document: { cookie: "" },
      URLSearchParams,
      navigator: { sendBeacon: (url) => { beacons.push(String(url)); return true; }, ...navigator },
    });
    return { api, ga, posthog, beacons };
  }

  const allowed = client({ userAgent: CHROME_UA });
  allowed.api.trackProductEvent("coach_match_open");
  allowed.api.trackPageView("/coaching/match");
  allowed.api.trackPageView("/guides/fueling-for-long-runs");
  assert.equal(allowed.ga.length, 2);
  assert.equal(allowed.posthog.length, 1);

  for (const navigator of [
    { webdriver: true, userAgent: CHROME_UA },
    { userAgent: IE11_UA },
    { userAgent: CAMINO_UA },
  ]) {
    const blocked = client(navigator);
    assert.equal(blocked.api.canTrackAnalytics(), false);
    blocked.api.trackProductEvent("coach_match_open");
    blocked.api.trackProductEventOnce("match-open", "coach_match_open");
    blocked.api.trackPageView("/coaching/match");
    blocked.api.trackScrollDepth("/coaching/match", 25);
    blocked.api.trackEngagedTime("/coaching/match");
    blocked.api.trackProductEvent("purchase", {
      transaction_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      currency: "usd",
      value: 200,
      item_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      item_category: "package",
    });
    assert.equal(blocked.ga.length, 0);
    assert.equal(blocked.posthog.length, 0);
    assert.equal(blocked.beacons.length, 0);
  }
});

test("PostHog does not initialise or capture for an impossible browser", () => {
  function client(navigator) {
    const sent = [];
    let initialised = 0;
    let config;
    const location = { hostname: "anystride.com", origin: "https://anystride.com", pathname: "/coaching/match" };
    const sdk = {
      init(_token, options) {
        initialised += 1;
        config = options;
      },
      capture(event, properties) {
        const filtered = config.before_send({
          uuid: "event-id",
          event,
          properties: { token: "project-token", distinct_id: "anonymous-id", ...properties },
        });
        if (filtered) sent.push(filtered);
      },
    };
    const api = load("src/lib/posthog.ts", { "posthog-js": { default: sdk } }, {
      process: { env: { NODE_ENV: "production", NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: "project-token", NEXT_PUBLIC_POSTHOG_HOST: "https://us.i.posthog.com" } },
      window: { location },
      navigator,
    });
    return { api, sent, initialised: () => initialised };
  }

  const allowed = client({ userAgent: CHROME_UA });
  allowed.api.capturePostHogPageview("/coaching/match");
  allowed.api.capturePostHogProductEvent("coach_match_open", {});
  assert.equal(allowed.initialised(), 1);
  assert.deepEqual(allowed.sent.map((event) => event.event), ["$pageview", "coach_match_open"]);

  for (const navigator of [
    { webdriver: true, userAgent: CHROME_UA },
    { userAgent: IE11_UA },
    { userAgent: CAMINO_UA },
  ]) {
    const blocked = client(navigator);
    blocked.api.capturePostHogPageview("/coaching/match");
    blocked.api.capturePostHogProductEvent("coach_match_open", {});
    assert.equal(blocked.initialised(), 0);
    assert.equal(blocked.sent.length, 0);
  }
});

test("SiteAnalytics does not load GA4 or Vercel scripts for an impossible browser", () => {
  const source = readFileSync(new URL("../src/components/SiteAnalytics.tsx", import.meta.url), "utf8");
  assert.match(source, /shouldLoadClientAnalytics/);
  assert.match(source, /isImpossibleBrowser/);
  assert.match(source, /beforeSend=\{dropImpossibleBrowserEvent\}/);
  assert.match(source, /if \(!allowAnalytics\) return null/);

  function marker(name) {
    function Marker() {
      return createElement("span", { "data-analytics": name });
    }
    Marker.analyticsName = name;
    return Marker;
  }

  function renderSite(navigator, { runClientCheck = false } = {}) {
    let allowAnalytics = false;
    const layoutEffects = [];
    const { SiteAnalytics } = load("src/components/SiteAnalytics.tsx", {
      react: {
        useState: () => [allowAnalytics, (value) => { allowAnalytics = value; }],
        useEffect() {},
        useLayoutEffect: (fn) => { layoutEffects.push(fn); },
      },
      "react/jsx-runtime": {
        jsx: (type, props) => ({ type, props }),
        jsxs: (type, props) => ({ type, props }),
        Fragment: "Fragment",
      },
      "next/navigation": { usePathname: () => "/coaching/match" },
      "@vercel/analytics/next": { Analytics: marker("vercel-analytics") },
      "@vercel/speed-insights/next": { SpeedInsights: marker("speed-insights") },
      "@next/third-parties/google": { GoogleAnalytics: marker("ga4") },
      "./ProductAnalytics": { ProductAnalytics: marker("product") },
      "./EngagementAnalytics": { EngagementAnalytics: marker("engagement") },
      "@/lib/posthog": { capturePostHogPageview() {} },
    }, {
      window: { location: { pathname: "/coaching/match" } },
      navigator,
    });
    const first = SiteAnalytics({ gaId: "G-QHBHKRHCZJ" });
    if (!runClientCheck) return first;
    for (const effect of layoutEffects) effect();
    return SiteAnalytics({ gaId: "G-QHBHKRHCZJ" });
  }

  function analyticsNames(node) {
    if (!node) return [];
    if (Array.isArray(node)) return node.flatMap(analyticsNames);
    if (typeof node !== "object") return [];
    const name = typeof node.type === "function" ? node.type.analyticsName : null;
    const children = node.props?.children;
    const nested = Array.isArray(children) ? children.flatMap(analyticsNames) : analyticsNames(children);
    return name ? [name, ...nested] : nested;
  }

  assert.equal(renderSite({ userAgent: CHROME_UA }), null);
  assert.deepEqual(JSON.parse(JSON.stringify(analyticsNames(renderSite({ userAgent: CHROME_UA }, { runClientCheck: true })))), [
    "ga4",
    "product",
    "engagement",
    "vercel-analytics",
    "speed-insights",
  ]);
  assert.equal(renderSite({ webdriver: true, userAgent: CHROME_UA }, { runClientCheck: true }), null);
  assert.equal(renderSite({ userAgent: IE11_UA }, { runClientCheck: true }), null);
  assert.equal(renderSite({ userAgent: CAMINO_UA }, { runClientCheck: true }), null);

  const ssr = load("src/components/SiteAnalytics.tsx", {
    "next/navigation": { usePathname: () => "/coaching/match" },
    "@vercel/analytics/next": { Analytics: marker("vercel-analytics") },
    "@vercel/speed-insights/next": { SpeedInsights: marker("speed-insights") },
    "@next/third-parties/google": { GoogleAnalytics: marker("ga4") },
    "./ProductAnalytics": { ProductAnalytics: marker("product") },
    "./EngagementAnalytics": { EngagementAnalytics: marker("engagement") },
    "@/lib/posthog": { capturePostHogPageview() {} },
  });
  assert.equal(renderToStaticMarkup(createElement(ssr.SiteAnalytics, { gaId: "G-QHBHKRHCZJ" })), "");
});
