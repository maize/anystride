import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const { pageMarkdown, markdownPaths, llmsFullText } = load("src/lib/page-markdown.ts");
const { llmsText } = load("src/app/llms.txt/route.ts");
const { productOneLiner } = load("src/lib/public-product.ts");
const { runningCoachCityTitle, runningCoachCityFinderAnswer } = load("src/lib/running-coach-city.ts");
const { alternativeBuyerAnswers, vdotVersusFinalSurgeAnswer, comparisonChecked, alternativesIndexChecked } = load("src/lib/coaching-comparisons.ts");
const { getAllGuides, getGuideBySlug } = load("src/lib/guides.ts");
const { getAllSitePaths } = load("src/lib/site-urls.ts");
const { getAllPlans, getPlanBySlug } = load("src/lib/plans.ts");

const ONE_LINER = "Anystride is a running platform with free training plans and a coach directory for runners, and training and storefront tools for independent running coaches.";

function words(value) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

test("product sentence is the published one-liner", () => {
  assert.equal(productOneLiner, ONE_LINER);
  assert.match(llmsText(), new RegExp(`> ${ONE_LINER}`));
  assert.match(readFileSync(new URL("../README.md", import.meta.url), "utf8"), new RegExp(`^${ONE_LINER}\\n`));
});

test("markdown mirrors cover the public set and reject unknown paths", () => {
  const paths = markdownPaths();
  assert.equal(paths[0], "/");
  assert.equal(paths.filter((path) => path.startsWith("/plans/")).length, getAllPlans().length);
  assert.equal(paths.filter((path) => path.startsWith("/guides/")).length, getAllGuides().length);
  assert.equal(pageMarkdown("nonexistent"), null);
  assert.equal(pageMarkdown("plans/not-a-plan"), null);
  const home = pageMarkdown("index");
  assert.match(home, /^# Training plans and coaching for runners\.\n\nCanonical: https:\/\/anystride\.com\/\n\nUpdated: 2026-11-05\n/);
  const plan = pageMarkdown("plans/pfitzinger-18-55");
  assert.match(plan, /^# Pfitz 18\/55 Marathon Plan\n\nCanonical: https:\/\/anystride\.com\/plans\/pfitzinger-18-55\n/);
  assert.match(plan, /https:\/\/anystride\.com\/calculator/);
  assert.doesNotMatch(plan, /\]\(\//);
  assert.match(llmsFullText(), /# Pfitz 18\/55 Marathon Plan/);
  assert.match(llmsFullText(), /# How Many Rest Days Per Week Do Runners Need\?/);
});

test("llms.txt lists every guide, markdown mirrors, and the published limit", () => {
  const text = llmsText();
  assert.match(text, /## Running guides\n/);
  assert.match(text, /Not for: runners who need direct Garmin or COROS workout delivery today; coaches who need recurring subscriptions or waivers in-platform\./);
  for (const path of ["/guides/rest-days-for-runners", "/alternatives", "/alternatives/final-surge", "/alternatives/vdot-coach", "/pricing", "/plans/couch-to-5k"]) {
    assert.match(text, new RegExp(`markdown: https://anystride\\.com${path === "/" ? "/index" : path}\\.md`));
  }
  assert.equal(getAllSitePaths().some((path) => path.endsWith(".md")), false);
  assert.match(text, /https:\/\/anystride\.com\/training-plans\/marathon/);
  assert.match(text, /https:\/\/anystride\.com\/training-plans\/half-marathon/);
  assert.match(text, /Full marathon schedules are not hosted here/);
  assert.doesNotMatch(llmsFullText(), /# Free marathon training plans and programs/);
});

test("city titles stay within 60 characters and answers use the directory count", () => {
  const title = runningCoachCityTitle("San Francisco");
  assert.equal(title, "Running coach in San Francisco: local and online coaches");
  assert.ok(title.length <= 60);
  assert.equal(runningCoachCityTitle("Online"), "Running coaches online");
  assert.equal(runningCoachCityTitle("X".repeat(40)), "Running coaches in XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX");
  const [count, disclaimer] = runningCoachCityFinderAnswer("San Francisco", [
    { format: "in-person" },
    { format: "online" },
    { format: "hybrid" },
  ]);
  assert.equal(count, "This directory lists 3 running coaches in San Francisco: 1 in person, 1 online and 1 hybrid.");
  assert.match(disclaimer, /unclaimed listing is not an endorsement/);
});

test("comparison answers name the competitor first and keep the price check date", () => {
  for (const answer of Object.values(alternativeBuyerAnswers)) {
    const count = words(answer.answer);
    assert.ok(count >= 70 && count <= 130, `${answer.question} is ${count} words`);
    assert.match(answer.answer, /We do not claim that Anystride is cheaper overall\./);
  }
  assert.match(alternativeBuyerAnswers["final-surge"].answer, /^Final Surge is the better fit/);
  assert.match(alternativeBuyerAnswers["vdot-coach"].answer, /^V\.O2 is the better fit/);
  const verdict = vdotVersusFinalSurgeAnswer();
  assert.ok(words(verdict) >= 70 && words(verdict) <= 130, `verdict is ${words(verdict)} words`);
  assert.match(verdict, /\$29\.99/);
  assert.match(verdict, /\$39/);
  assert.match(verdict, /\$19/);
  assert.equal(comparisonChecked, "2026-11-30");
  assert.equal(alternativesIndexChecked, "2026-11-05");
});

test("rest-day guide leads with the NHS fact and base-building copy is unchanged", () => {
  const guide = getGuideBySlug("rest-days-for-runners");
  assert.equal(guide.sections[0].heading, "How many days should you wait between runs?");
  assert.match(guide.sections[0].body[0], /NHS Couch to 5K plan has beginners running 3 times a week, with rest days in between/);
  assert.equal(guide.sources[0].url, "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/");
  assert.equal(guide.updated, "2026-12-31");
  assert.ok(guide.tldr);
  assert.match(guide.tldr, /NHS Couch to 5K plan/);
  assert.equal(guide.sections[1].heading, "When should runners take rest days during the week?");
  assert.equal(getPlanBySlug("base-building-4-week").name, "Base Building (4 Weeks)");
});
