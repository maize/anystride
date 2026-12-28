import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { load } from "./support/load-module.mjs";

function memoryStorage(initial = {}) {
  const values = { local: null, cookie: null, ...initial };
  return {
    getLocal: () => values.local,
    setLocal: (value) => {
      values.local = value;
    },
    getCookie: () => values.cookie,
    setCookie: (value) => {
      values.cookie = value;
    },
    values,
  };
}

function executeBoot(script, { local = null, cookie = "", randomUnit = 0.1, pathname = "/" } = {}) {
  const store = { value: local };
  let jar = cookie;
  const html = { dataset: {} };
  runInNewContext(script, {
    localStorage: {
      getItem: () => store.value,
      setItem: (_key, value) => { store.value = value; },
    },
    document: {
      get cookie() { return jar; },
      set cookie(value) { jar = value; },
      documentElement: html,
    },
    location: { protocol: "https:", pathname },
    crypto: { getRandomValues: (buffer) => { buffer[0] = Math.floor(randomUnit * 4294967296); } },
    decodeURIComponent,
    Uint32Array,
  });
  return { stored: store.value, cookie: jar, variant: html.dataset.homepageCta };
}

test("homepage CTA assignment is a stable 50/50 draw and does not enroll other pages", () => {
  const {
    assignHomepageCtaVariant,
    homepageCtaEnabled,
    homepageCtaParameters,
    readHomepageCtaCookie,
    resolveHomepageCtaVariant,
    HOMEPAGE_CTA_EXPERIMENT_ID,
  } = load("src/lib/homepage-cta.ts");
  assert.equal(HOMEPAGE_CTA_EXPERIMENT_ID, "homepage_cta");
  assert.equal(assignHomepageCtaVariant(0), "control");
  assert.equal(assignHomepageCtaVariant(0.49), "control");
  assert.equal(assignHomepageCtaVariant(0.5), "treatment");
  assert.equal(assignHomepageCtaVariant(0.999), "treatment");
  assert.equal(assignHomepageCtaVariant(Number.NaN), "control");
  assert.equal(assignHomepageCtaVariant(1), "control");
  assert.equal(homepageCtaEnabled("/"), true);
  for (const path of ["/plans", "/plans/pfitzinger-18-55", "/guides/cadence", "/racers/eliud-kipchoge", "/coaches", "/account", ""]) {
    assert.equal(homepageCtaEnabled(path), false);
  }
  assert.equal(readHomepageCtaCookie("control"), null);
  assert.equal(readHomepageCtaCookie("treatment"), null);
  assert.equal(readHomepageCtaCookie("plan_start_cta.treatment"), null);
  assert.equal(readHomepageCtaCookie("homepage_cta.treatment"), "treatment");
  assert.equal(readHomepageCtaCookie("homepage_cta.control~plan_start_cta.treatment"), "control");
  assert.equal(readHomepageCtaCookie("runner@example.com"), null);
  assert.deepEqual(JSON.parse(JSON.stringify(homepageCtaParameters("treatment"))), { experiment: "homepage_cta", variant: "treatment" });
  assert.deepEqual(JSON.parse(JSON.stringify(homepageCtaParameters(null))), {});

  const first = memoryStorage();
  assert.equal(resolveHomepageCtaVariant(first, 0.2), "control");
  assert.deepEqual(first.values, { local: "control", cookie: "homepage_cta.control" });
  assert.equal(resolveHomepageCtaVariant(first, 0.9), "control");

  const preferLocal = memoryStorage({ local: "treatment", cookie: "homepage_cta.control~plan_start_cta.control" });
  assert.equal(resolveHomepageCtaVariant(preferLocal, 0.1), "treatment");
  assert.equal(preferLocal.values.local, "treatment");
  assert.equal(preferLocal.values.cookie, "homepage_cta.treatment~plan_start_cta.control");

  const keepsPlan = memoryStorage({ cookie: "plan_start_cta.treatment" });
  assert.equal(resolveHomepageCtaVariant(keepsPlan, 0.1), "control");
  assert.equal(keepsPlan.values.cookie, "homepage_cta.control~plan_start_cta.treatment");

  const legacyBare = memoryStorage({ cookie: "treatment" });
  assert.equal(resolveHomepageCtaVariant(legacyBare, 0.8), "treatment");
  assert.equal(legacyBare.values.local, "treatment");
  assert.equal(legacyBare.values.cookie, "homepage_cta.treatment~plan_start_cta.treatment");
  assert.equal(JSON.stringify(legacyBare.values).includes("@"), false);
});

