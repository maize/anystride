import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const { getGuideBySlug } = load("src/lib/guides.ts");
const { getSiteRevisions } = load("src/lib/site-urls.ts");
const { pageMarkdown } = load("src/lib/page-markdown.ts");
const guidePage = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");

test("interval guide answers the VO2 max intervals question with verified sources", () => {
  const guide = getGuideBySlug("interval-training-for-runners");
  assert.equal(guide.updated, "2026-12-30");
  assert.equal(guide.title, "Interval Training for Runners: VO2 Max Intervals");
  assert.ok(guide.title.length <= 60);
  assert.match(guide.description, /Interval training for runners/);
  assert.match(guide.description, /VO2 max intervals/);
  assert.match(guide.intro[0], /\*\*TL;DR:\*\*/);
  const vo2 = guide.sections.find((section) => section.heading === "What are VO2 max intervals, and how do you run them?");
  assert.ok(vo2);
  assert.match(vo2.body[0], /VO2 max intervals are hard repeats near the effort that elicits VO2max/);
  assert.match(vo2.body[0], /https:\/\/vdoto2.com\/learn-more\/training-definitions/);
  assert.match(vo2.body[0], /10 to 12 minutes/);
  assert.match(vo2.body[1], /1 to 5 minutes/);
  assert.match(vo2.body[1], /6 to 8 x 800 m/);
  assert.match(vo2.body[2], /https:\/\/pubmed.ncbi.nlm.nih.gov\/11219499\//);
  assert.match(vo2.body[2], /https:\/\/pubmed.ncbi.nlm.nih.gov\/23539308\//);
  assert.match(vo2.body[2], /at least 90% of VO2max/);
  assert.equal(guide.faq[0].q, "What are VO2 max intervals?");
  assert.match(guide.faq[0].a, /VO2 max intervals are hard repeats near the effort that elicits VO2max/);
  assert.equal(guide.sources.some((source) => source.url === "https://pubmed.ncbi.nlm.nih.gov/11219499/"), true);
  assert.equal(guide.sources.some((source) => source.url === "https://pubmed.ncbi.nlm.nih.gov/23539308/"), true);
  const markdown = pageMarkdown("guides/interval-training-for-runners");
  assert.match(markdown, /Updated: 2026-12-30/);
  assert.match(markdown, /## What are VO2 max intervals, and how do you run them\?/);
  assert.match(markdown, /### What are VO2 max intervals\?/);
  assert.equal(getSiteRevisions().get("/guides/interval-training-for-runners"), "2026-12-30");
  assert.match(guidePage, /GuidePlanCta/);
});
