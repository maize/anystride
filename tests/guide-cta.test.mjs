import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./support/load-module.mjs";

const page = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");
const moduleSource = readFileSync(new URL("../src/components/GuidePlanCta.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const homepage = readFileSync(new URL("../src/lib/homepage-cta.ts", import.meta.url), "utf8");
const markdown = readFileSync(new URL("../src/lib/page-markdown.ts", import.meta.url), "utf8");

test("guides default to the finder, and only full-plan guides map to a plan", () => {
  const { getAllGuides } = load("src/lib/guides.ts");
  const { getPlanBySlug } = load("src/lib/plans.ts");
  const {
    GUIDE_PLAN_CTA_MAP,
    guidePlanCta,
    guideCtaExtraLink,
    isCleanPublicHref,
  } = load("src/lib/guide-cta.ts");
  assert.deepEqual(JSON.parse(JSON.stringify(GUIDE_PLAN_CTA_MAP)), {
    "couch-to-5k-guide": "couch-to-5k",
    "base-building-for-runners": "base-building-4-week",
  });
  for (const [guideSlug, planSlug] of Object.entries(GUIDE_PLAN_CTA_MAP)) {
    assert.equal(getPlanBySlug(planSlug).kind, "full", `${guideSlug} -> ${planSlug}`);
  }
  for (const guide of getAllGuides()) {
    const cta = guidePlanCta(guide.slug);
    assert.ok(cta, guide.slug);
    assert.equal(cta.guideSlug, guide.slug);
    assert.equal(isCleanPublicHref(cta.primaryHref), true, cta.primaryHref);
    assert.equal(cta.primaryHref.includes("?"), false);
    assert.equal(cta.primaryHref.includes("utm_"), false);
    assert.equal(cta.body.includes("Set a start date"), false);
    assert.equal(cta.body.includes("Progress stays in this browser"), false);
    assert.equal(cta.body.includes("."), true);
    assert.equal(cta.body.split(".").filter(Boolean).length, 1);
    const extra = guideCtaExtraLink(guide.slug);
    assert.equal(cta.extraHref, extra.href);
    assert.equal(isCleanPublicHref(cta.extraHref), true);
    if (cta.primaryTarget === "plan") {
      const plan = getPlanBySlug(GUIDE_PLAN_CTA_MAP[guide.slug]);
      assert.equal(plan.kind, "full");
      assert.equal(cta.primaryHref, `/plans/${plan.slug}`);
      assert.equal(cta.accountHref, `/account/sign-up?next=${encodeURIComponent(`/plans/${plan.slug}`)}`);
      assert.equal(cta.primaryLabel, "Start this plan");
      assert.equal(cta.title, `Start ${plan.name} free`);
      assert.equal(cta.body, "A free schedule you can start today.");
    } else {
      assert.equal(cta.primaryTarget, "finder");
      assert.equal(cta.primaryHref, "/#plan-finder");
      assert.equal(cta.accountHref, "/account/sign-up");
      assert.equal(cta.primaryLabel, "Find my plan");
      assert.equal(cta.title, "Find a free training plan that fits you");
      assert.equal(cta.body, "Answer a few questions about your running.");
    }
  }
  assert.equal(guidePlanCta("what-is-a-tempo-run").primaryHref, "/#plan-finder");
  assert.equal(guidePlanCta("fueling-for-long-runs").primaryHref, "/#plan-finder");
  assert.equal(guidePlanCta("marathon-taper").primaryHref, "/#plan-finder");
  assert.equal(guidePlanCta("couch-to-5k-guide").primaryHref, "/plans/couch-to-5k");
  assert.equal(guidePlanCta("base-building-for-runners").primaryHref, "/plans/base-building-4-week");
  assert.equal(guideCtaExtraLink("what-is-a-tempo-run").href, "/calculator");
  assert.equal(guideCtaExtraLink("how-to-choose-a-training-plan").href, "/compare");
  assert.equal(guideCtaExtraLink("running-cadence").href, "/plans");
  assert.equal(guidePlanCta("missing-guide"), null);
  assert.equal(isCleanPublicHref("/plans/couch-to-5k?utm_source=guide"), false);
});

test("guide pages place the shared CTA after the intro and at the end, outside FAQ and structured data", () => {
  const h1 = page.indexOf("<h1");
  const intro = page.indexOf("guide.intro.map");
  const top = page.indexOf('<GuidePlanCta cta={planCta} position="top"');
  const sections = page.indexOf("guide.sections.map");
  const faq = page.indexOf("Frequently asked questions");
  const related = page.indexOf("Related training plans");
  const bottom = page.indexOf('<GuidePlanCta cta={planCta} position="bottom"');
  const jsonLd = page.lastIndexOf("<JsonLd");
  assert.ok(h1 >= 0 && intro > h1 && top > intro && sections > top);
  assert.equal(page.slice(h1, intro).includes("GuidePlanCta"), false);
  assert.ok(faq > sections && related > faq && bottom > related);
  assert.equal(page.slice(faq, related).includes("GuidePlanCta"), false);
  assert.ok(jsonLd < h1);
  assert.equal((page.match(/<GuidePlanCta /g) ?? []).length, 2);
  assert.equal(page.match(/<h1\b/g).length, 1);
  assert.equal(/<h[1-3]\b/.test(moduleSource), false);
  assert.match(moduleSource, /<aside\b/);
  assert.match(moduleSource, /IntersectionObserver/);
  assert.match(moduleSource, /threshold: 0\.5/);
  assert.match(moduleSource, /guide_cta_view/);
  assert.match(moduleSource, /guide_cta_click/);
  assert.match(moduleSource, /compact \? null/);
  assert.match(moduleSource, /guide-plan-cta-top px-3 py-3/);
  assert.match(css, /\.guide-plan-cta-top \{\n {2}min-height: 168px;/);
  assert.match(css, /\.guide-plan-cta-bottom \{\n {2}min-height: 248px;/);
  assert.match(css, /\.guide-plan-cta-top \{ min-height: 130px; \}/);
  assert.match(css, /\.guide-plan-cta-bottom \{ min-height: 210px; \}/);
  assert.equal(homepage.includes("guide_cta"), false);
  assert.equal(markdown.includes("GuidePlanCta"), false);
  assert.equal(markdown.includes("guide-plan-cta"), false);
});

test("the guide CTA renders as an aside without heading tags or tracked query strings", () => {
  const { guidePlanCta } = load("src/lib/guide-cta.ts");
  const { GuidePlanCta } = load("src/components/GuidePlanCta.tsx", {
    "next/link": {
      default: ({ href, children, className, ...rest }) => createElement("a", { href, className, ...rest }, children),
    },
    "@/lib/analytics": { trackProductEvent: () => {}, trackProductEventOnce: () => {} },
  });
  const tempoTop = renderToStaticMarkup(createElement(GuidePlanCta, {
    cta: guidePlanCta("what-is-a-tempo-run"),
    position: "top",
  }));
  assert.match(tempoTop, /<aside\b/);
  assert.match(tempoTop, /data-guide-cta="top"/);
  assert.match(tempoTop, /Find a free training plan that fits you/);
  assert.match(tempoTop, /href="\/#plan-finder"/);
  assert.match(tempoTop, /Find my plan/);
  assert.match(tempoTop, /href="\/account\/sign-up"/);
  assert.equal(tempoTop.includes("/calculator"), false);
  assert.equal(/<h[1-3]\b/.test(tempoTop), false);
  assert.equal(tempoTop.includes("utm_"), false);
  const tempoBottom = renderToStaticMarkup(createElement(GuidePlanCta, {
    cta: guidePlanCta("what-is-a-tempo-run"),
    position: "bottom",
  }));
  assert.match(tempoBottom, /href="\/calculator"/);
  assert.match(tempoBottom, /Open the pace calculator/);
  const chooser = renderToStaticMarkup(createElement(GuidePlanCta, {
    cta: guidePlanCta("how-to-choose-a-training-plan"),
    position: "bottom",
  }));
  assert.match(chooser, /href="\/#plan-finder"/);
  assert.match(chooser, /href="\/compare"/);
  assert.equal(chooser.includes("/#plan-finder?"), false);
  const cadence = renderToStaticMarkup(createElement(GuidePlanCta, {
    cta: guidePlanCta("running-cadence"),
    position: "bottom",
  }));
  assert.match(cadence, /href="\/plans"/);
  const couch = renderToStaticMarkup(createElement(GuidePlanCta, {
    cta: guidePlanCta("couch-to-5k-guide"),
    position: "top",
  }));
  assert.match(couch, /Start Couch to 5K free/);
  assert.match(couch, /href="\/plans\/couch-to-5k"/);
  assert.match(couch, /href="\/account\/sign-up\?next=%2Fplans%2Fcouch-to-5k"/);
  assert.equal(couch.includes("week markers"), false);
});

test("guide CTA analytics keep slug, position and target and drop personal fields", () => {
  const { productEventParameters, PRODUCT_EVENTS } = load("src/lib/product-events.ts");
  const { guideCtaParameters } = load("src/lib/guide-cta-params.ts");
  assert.ok(PRODUCT_EVENTS.includes("guide_cta_view"));
  assert.ok(PRODUCT_EVENTS.includes("guide_cta_click"));
  assert.deepEqual(JSON.parse(JSON.stringify(guideCtaParameters("what-is-a-tempo-run", "top", "finder"))), {
    guide_slug: "what-is-a-tempo-run",
    cta_position: "top",
    cta_target: "finder",
  });
  const safe = productEventParameters({
    guide_slug: "what-is-a-tempo-run",
    cta_position: "bottom",
    cta_target: "account",
    email: "runner@example.com",
    name: "Pat Runner",
    startDate: "2026-04-12",
    strava_activity: "morning-run",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(safe)), {
    guide_slug: "what-is-a-tempo-run",
    cta_position: "bottom",
    cta_target: "account",
  });
  assert.equal(JSON.stringify(safe).includes("example.com"), false);
  assert.equal(JSON.stringify(safe).includes("2026-04-12"), false);
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    guide_slug: "fueling-for-long-runs",
    cta_position: "middle",
    cta_target: "calculator",
    email: "runner@example.com",
  }))), { guide_slug: "fueling-for-long-runs" });
});