test("the homepage boot script assigns only on / and preserves the plan experiment", () => {
  const { HOMEPAGE_CTA_BOOT_SCRIPT } = load("src/lib/homepage-cta.ts");
  assert.equal(HOMEPAGE_CTA_BOOT_SCRIPT.includes("Find your free plan"), false);
  assert.equal(HOMEPAGE_CTA_BOOT_SCRIPT.includes("Your next step"), false);
  assert.equal(HOMEPAGE_CTA_BOOT_SCRIPT.includes("@"), false);
  assert.equal(HOMEPAGE_CTA_BOOT_SCRIPT.includes("anystride:experiment:homepage_cta"), true);
  assert.equal(HOMEPAGE_CTA_BOOT_SCRIPT.includes('location.pathname!=="/"'), true);

  assert.deepEqual(executeBoot(HOMEPAGE_CTA_BOOT_SCRIPT, { randomUnit: 0.1 }), {
    stored: "control",
    cookie: "anystride_xv=homepage_cta.control; Path=/; Max-Age=15552000; SameSite=Lax; Secure",
    variant: "control",
  });
  assert.deepEqual(executeBoot(HOMEPAGE_CTA_BOOT_SCRIPT, { randomUnit: 0.8 }), {
    stored: "treatment",
    cookie: "anystride_xv=homepage_cta.treatment; Path=/; Max-Age=15552000; SameSite=Lax; Secure",
    variant: "treatment",
  });
  const kept = executeBoot(HOMEPAGE_CTA_BOOT_SCRIPT, {
    cookie: "anystride_xv=plan_start_cta.treatment",
    randomUnit: 0.2,
  });
  assert.equal(kept.variant, "control");
  assert.equal(kept.stored, "control");
  assert.equal(kept.cookie, "anystride_xv=homepage_cta.control~plan_start_cta.treatment; Path=/; Max-Age=15552000; SameSite=Lax; Secure");

  const legacy = executeBoot(HOMEPAGE_CTA_BOOT_SCRIPT, { cookie: "anystride_xv=control", randomUnit: 0.8 });
  assert.equal(legacy.variant, "treatment");
  assert.equal(legacy.cookie.includes("homepage_cta.treatment"), true);
  assert.equal(legacy.cookie.includes("plan_start_cta.control"), true);

  const otherPage = executeBoot(HOMEPAGE_CTA_BOOT_SCRIPT, {
    cookie: "anystride_xv=plan_start_cta.treatment",
    randomUnit: 0.9,
    pathname: "/plans/pfitzinger-18-55",
  });
  assert.equal(otherPage.stored, null);
  assert.equal(otherPage.variant, undefined);
  assert.equal(otherPage.cookie, "anystride_xv=plan_start_cta.treatment");

  const localWins = executeBoot(HOMEPAGE_CTA_BOOT_SCRIPT, {
    local: "treatment",
    cookie: "anystride_xv=homepage_cta.control~plan_start_cta.control",
    randomUnit: 0.1,
  });
  assert.equal(localWins.variant, "treatment");
  assert.equal(localWins.cookie.includes("homepage_cta.treatment~plan_start_cta.control"), true);
  const replaced = JSON.stringify(executeBoot(HOMEPAGE_CTA_BOOT_SCRIPT, {
    local: "runner@example.com",
    cookie: "anystride_xv=2026-04-12",
    randomUnit: 0.2,
  }));
  assert.equal(replaced.includes("example.com"), false);
  assert.equal(replaced.includes("2026"), false);
});

