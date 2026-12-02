import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const { pageMarkdown } = load("src/lib/page-markdown.ts");
const { planPageCopy, planPageFaqs, faqPageSchema } = load("src/lib/plan-page-intent.ts");
const { planPageMetadata } = load("src/lib/plan-page-metadata.ts");
const { getPlanBySlug } = load("src/lib/plans.ts");
const { getAllSitePaths } = load("src/lib/site-urls.ts");
const { coachingFocusPage } = load("src/lib/coaching-focus.ts");

const frozen = JSON.parse(readFileSync(new URL("./fixtures/frozen-plan-pages.json", import.meta.url), "utf8"));

test("frozen plan pages stay byte-identical outside base building", () => {
  const slugs = Object.keys(frozen);
  assert.ok(slugs.length >= 2);
  assert.ok(slugs.includes("couch-to-5k"));
  assert.ok(slugs.includes("higdon-5k-intermediate"));
  for (const slug of slugs) {
    assert.notEqual(slug, "base-building-4-week");
    const plan = getPlanBySlug(slug);
    const copy = planPageCopy(plan);
    assert.equal(pageMarkdown(`plans/${slug}`), frozen[slug].markdown, slug);
    assert.equal(JSON.stringify(planPageMetadata(plan)), JSON.stringify(frozen[slug].metadata), slug);
    assert.equal(copy.heading, frozen[slug].heading, slug);
    assert.equal(copy.lede, plan.summary, `${slug} lede should stay the summary`);
    assert.equal(plan.summary, frozen[slug].summary, slug);
    assert.equal(plan.communityNote ?? null, frozen[slug].communityNote, slug);
    assert.equal(plan.peakWorkout, frozen[slug].peakWorkout, slug);
    assert.equal(JSON.stringify(faqPageSchema(planPageFaqs(copy))), JSON.stringify(frozen[slug].faqSchema), slug);
  }
});

test("base building links resolve to real pages", () => {
  const paths = new Set(getAllSitePaths());
  assert.equal(paths.has("/plan-finder"), false);
  assert.ok(paths.has("/"));
  assert.ok(paths.has("/plans/bridge-to-10k"));
  assert.ok(paths.has("/plans/couch-to-5k"));
  assert.ok(paths.has("/plans/base-building-4-week"));
  assert.ok(paths.has("/guides/base-building-for-runners"));
  assert.ok(paths.has("/calculator"));
  assert.equal(coachingFocusPage("beginners")?.focus, "first-timers");
  assert.match(readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8"), /id="plan-finder"/);
});
