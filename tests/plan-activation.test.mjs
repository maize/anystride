import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./support/load-module.mjs";

test("plan activation parameters keep the variant and drop dates, contact and training fields", () => {
  const { productEventParameters, PRODUCT_EVENTS } = load("src/lib/product-events.ts");
  for (const event of ["plan_activation_view", "plan_activation_start", "plan_activation_abandon", "plan_activated", "plan_calendar_download"]) {
    assert.ok(PRODUCT_EVENTS.includes(event));
  }
  assert.equal(PRODUCT_EVENTS.includes("plan_experiment_exposure"), false);
  const safe = productEventParameters({
    plan_slug: "pfitzinger-18-55",
    experiment: "plan_start_cta",
    variant: "treatment",
    step_name: "start_date",
    step_number: 1,
    last_field: "start_date",
    startDate: "2026-04-12",
    start_date: "2026-04-12",
    email: "runner@example.com",
    name: "Pat Runner",
    mileage: 55,
    weekly_mileage: "55 mpw",
    strava_activity: "morning-run",
    unit: "mi",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(safe)), {
    plan_slug: "pfitzinger-18-55",
    experiment: "plan_start_cta",
    variant: "treatment",
    step_name: "start_date",
    step_number: 1,
    last_field: "start_date",
  });
  const encoded = JSON.stringify(safe);
  assert.equal(encoded.includes("2026-04-12"), false);
  assert.equal(encoded.includes("example.com"), false);
  assert.equal(encoded.includes("Pat"), false);
  assert.equal(encoded.includes("strava"), false);
  assert.equal(encoded.includes("mpw"), false);
  assert.equal(encoded.includes("\"mi\""), false);
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    variant: "treatment",
    experiment: "runner@example.com",
    last_field: "2026-04-12",
    step_name: "start_date",
    step_number: 2,
    plan_slug: "Pfitz 18/55",
  }))), {});
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    plan_slug: "bridge-to-10k",
    variant: "control",
  }))), { plan_slug: "bridge-to-10k" });
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    plan_slug: "bridge-to-10k",
    experiment: "",
    variant: "",
  }))), { plan_slug: "bridge-to-10k" });
});

test("GA and PostHog activation hits keep the variant and drop the start date", () => {
  const ga = [];
  const { trackProductEvent } = load("src/lib/analytics.ts", {
    "@next/third-parties/google": { sendGAEvent: (...args) => ga.push(args) },
    "./posthog": { capturePostHogProductEvent: () => {} },
  }, {
    process: { env: { NODE_ENV: "production" } },
    window: { location: { hostname: "anystride.com", origin: "https://anystride.com", pathname: "/plans/pfitzinger-18-55" }, dataLayer: [] },
    navigator: {},
  });
  const payload = {
    plan_slug: "pfitzinger-18-55",
    experiment: "plan_start_cta",
    variant: "control",
    startDate: "2026-04-12",
    email: "runner@example.com",
    name: "Pat Runner",
    mileage: 55,
  };
  trackProductEvent("plan_activated", payload);
  assert.equal(ga.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(ga[0])), ["event", "plan_activated", {
    plan_slug: "pfitzinger-18-55",
    experiment: "plan_start_cta",
    variant: "control",
  }]);
  assert.equal(JSON.stringify(ga).includes("2026-04-12"), false);
  assert.equal(JSON.stringify(ga).includes("example.com"), false);
  const blocked = [];
  load("src/lib/analytics.ts", {
    "@next/third-parties/google": { sendGAEvent: (...args) => blocked.push(args) },
    "./posthog": { capturePostHogProductEvent: () => blocked.push("posthog") },
  }, {
    process: { env: { NODE_ENV: "production" } },
    window: { location: { hostname: "anystride.com", origin: "https://anystride.com", pathname: "/plans/pfitzinger-18-55" } },
    navigator: { doNotTrack: "1" },
  }).trackProductEvent("plan_activation_start", payload);
  assert.equal(blocked.length, 0);

  const sent = [];
  let config;
  const sdk = {
    init(_token, options) { config = options; },
    capture(event, properties) {
      const filtered = config.before_send({
        uuid: "event-id",
        event,
        properties: {
          token: "project-token",
          distinct_id: "anonymous-id",
          $current_url: "https://anystride.com/plans/pfitzinger-18-55?email=runner@example.com",
          startDate: "2026-04-12",
          email: "runner@example.com",
          ...properties,
        },
      });
      if (filtered) sent.push(filtered);
    },
  };
  const { capturePostHogProductEvent } = load("src/lib/posthog.ts", {
    "posthog-js": { default: sdk },
  }, {
    process: { env: { NODE_ENV: "production", NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: "project-token", NEXT_PUBLIC_POSTHOG_HOST: "https://us.i.posthog.com" } },
    window: { location: { hostname: "anystride.com", origin: "https://anystride.com", pathname: "/plans/pfitzinger-18-55" } },
    navigator: {},
  });
  capturePostHogProductEvent("plan_activation_abandon", {
    ...payload,
    variant: "treatment",
    step_name: "start_date",
    step_number: 1,
    last_field: "start_date",
    strava_activity: "12345",
  });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].event, "plan_activation_abandon");
  assert.deepEqual(JSON.parse(JSON.stringify(sent[0].properties)), {
    token: "project-token",
    distinct_id: "anonymous-id",
    $process_person_profile: false,
    $current_url: "https://anystride.com/plans/pfitzinger-18-55",
    $pathname: "/plans/pfitzinger-18-55",
    plan_slug: "pfitzinger-18-55",
    experiment: "plan_start_cta",
    variant: "treatment",
    step_name: "start_date",
    step_number: 1,
    last_field: "start_date",
  });
  assert.equal(JSON.stringify(sent).includes("2026-04-12"), false);
  assert.equal(JSON.stringify(sent).includes("example.com"), false);
  assert.equal(JSON.stringify(sent).includes("strava"), false);
  assert.equal(JSON.stringify(sent).includes("Pat"), false);
});

function boxStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    values,
  };
}

test("a stored plan assignment is attached on any page and never written or left blank", () => {
  const bare = load("src/lib/plan-experiment.ts");
  const plain = (value) => JSON.parse(JSON.stringify(value));
  assert.equal(bare.storedPlanExperimentVariant(), null);
  assert.deepEqual(plain(bare.planActivationParameters("bridge-to-10k", null)), { plan_slug: "bridge-to-10k" });
  assert.equal(Object.hasOwn(plain(bare.planActivationParameters("base-building-4-week")), "experiment"), false);
  assert.equal(Object.hasOwn(plain(bare.planActivationParameters("base-building-4-week")), "variant"), false);

  function read(local, cookie) {
    let written = false;
    const box = boxStorage();
    if (local !== undefined) box.setItem("anystride:experiment:plan_start_cta", local);
    const mark = box.setItem;
    box.setItem = (key, value) => {
      written = true;
      mark(key, value);
    };
    const document = {
      get cookie() { return cookie; },
      set cookie(_value) { written = true; },
    };
    const mod = load("src/lib/plan-experiment.ts", {}, {
      window: { localStorage: box },
      document,
    });
    return { mod, written: () => written };
  }

  const fromCookie = read(null, "anystride_xv=homepage_cta.treatment~plan_start_cta.control");
  assert.equal(fromCookie.mod.storedPlanExperimentVariant(), "control");
  assert.deepEqual(plain(fromCookie.mod.planActivationParameters("bridge-to-10k", null)), {
    plan_slug: "bridge-to-10k",
    experiment: "plan_start_cta",
    variant: "control",
  });
  assert.equal(fromCookie.mod.planActivationParameters("pfitzinger-18-55", "treatment").variant, "treatment");
  assert.equal(fromCookie.written(), false);

  const preferLocal = read("treatment", "anystride_xv=plan_start_cta.control");
  assert.equal(preferLocal.mod.storedPlanExperimentVariant(), "treatment");
  assert.equal(preferLocal.written(), false);

  const legacy = read(null, "anystride_xv=treatment");
  assert.equal(legacy.mod.storedPlanExperimentVariant(), "treatment");

  const homepageOnly = read(null, "anystride_xv=homepage_cta.control");
  assert.equal(homepageOnly.mod.storedPlanExperimentVariant(), null);
  const omitted = plain(homepageOnly.mod.planActivationParameters("base-building-4-week", null));
  assert.deepEqual(omitted, { plan_slug: "base-building-4-week" });
  assert.equal(JSON.stringify(omitted).includes('""'), false);

  const blank = read("", "anystride_xv=");
  const blankParams = blank.mod.withStoredPlanExperiment("plan_activated", {
    plan_slug: "bridge-to-10k",
    experiment: "",
    variant: "",
    email: "runner@example.com",
  });
  assert.equal(blankParams.experiment, "");
  assert.equal(blank.mod.storedPlanExperimentVariant(), null);
  const filled = fromCookie.mod.withStoredPlanExperiment("plan_activated", {
    plan_slug: "bridge-to-10k",
    experiment: "",
    variant: "",
  });
  assert.equal(filled.experiment, "plan_start_cta");
  assert.equal(filled.variant, "control");
  assert.equal(fromCookie.mod.withStoredPlanExperiment("plan_resume", { plan_slug: "bridge-to-10k" }).experiment, undefined);
});

