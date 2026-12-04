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

test("plan activation parameters keep the variant and drop dates, contact and training fields", () => {
  const { productEventParameters, PRODUCT_EVENTS } = load("src/lib/product-events.ts");
  for (const event of ["plan_experiment_exposure", "plan_activation_view", "plan_activation_start", "plan_activation_abandon"]) {
    assert.ok(PRODUCT_EVENTS.includes(event));
  }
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

test("experiment assignment is stable, anonymous and limited to enrolled plans", () => {
  const {
    assignPlanExperimentVariant,
    parsePlanExperimentVariant,
    planExperimentAlternatives,
    planExperimentEnabled,
    planStartModuleCopy,
    resolvePlanExperimentVariant,
  } = load("src/lib/plan-experiment.ts");
  assert.equal(assignPlanExperimentVariant(0), "control");
  assert.equal(assignPlanExperimentVariant(0.49), "control");
  assert.equal(assignPlanExperimentVariant(0.5), "treatment");
  assert.equal(assignPlanExperimentVariant(0.999), "treatment");
  assert.equal(assignPlanExperimentVariant(Number.NaN), "control");
  assert.equal(assignPlanExperimentVariant(1), "control");
  assert.equal(parsePlanExperimentVariant("plan_start_cta.treatment"), "treatment");
  assert.equal(parsePlanExperimentVariant("runner@example.com"), null);
  assert.equal(parsePlanExperimentVariant("2026-04-12"), null);
  assert.equal(planExperimentEnabled("pfitzinger-18-55"), true);
  assert.equal(planExperimentEnabled("bridge-to-10k"), false);
  assert.equal(planStartModuleCopy("explainer", 18).includes("week markers"), true);
  assert.equal(planStartModuleCopy("explainer", 18).includes("example.com"), false);
  assert.deepEqual(JSON.parse(JSON.stringify(planExperimentAlternatives("pfitzinger-18-55").map((item) => item.href))), [
    "/plans/higdon-marathon-novice-1",
    "/plans/hansons-marathon-method",
    "/coaching/focus/marathon",
  ]);

  const first = memoryStorage();
  assert.equal(resolvePlanExperimentVariant(first, 0.2), "control");
  assert.deepEqual(first.values, { local: "control", cookie: "plan_start_cta.control" });
  assert.equal(resolvePlanExperimentVariant(first, 0.9), "control");
  assert.equal(JSON.stringify(first.values).includes("@"), false);
  assert.equal(JSON.stringify(first.values).includes("2026"), false);

  const preferLocal = memoryStorage({ local: "treatment", cookie: "plan_start_cta.control" });
  assert.equal(resolvePlanExperimentVariant(preferLocal, 0.1), "treatment");
  assert.equal(preferLocal.values.cookie, "plan_start_cta.treatment");

  const fromCookie = memoryStorage({ cookie: "plan_start_cta.treatment" });
  assert.equal(resolvePlanExperimentVariant(fromCookie, 0.1), "treatment");
  assert.equal(fromCookie.values.local, "treatment");

  const garbage = memoryStorage({ local: "runner@example.com", cookie: "2026-04-12" });
  const assigned = resolvePlanExperimentVariant(garbage, 0.8);
  assert.equal(assigned, "treatment");
  assert.equal(garbage.values.local, "treatment");
  assert.equal(garbage.values.cookie, "plan_start_cta.treatment");
});

test("the boot script assigns a variant before paint and stores no visitor data", () => {
  const { PLAN_START_BOOT_SCRIPT } = load("src/lib/plan-experiment.ts");
  assert.equal(PLAN_START_BOOT_SCRIPT.includes("Start this plan"), false);
  assert.equal(PLAN_START_BOOT_SCRIPT.includes("week marker"), false);
  assert.equal(PLAN_START_BOOT_SCRIPT.includes("@"), false);
  assert.equal(PLAN_START_BOOT_SCRIPT.includes("anystride:experiment:plan_start_cta"), true);

  function execute(local, cookie, randomUnit) {
    const store = { value: local };
    let jar = cookie;
    const html = { dataset: {} };
    runInNewContext(PLAN_START_BOOT_SCRIPT, {
      localStorage: {
        getItem: () => store.value,
        setItem: (_key, value) => { store.value = value; },
      },
      document: {
        get cookie() { return jar; },
        set cookie(value) { jar = value; },
        documentElement: html,
      },
      location: { protocol: "https:" },
      crypto: { getRandomValues: (buffer) => { buffer[0] = Math.floor(randomUnit * 4294967296); } },
      decodeURIComponent,
      Uint32Array,
    });
    return { stored: store.value, cookie: jar, variant: html.dataset.planStart };
  }
  assert.deepEqual(execute(null, "", 0.1), { stored: "control", cookie: "anystride_xv=plan_start_cta.control; Path=/; Max-Age=15552000; SameSite=Lax; Secure", variant: "control" });
  assert.deepEqual(execute(null, "", 0.8), { stored: "treatment", cookie: "anystride_xv=plan_start_cta.treatment; Path=/; Max-Age=15552000; SameSite=Lax; Secure", variant: "treatment" });
  assert.equal(execute("treatment", "anystride_xv=plan_start_cta.control", 0.1).variant, "treatment");
  assert.equal(execute("runner@example.com", "anystride_xv=plan_start_cta.treatment", 0.1).stored, "treatment");
  assert.equal(execute("2026-04-12", "", 0.2).stored, "control");
  assert.equal(execute(null, "anystride_xv=control", 0.9).variant, "control");
  const preserved = execute(null, "anystride_xv=homepage_cta.treatment~plan_start_cta.control", 0.9);
  assert.equal(preserved.variant, "control");
  assert.equal(preserved.stored, "control");
  assert.equal(preserved.cookie.includes("homepage_cta.treatment"), true);
  assert.equal(preserved.cookie.includes("plan_start_cta.control"), true);
  const added = execute("treatment", "anystride_xv=homepage_cta.control", 0.1);
  assert.equal(added.variant, "treatment");
  assert.equal(added.cookie.includes("homepage_cta.control~plan_start_cta.treatment"), true);
  const replaced = JSON.stringify(execute("runner@example.com", "anystride_xv=2026-04-12", 0.9));
  assert.equal(replaced.includes("example.com"), false);
  assert.equal(replaced.includes("2026"), false);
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
