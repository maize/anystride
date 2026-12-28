import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./support/load-module.mjs";

const detail = readFileSync(new URL("../src/components/PlanDetail.tsx", import.meta.url), "utf8");
const card = readFileSync(new URL("../src/components/PlanStartCard.tsx", import.meta.url), "utf8");
const experiment = readFileSync(new URL("../src/components/PlanStartExperiment.tsx", import.meta.url), "utf8");
const experience = readFileSync(new URL("../src/components/PlanExperience.tsx", import.meta.url), "utf8");
const explainer = readFileSync(new URL("../src/components/PlanExplainerSetup.tsx", import.meta.url), "utf8");
const accountCta = readFileSync(new URL("../src/components/PlanAccountCta.tsx", import.meta.url), "utf8");

test("plan start card helpers keep pfitzinger on the experiment and send sign-up back to the plan", () => {
  const {
    planStartCardEnabled,
    planStartCardSignUpHref,
    planActivatedSignUpHref,
    planCtaParameters,
  } = load("src/lib/plan-cta.ts");
  assert.equal(planStartCardEnabled("bridge-to-10k"), true);
  assert.equal(planStartCardEnabled("hansons-marathon-method"), true);
  assert.equal(planStartCardEnabled("higdon-marathon-novice-1"), true);
  assert.equal(planStartCardEnabled("pfitzinger-18-55"), false);
  assert.equal(planStartCardEnabled("bridge-to-10k", "/account/free-plans"), false);
  assert.equal(planStartCardSignUpHref("bridge-to-10k"), "/account/sign-up?next=%2Fplans%2Fbridge-to-10k");
  assert.equal(planActivatedSignUpHref("hansons-marathon-method"), "/account/sign-up?next=%2Faccount%2Ffree-plans%2Fhansons-marathon-method");
  assert.deepEqual(JSON.parse(JSON.stringify(planCtaParameters("bridge-to-10k", "above_fold"))), {
    plan_slug: "bridge-to-10k",
    cta_location: "above_fold",
  });
});