test("homepage CTA events keep the variant and drop visitor fields", () => {
  const { productEventParameters, PRODUCT_EVENTS } = load("src/lib/product-events.ts");
  assert.ok(PRODUCT_EVENTS.includes("homepage_cta_exposure"));
  assert.ok(PRODUCT_EVENTS.includes("homepage_cta_click"));
  const safe = productEventParameters({
    experiment: "homepage_cta",
    variant: "treatment",
    email: "runner@example.com",
    name: "Pat Runner",
    page_path: "/",
    label: "Find your free plan",
    href: "/account/sign-up?email=runner@example.com",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(safe)), {
    experiment: "homepage_cta",
    variant: "treatment",
  });
  assert.equal(JSON.stringify(safe).includes("example.com"), false);
  assert.equal(JSON.stringify(safe).includes("Pat"), false);
  assert.equal(JSON.stringify(safe).includes("Find your"), false);
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    experiment: "homepage_cta",
    variant: "control",
  }))), { experiment: "homepage_cta", variant: "control" });
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    variant: "treatment",
    experiment: "homepage-cta",
  }))), {});
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    experiment: "plan_start_cta",
    variant: "control",
    plan_slug: "pfitzinger-18-55",
  }))), {
    experiment: "plan_start_cta",
    variant: "control",
    plan_slug: "pfitzinger-18-55",
  });

  const ga = [];
  const { trackProductEvent } = load("src/lib/analytics.ts", {
    "@next/third-parties/google": { sendGAEvent: (...args) => ga.push(args) },
    "./posthog": { capturePostHogProductEvent: () => {} },
  }, {
    process: { env: { NODE_ENV: "production" } },
    window: { location: { hostname: "anystride.com", origin: "https://anystride.com", pathname: "/" } },
    navigator: {},
  });
  trackProductEvent("homepage_cta_click", {
    experiment: "homepage_cta",
    variant: "control",
    email: "runner@example.com",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(ga[0])), ["event", "homepage_cta_click", {
    experiment: "homepage_cta",
    variant: "control",
  }]);
  const blocked = [];
  load("src/lib/analytics.ts", {
    "@next/third-parties/google": { sendGAEvent: (...args) => blocked.push(args) },
    "./posthog": { capturePostHogProductEvent: () => blocked.push("posthog") },
  }, {
    process: { env: { NODE_ENV: "production" } },
    window: { location: { hostname: "anystride.com", origin: "https://anystride.com", pathname: "/" } },
    navigator: { doNotTrack: "1", globalPrivacyControl: true },
  }).trackProductEvent("homepage_cta_exposure", { experiment: "homepage_cta", variant: "treatment" });
  load("src/lib/analytics.ts", {
    "@next/third-parties/google": { sendGAEvent: (...args) => blocked.push(args) },
    "./posthog": { capturePostHogProductEvent: () => blocked.push("posthog") },
  }, {
    process: { env: { NODE_ENV: "development" } },
    window: { location: { hostname: "anystride.com", origin: "https://anystride.com", pathname: "/" } },
    navigator: {},
  }).trackProductEvent("homepage_cta_exposure", { experiment: "homepage_cta", variant: "treatment" });
  assert.equal(blocked.length, 0);
});

test("the ended plan experiment does not assign, and homepage still keeps a plan token", () => {
  const plan = load("src/lib/plan-experiment.ts");
  assert.equal(plan.parsePlanExperimentVariant("plan_start_cta.treatment"), "treatment");
  assert.equal(plan.parsePlanExperimentVariant("control"), "control");
  assert.equal(plan.parsePlanExperimentVariant("homepage_cta.treatment"), null);
  assert.equal(plan.parsePlanExperimentVariant("homepage_cta.control~plan_start_cta.treatment"), "treatment");
  assert.equal(plan.resolvePlanExperimentVariant, undefined);
  assert.equal(plan.PLAN_START_BOOT_SCRIPT, undefined);
  assert.equal(plan.assignPlanExperimentVariant, undefined);

  const { resolveHomepageCtaVariant } = load("src/lib/homepage-cta.ts");
  const shared = memoryStorage({ local: "treatment", cookie: "homepage_cta.treatment~plan_start_cta.control" });
  assert.equal(resolveHomepageCtaVariant(shared, 0.1), "treatment");
  assert.equal(shared.values.local, "treatment");
  assert.equal(shared.values.cookie, "homepage_cta.treatment~plan_start_cta.control");
});