test("plan activation beacons a stored variant when the tag is not loaded", () => {
  const beacons = [];
  const queued = [];
  function loadAnalytics(pathname, { local = null, cookie = "", dataLayer, doNotTrack = false } = {}) {
    const session = boxStorage();
    const store = boxStorage();
    if (local) store.setItem("anystride:experiment:plan_start_cta", local);
    let jar = cookie;
    return load("src/lib/analytics.ts", {
      "@next/third-parties/google": { sendGAEvent: (...args) => queued.push(args) },
      "./posthog": { capturePostHogProductEvent: () => {} },
    }, {
      process: { env: { NODE_ENV: "production", NEXT_PUBLIC_GA_ID: "G-TESTID" } },
      window: {
        location: { hostname: "anystride.com", origin: "https://anystride.com", pathname, protocol: "https:" },
        sessionStorage: session,
        localStorage: store,
        ...(dataLayer ? { dataLayer } : {}),
      },
      document: {
        get cookie() { return jar; },
        set cookie(value) { jar = `${jar ? `${jar}; ` : ""}${String(value).split(";")[0]}`; },
      },
      URLSearchParams,
      navigator: {
        ...(doNotTrack ? { doNotTrack: "1" } : {}),
        sendBeacon: (url) => { beacons.push(String(url)); return true; },
      },
    });
  }

  loadAnalytics("/account/free-plans/pfitzinger-18-55", {
    local: "treatment",
    cookie: "anystride_xv=homepage_cta.control~plan_start_cta.control",
  }).trackProductEvent("plan_activated", {
    plan_slug: "pfitzinger-18-55",
    experiment: "",
    variant: "",
    startDate: "2026-04-12",
    email: "runner@example.com",
    name: "Pat Runner",
  });
  loadAnalytics("/plans/bridge-to-10k", {
    cookie: "anystride_xv=plan_start_cta.control",
  }).trackProductEvent("plan_activation_start", {
    plan_slug: "bridge-to-10k",
    step_name: "start_date",
    step_number: 1,
    last_field: "start_date",
  });
  loadAnalytics("/plans/base-building-4-week", {
    cookie: "anystride_xv=homepage_cta.treatment",
  }).trackProductEvent("plan_activation_view", {
    plan_slug: "base-building-4-week",
    experiment: "",
    variant: "",
  });
  loadAnalytics("/account/free-plans/bridge-to-10k", {
    cookie: "anystride_xv=plan_start_cta.treatment",
    doNotTrack: true,
  }).trackProductEvent("plan_activated", { plan_slug: "bridge-to-10k" });
  loadAnalytics("/plans/bridge-to-10k", {
    cookie: "anystride_xv=plan_start_cta.treatment",
    dataLayer: [],
  }).trackProductEvent("plan_calendar_download", { plan_slug: "bridge-to-10k" });

  assert.equal(beacons.length, 3);
  assert.equal(queued.length, 1);
  const activated = new URL(beacons[0]).searchParams;
  assert.equal(activated.get("en"), "plan_activated");
  assert.equal(activated.get("ep.plan_slug"), "pfitzinger-18-55");
  assert.equal(activated.get("ep.experiment"), "plan_start_cta");
  assert.equal(activated.get("ep.variant"), "treatment");
  assert.equal(activated.get("dl"), "https://anystride.com/account/free-plans/pfitzinger-18-55");
  assert.equal(beacons[0].includes("2026-04-12"), false);
  assert.equal(beacons[0].includes("example.com"), false);
  assert.equal(beacons[0].includes("Pat"), false);
  assert.equal(beacons[0].includes("ep.experiment=&"), false);
  const started = new URL(beacons[1]).searchParams;
  assert.equal(started.get("en"), "plan_activation_start");
  assert.equal(started.get("ep.plan_slug"), "bridge-to-10k");
  assert.equal(started.get("ep.experiment"), "plan_start_cta");
  assert.equal(started.get("ep.variant"), "control");
  assert.equal(started.get("ep.step_name"), "start_date");
  const unassigned = new URL(beacons[2]).searchParams;
  assert.equal(unassigned.get("en"), "plan_activation_view");
  assert.equal(unassigned.get("ep.plan_slug"), "base-building-4-week");
  assert.equal(unassigned.get("ep.experiment"), null);
  assert.equal(unassigned.get("ep.variant"), null);
  assert.equal(queued[0][1], "plan_calendar_download");
  assert.deepEqual(JSON.parse(JSON.stringify(queued[0][2])), {
    plan_slug: "bridge-to-10k",
    experiment: "plan_start_cta",
    variant: "treatment",
  });
});