test("plan pages render the start card after the h1 and lede, without adding heading tags", () => {
  const h1 = detail.indexOf("<h1");
  const lede = detail.indexOf("{copy.lede}");
  const startCard = detail.indexOf("<PlanStartCard");
  const affiliation = detail.indexOf("<PlanCopy parts={copy.affiliation} />");
  assert.ok(h1 >= 0 && lede > h1 && startCard > lede && affiliation > startCard);
  assert.equal(detail.slice(h1, lede).includes("PlanStartCard"), false);
  assert.match(detail, /planStartCardEnabled\(plan\.slug, basePath\)/);
  assert.equal(detail.match(/<h1\b/g).length, 1);
  assert.equal(/<h[1-3]\b/.test(card), false);
  assert.match(card, /<aside\b/);
  assert.match(card, /Start this plan/);
  assert.match(card, /Save it with a free account/);
  assert.match(card, /plan_start_cta_click/);
  assert.match(card, /plan_account_cta_click/);
  assert.match(card, /data-plan-start-card/);
  assert.equal(card.includes("useEffect"), false);
  assert.match(readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8"), /\.plan-start-card/);
});

test("pfitzinger renders the rolled-out start module after the h1 and lede", () => {
  const h1 = detail.indexOf("<h1");
  const lede = detail.indexOf("{copy.lede}");
  const moduleStart = detail.indexOf("<PlanStartExperiment");
  const affiliation = detail.indexOf("<PlanCopy parts={copy.affiliation} />");
  assert.ok(h1 >= 0 && lede > h1 && affiliation > lede && moduleStart > affiliation);
  assert.equal(detail.slice(h1, lede).includes("PlanStartExperiment"), false);
  assert.match(detail, /planExperimentEnabled\(plan\.slug\)/);
  assert.match(detail, /data-plan-start-slot/);
  assert.equal(detail.includes("PLAN_START_BOOT_SCRIPT"), false);
  assert.equal(detail.includes("dangerouslySetInnerHTML"), false);
  assert.equal(detail.includes("anystride:experiment:plan_start_cta"), false);
  assert.equal(experiment.includes("plan_experiment_exposure"), false);
  assert.equal(experiment.includes("usePlanExperiment"), false);
  assert.equal(experiment.includes('variant !== "treatment"'), false);
  assert.match(experiment, /Saved only in this browser/);
  assert.match(experiment, /<PlanAccountCta slug=\{slug\} \/>/);
  assert.equal(/<h[1-3]\b/.test(experiment), false);
  assert.equal(experiment.includes("PlanStartCard"), false);
  assert.match(experience, /Saved only in this browser/);
  assert.match(experience, /<PlanAccountCta slug=\{plan\.slug\} \/>/);
  assert.match(explainer, /Saved only in this browser/);
  assert.match(explainer, /<PlanAccountCta slug=\{slug\} \/>/);
  assert.match(accountCta, /planActivatedSignUpHref/);
  assert.match(accountCta, /post_activation/);
  assert.equal(/<h[1-3]\b/.test(accountCta), false);
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.plan-start-slot \{\n {2}min-height: 518px;/);
  assert.equal(css.includes('html[data-plan-start="control"]'), false);
});

test("the rolled-out start module is in the server HTML without heading tags", () => {
  const { PlanStartExperiment } = load("src/components/PlanStartExperiment.tsx", {
    "next/link": {
      default: ({ href, children, className }) => createElement("a", { href, className }, children),
    },
  });
  const html = renderToStaticMarkup(createElement(PlanStartExperiment, {
    slug: "pfitzinger-18-55",
    name: "Pfitzinger 18/55",
    durationWeeks: 18,
    kind: "explainer",
    alternatives: [{ href: "/plans/higdon-marathon-novice-1", label: "Hal Higdon Marathon Novice 1" }],
    showAccountCta: true,
  }));
  assert.match(html, /id="plan-setup"/);
  assert.match(html, /id="plan-start-date"/);
  assert.match(html, /Start this plan/);
  assert.match(html, /week markers/);
  assert.match(html, /Hal Higdon Marathon Novice 1/);
  assert.equal(/<h[1-3]\b/.test(html), false);
  assert.equal(html.includes("plan_experiment_exposure"), false);
  assert.equal(html.includes("<script"), false);
});

test("plan CTA analytics keep slug and location and drop personal fields", () => {
  const { productEventParameters, PRODUCT_EVENTS } = load("src/lib/product-events.ts");
  assert.ok(PRODUCT_EVENTS.includes("plan_start_cta_click"));
  assert.ok(PRODUCT_EVENTS.includes("plan_account_cta_click"));
  const safe = productEventParameters({
    plan_slug: "bridge-to-10k",
    cta_location: "above_fold",
    experiment: "plan_start_cta",
    variant: "treatment",
    email: "runner@example.com",
    name: "Pat Runner",
    startDate: "2026-04-12",
    strava_activity: "morning-run",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(safe)), {
    plan_slug: "bridge-to-10k",
    experiment: "plan_start_cta",
    variant: "treatment",
    cta_location: "above_fold",
  });
  assert.equal(JSON.stringify(safe).includes("example.com"), false);
  assert.equal(JSON.stringify(safe).includes("2026-04-12"), false);
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    plan_slug: "hansons-marathon-method",
    cta_location: "post_activation",
  }))), {
    plan_slug: "hansons-marathon-method",
    cta_location: "post_activation",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(productEventParameters({
    plan_slug: "bridge-to-10k",
    cta_location: "modal",
    email: "runner@example.com",
  }))), { plan_slug: "bridge-to-10k" });
});

test("sign-up next accepts public plan pages and free-plan account routes without open redirects", () => {
  const { checkoutReturnPath, checkoutReturnFromCookie, isPublicPlanReturnPath } = load("src/lib/account-return.ts");
  assert.equal(checkoutReturnPath("/plans/bridge-to-10k"), "/plans/bridge-to-10k");
  assert.equal(checkoutReturnPath("/account/free-plans/pfitzinger-18-55"), "/account/free-plans/pfitzinger-18-55");
  assert.equal(checkoutReturnFromCookie("anystride-checkout-return=%2Fplans%2Fhigdon-marathon-novice-1"), "/plans/higdon-marathon-novice-1");
  assert.equal(isPublicPlanReturnPath("/plans/hansons-marathon-method"), true);
  for (const path of [
    "/plans/bridge-to-10k?next=https://evil.test",
    "/plans/../account",
    "/plans/Bridge-to-10k",
    "//evil.test/plans/bridge-to-10k",
    "https://evil.test/plans/bridge-to-10k",
    "/account/free-plans/../review",
    "/account/free-plans/bridge-to-10k?admin=true",
    "/account/free-plans",
  ]) {
    assert.equal(checkoutReturnPath(path), "/account", path);
  }
  const { accountViewDestination } = load("src/lib/account-view.ts");
  assert.equal(accountViewDestination("runner", "/account/free-plans/bridge-to-10k"), "/account/free-plans/bridge-to-10k");
  assert.equal(accountViewDestination("coach", "/account/free-plans/bridge-to-10k"), "/account");
});
