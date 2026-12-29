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

test("every guide maps to a clean plan or finder CTA and reuses plan sign-up next paths", () => {
  const { getAllGuides } = load("src/lib/guides.ts");
  const { getPlanBySlug } = load("src/lib/plans.ts");
  const {
    GUIDE_PLAN_CTA_MAP,
    guidePlanCta,
    isCleanPublicHref,
  } = load("src/lib/guide-cta.ts");
  const guides = getAllGuides();
  assert.equal(guides.length, Object.keys(GUIDE_PLAN_CTA_MAP).length);
  for (const guide of guides) {
    assert.equal(Object.hasOwn(GUIDE_PLAN_CTA_MAP, guide.slug), true, guide.slug);
    const cta = guidePlanCta(guide.slug);
    assert.ok(cta, guide.slug);
    assert.equal(cta.guideSlug, guide.slug);
    assert.equal(isCleanPublicHref(cta.primaryHref), true, cta.primaryHref);
    assert.equal(cta.primaryHref.includes("?"), false);
    assert.equal(cta.primaryHref.includes("utm_"), false);
    if (cta.primaryTarget === "plan") {
      const planSlug = GUIDE_PLAN_CTA_MAP[guide.slug];
      const plan = getPlanBySlug(planSlug);
      assert.ok(plan, planSlug);
      assert.equal(cta.primaryHref, `/plans/${plan.slug}`);
      assert.equal(cta.accountHref, `/account/sign-up?next=${encodeURIComponent(`/plans/${plan.slug}`)}`);
      assert.equal(cta.primaryLabel, "Start this plan");
      if (plan.kind === "explainer") {
        assert.match(cta.body, /week markers/);
        assert.match(cta.body, /Daily workouts from the book are not included/);
      } else {
        assert.match(cta.body, /No account is required/);
        assert.equal(cta.body.includes("week markers"), false);
      }
    } else {
      assert.equal(cta.primaryTarget, "finder");
      assert.equal(cta.primaryHref, "/#plan-finder");
      assert.equal(cta.accountHref, "/account/sign-up");
      assert.equal(cta.primaryLabel, "Find a training plan");
    }
  }
  assert.equal(guidePlanCta("what-is-a-tempo-run").primaryHref, "/plans/bridge-to-10k");
  assert.equal(guidePlanCta("fueling-for-long-runs").primaryHref, "/plans/higdon-marathon-novice-1");
  assert.equal(guidePlanCta("how-to-choose-a-training-plan").primaryHref, "/#plan-finder");
  assert.equal(guidePlanCta("post-marathon-recovery").primaryHref, "/plans/base-building-4-week");
  assert.equal(guidePlanCta("missing-guide"), null);
  assert.equal(isCleanPublicHref("/plans/bridge-to-10k?utm_source=guide"), false);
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
  assert.equal(page.includes("Get your personal numbers"), false);
  assert.equal(page.includes("Open the calculator"), false);
  assert.equal(page.includes("Compare training plans"), false);
  assert.equal((page.match(/<GuidePlanCta /g) ?? []).length, 2);
  assert.equal(page.match(/<h1\b/g).length, 1);
  assert.equal(/<h[1-3]\b/.test(moduleSource), false);
  assert.match(moduleSource, /<aside\b/);
  assert.match(moduleSource, /IntersectionObserver/);
  assert.match(moduleSource, /threshold: 0\.5/);
  assert.match(moduleSource, /guide_cta_view/);
  assert.match(moduleSource, /guide_cta_click/);
  assert.match(css, /\.guide-plan-cta \{\n {2}min-height: 248px;/);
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
  const tempo = renderToStaticMarkup(createElement(GuidePlanCta, {
    cta: guidePlanCta("what-is-a-tempo-run"),
    position: "top",
  }));
  assert.match(tempo, /<aside\b/);
  assert.match(tempo, /data-guide-cta="top"/);
  assert.match(tempo, /href="\/plans\/bridge-to-10k"/);
  assert.match(tempo, /href="\/account\/sign-up\?next=%2Fplans%2Fbridge-to-10k"/);
  assert.match(tempo, /Start this plan/);
  assert.match(tempo, /Save it with a free account/);
  assert.equal(/<h[1-3]\b/.test(tempo), false);
  assert.equal(tempo.includes("utm_"), false);
  const chooser = renderToStaticMarkup(createElement(GuidePlanCta, {
    cta: guidePlanCta("how-to-choose-a-training-plan"),
    position: "bottom",
  }));
  assert.match(chooser, /href="\/#plan-finder"/);
  assert.match(chooser, /href="\/account\/sign-up"/);
  assert.equal(chooser.includes("/#plan-finder?"), false);
  const fueling = renderToStaticMarkup(createElement(GuidePlanCta, {
    cta: guidePlanCta("fueling-for-long-runs"),
    position: "top",
  }));
  assert.match(fueling, /week markers/);
  assert.match(fueling, /Daily workouts from the book are not included/);
});

test("guide CTA analytics keep slug, position and target and drop personal fields", () => {
  const { productEventParameters, PRODUCT_EVENTS } = load("src/lib/product-events.ts");
  const { guideCtaParameters } = load("src/lib/guide-cta-params.ts");
  assert.ok(PRODUCT_EVENTS.includes("guide_cta_view"));
  assert.ok(PRODUCT_EVENTS.includes("guide_cta_click"));
  assert.deepEqual(JSON.parse(JSON.stringify(guideCtaParameters("what-is-a-tempo-run", "top", "plan"))), {
    guide_slug: "what-is-a-tempo-run",
    cta_position: "top",
    cta_target: "plan",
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
