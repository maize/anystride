import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const { getGuideBySlug } = load("src/lib/guides.ts");
const { getSiteRevisions } = load("src/lib/site-urls.ts");
const { pageMarkdown } = load("src/lib/page-markdown.ts");
const hub = readFileSync(new URL("../src/app/training-plans/[distance]/page.tsx", import.meta.url), "utf8");
const guidePage = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");

test("treadmill guide answers the incline question with the verified 1996 study", () => {
  const guide = getGuideBySlug("treadmill-vs-outdoor-running");
  assert.equal(guide.updated, "2026-12-29");
  const incline = guide.sections.find((section) => section.heading === "What treadmill incline is equivalent to running outside?");
  assert.ok(incline);
  assert.match(incline.body[0], /A 1% treadmill incline is the commonly cited match for running outside/);
  assert.match(incline.body[0], /Jones and Doust, 1996/);
  assert.match(incline.body[0], /https:\/\/doi.org\/10.1080\/02640419608727717/);
  assert.match(incline.body[1], /Nine trained male runners ran 6-minute bouts at speeds from 2.92 to 5.0 m\/s/);
  assert.match(incline.body[1], /0% and 1% both did not differ significantly from road running/);
  assert.equal(guide.faq[0].q, "What treadmill incline is equivalent to running outside?");
  assert.match(guide.faq[0].a, /A 1% treadmill incline is the commonly cited match for running outside/);
  assert.equal(guide.sources[0].url, "https://doi.org/10.1080/02640419608727717");
  const markdown = pageMarkdown("guides/treadmill-vs-outdoor-running");
  assert.match(markdown, /Updated: 2026-12-29/);
  assert.match(markdown, /## What treadmill incline is equivalent to running outside\?/);
  assert.equal(getSiteRevisions().get("/guides/treadmill-vs-outdoor-running"), "2026-12-29");
  assert.match(guidePage, /GuidePlanCta/);
});

test("marathon hub copy stays scoped to the marathon distance", () => {
  assert.match(hub, /distance === "marathon"/);
  assert.match(hub, /Free marathon training plans and programs/);
  assert.match(hub, /Which marathon training plan should I start with\?/);
  assert.match(hub, /Where can I find a Hal Higdon marathon training plan\?/);
  assert.match(hub, /Updated December 29, 2026/);
  assert.match(hub, /FAQPage/);
  assert.match(hub, /What is the best free marathon training plan\?/);
  assert.match(hub, /Are full marathon training schedules hosted on Anystride\?/);
  assert.match(hub, /Free \$\{label\} training plans/);
  assert.equal(getSiteRevisions().get("/training-plans/marathon"), "2026-12-29");
  assert.equal(getSiteRevisions().has("/training-plans/half-marathon"), false);
  assert.equal(getSiteRevisions().has("/training-plans/5k"), false);
  assert.equal(getSiteRevisions().has("/training-plans/10k"), false);
});