test("the rolled-out plan module does not assign a variant", () => {
  const plan = load("src/lib/plan-experiment.ts");
  assert.equal(plan.planExperimentEnabled("pfitzinger-18-55"), true);
  assert.equal(plan.planExperimentEnabled("bridge-to-10k"), false);
  assert.equal(plan.planStartModuleCopy("explainer", 18).includes("week markers"), true);
  assert.equal(plan.planStartModuleCopy("explainer", 18).includes("example.com"), false);
  assert.deepEqual(JSON.parse(JSON.stringify(plan.planExperimentAlternatives("pfitzinger-18-55").map((item) => item.href))), [
    "/plans/higdon-marathon-novice-1",
    "/plans/hansons-marathon-method",
    "/coaching/focus/marathon",
  ]);
  assert.equal(plan.parsePlanExperimentVariant("plan_start_cta.treatment"), "treatment");
  assert.equal(plan.parsePlanExperimentVariant("runner@example.com"), null);
  assert.equal(plan.parsePlanExperimentVariant("2026-04-12"), null);
  assert.equal(plan.PLAN_START_BOOT_SCRIPT, undefined);
  assert.equal(plan.assignPlanExperimentVariant, undefined);
  assert.equal(plan.resolvePlanExperimentVariant, undefined);
  assert.equal(plan.isPlanFunnelEvent("plan_experiment_exposure"), false);
  assert.equal(plan.isPlanFunnelEvent("plan_activation_view"), true);
  assert.equal(JSON.stringify(plan.planActivationParameters("pfitzinger-18-55")).includes("@"), false);
});

test("explainer week-marker calendars omit daily workouts and personal fields", () => {
  const { buildWeekMarkerCalendar } = load("src/lib/plan-progress.ts");
  const ics = buildWeekMarkerCalendar(
    { slug: "pfitzinger-18-55", name: "Pfitzinger 18/55", durationWeeks: 18 },
    "2026-03-02",
  );
  assert.equal(ics.split("BEGIN:VEVENT").length - 1, 18);
  assert.match(ics, /DTSTART;VALUE=DATE:20260302/);
  assert.match(ics, /DTSTART;VALUE=DATE:20260309/);
  assert.match(ics, /SUMMARY:Pfitzinger 18\/55: Week 1 of 18/);
  assert.match(ics, /DESCRIPTION:Week marker only\. Daily workouts are not included\./);
  assert.equal(ics.includes("tempo"), false);
  assert.equal(ics.includes("miles"), false);
  assert.equal(ics.includes("mpw"), false);
  assert.equal(ics.includes("@example"), false);
  assert.equal(ics.includes("Pat"), false);
  assert.equal(buildWeekMarkerCalendar(
    { slug: "pfitzinger-18-55", name: "Pfitzinger 18/55", durationWeeks: 18 },
    "not-a-date",
  ), null);
  assert.equal(buildWeekMarkerCalendar(
    { slug: "Bad Slug", name: "Pfitzinger 18/55", durationWeeks: 18 },
    "2026-03-02",
  ), null);
});
