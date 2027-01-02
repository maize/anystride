import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const {
  formatCivilDate,
  getRaceTrainingBlock,
  inlineText,
  trainingStartDate,
} = load("src/lib/race-training-block.ts");
const { RACE_TRAINING_BLOCKS } = load("src/data/race-training-blocks.ts");
const { getAllPlans, getPlanBySlug } = load("src/lib/plans.ts");
const { getAllRaces, getRaceBySlug } = load("src/lib/races.ts");
const { LEVEL_LABELS } = load("src/data/types.ts");
const { getAllSitePaths } = load("src/lib/site-urls.ts");
const { markdownPaths, pageMarkdown } = load("src/lib/page-markdown.ts");

function Link({ href, children, ...props }) {
  return React.createElement("a", { href, ...props }, children);
}

const racePage = load("src/app/races/[slug]/page.tsx", {
  "next/link": { __esModule: true, default: Link },
  "next/navigation": {
    notFound() {
      throw new Error("NEXT_NOT_FOUND");
    },
  },
});

const ANSWER =
  "The 2027 Boston Marathon is on Monday, April 19, 2027, according to the B.A.A. (as of December 13, 2026). An 18-week marathon plan starts the week of December 14, 2026, so race day comes right after week 18.";

const BANNED = [
  /—/,
  /\bseamless\b/i,
  /\bpowerful\b/i,
  /\brobust\b/i,
  /\bunlock\b/i,
  /\bharness\b/i,
  /\bdelve\b/i,
  /game-changer/i,
  /let's dive in/i,
  /it's important to note/i,
  /whether you're a/i,
  /\[NEEDS FACT\]/,
];

function words(value) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function blockText(block) {
  return [
    block.question,
    block.answer,
    inlineText(block.intro),
    block.plansHeading,
    ...block.rows.flatMap((row) => [row.label, row.level, row.schedule, row.fit]),
    inlineText(block.compare),
    block.coachHeading,
    inlineText(block.coach),
    inlineText(block.source),
  ].join("\n");
}

async function renderRace(slug) {
  const element = await racePage.default({ params: Promise.resolve({ slug }) });
  return renderToStaticMarkup(element);
}

test("training start dates are computed from the race date and plan length", () => {
  const race = getRaceBySlug("boston-marathon-2027");
  assert.equal(race.date, "2027-04-19");
  assert.equal(trainingStartDate(race.date, 18), "2026-12-14");
  assert.equal(formatCivilDate("2027-04-19", true), "Monday, April 19, 2027");
  assert.equal(formatCivilDate("2026-12-14", false), "December 14, 2026");
  assert.equal(formatCivilDate("2026-12-13", false), "December 13, 2026");

  const block = getRaceTrainingBlock("boston-marathon-2027");
  assert.ok(block);
  assert.equal(block.answer, ANSWER);
  assert.ok(words(block.answer) <= 40, `${words(block.answer)} words`);
  assert.match(block.answer, /^The 2027 Boston Marathon is on Monday, April 19, 2027/);
});

test("boston plan rows match the plan cards", () => {
  const marathon = getAllPlans().filter((plan) => plan.distance === "marathon");
  assert.deepEqual(
    [...marathon.map((plan) => plan.slug)].sort(),
    ["hansons-marathon-method", "higdon-marathon-novice-1", "pfitzinger-18-55"],
  );
  assert.ok(marathon.every((plan) => plan.durationWeeks === 18));

  const higdon = getPlanBySlug("higdon-marathon-novice-1");
  const hansons = getPlanBySlug("hansons-marathon-method");
  const pfitz = getPlanBySlug("pfitzinger-18-55");
  assert.match(higdon.summary, /Finish-focused, no speedwork/);
  assert.match(higdon.summary, /long runs marching up to 20 miles/);
  assert.match(hansons.summary, /goal-pace tempo runs/);
  assert.match(hansons.summary, /16-mile long run cap/);
  assert.equal(pfitz.weeklyVolume.peak, 55);
  assert.match(pfitz.summary, /55 miles \(89 km\)/);

  const block = getRaceTrainingBlock("boston-marathon-2027");
  assert.deepEqual(
    JSON.parse(JSON.stringify(block.rows)),
    [
      {
        href: "/plans/higdon-marathon-novice-1",
        label: "Hal Higdon Marathon Novice 1",
        level: "Beginner",
        schedule: "18 weeks, 4 days a week",
        fit: "want a finish-focused plan with no speedwork and long runs up to 20 miles",
      },
      {
        href: "/plans/hansons-marathon-method",
        label: "Hansons Marathon Method",
        level: "Intermediate",
        schedule: "18 weeks, 6 days a week",
        fit: "can run often and want goal-pace tempo runs with a 16-mile long run cap",
      },
      {
        href: "/plans/pfitzinger-18-55",
        label: "Pfitzinger 18/55",
        level: "Advanced",
        schedule: "18 weeks, 5 days a week",
        fit: "already run solid mileage and want a plan peaking at 55 miles (89 km) a week",
      },
    ],
  );
  for (const row of block.rows) {
    const plan = getPlanBySlug(row.href.slice("/plans/".length));
    assert.equal(LEVEL_LABELS[plan.level], row.level);
    assert.equal(`${plan.durationWeeks} weeks, ${plan.daysPerWeek} days a week`, row.schedule);
  }
});

test("boston training copy links existing pages and avoids banned wording", () => {
  const block = getRaceTrainingBlock("boston-marathon-2027");
  assert.equal(block.question, "When should you start training for the 2027 Boston Marathon?");
  assert.equal(
    inlineText(block.intro),
    "All three marathon plans on Anystride run 18 weeks. Pick by how many days you can run and how much mileage you already handle. Not sure? The plan finder matches you in a few questions.",
  );
  assert.equal(inlineText(block.compare), "Deciding between the last two? Read Pfitz 18/55 vs Hansons.");
  assert.equal(block.plansHeading, "Marathon plans that fit Boston 2027");
  assert.deepEqual([...block.columns], ["Plan", "Level", "Weeks and days", "Best if you"]);
  assert.equal(block.coachHeading, "Want a coach for Boston?");
  assert.equal(
    inlineText(block.coach),
    "Browse running coaches in Boston or the full coach directory if you would rather have someone adjust the plan to you.",
  );
  assert.equal(
    inlineText(block.source),
    "Race date source: B.A.A., 131st Boston Marathon, checked December 13, 2026. Anystride is independent and not affiliated with the B.A.A. or the plan authors.",
  );

  const links = [
    ...block.intro,
    ...block.rows.map((row) => ({ href: row.href, label: row.label })),
    ...block.compare,
    ...block.coach,
    ...block.source,
  ].filter((part) => typeof part !== "string");
  const labels = links.map((link) => link.label);
  assert.equal(new Set(labels).size, labels.length);
  assert.deepEqual(
    links.map((link) => [link.label, link.href]),
    [
      ["plan finder", "/#plan-finder"],
      ["Hal Higdon Marathon Novice 1", "/plans/higdon-marathon-novice-1"],
      ["Hansons Marathon Method", "/plans/hansons-marathon-method"],
      ["Pfitzinger 18/55", "/plans/pfitzinger-18-55"],
      ["Pfitz 18/55 vs Hansons", "/compare/pfitz-18-55-vs-hansons"],
      ["running coaches in Boston", "/running-coaches/boston"],
      ["coach directory", "/coaches"],
      [
        "B.A.A., 131st Boston Marathon",
        "https://www.baa.org/news/registration-updates-and-information-announced-for-2027-boston-marathon-presented-by-bank-of-america/",
      ],
    ],
  );

  const paths = new Set(getAllSitePaths());
  for (const link of links) {
    if (!link.href.startsWith("/")) continue;
    const path = link.href.split("#")[0] || "/";
    assert.ok(paths.has(path), link.href);
  }
  assert.match(readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8"), /id="plan-finder"/);

  const visible = blockText(block);
  for (const pattern of BANNED) assert.doesNotMatch(visible, pattern);
  assert.equal(markdownPaths().some((path) => path.startsWith("/races/")), false);
  assert.equal(pageMarkdown("races/boston-marathon-2027"), null);
});

test("only boston-marathon-2027 renders a training block", async () => {
  assert.deepEqual(Object.keys(RACE_TRAINING_BLOCKS), ["boston-marathon-2027"]);
  assert.equal(getRaceTrainingBlock("london-marathon-2027"), undefined);
  assert.equal(getRaceTrainingBlock("boston-marathon-2026"), undefined);

  for (const race of getAllRaces()) {
    const html = await renderRace(race.slug);
    assert.match(html, new RegExp(`<h1[^>]*>${race.name}</h1>`));
    assert.match(html, new RegExp(race.why.split("—")[0].trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    if (race.slug === "boston-marathon-2027") {
      assert.match(html, /data-race-training="boston-marathon-2027"/);
      assert.match(html, /When should you start training for the 2027 Boston Marathon\?/);
      assert.match(html, /Monday, April 19, 2027/);
      assert.match(html, /week of December 14, 2026/);
      assert.match(html, /href="\/plans\/pfitzinger-18-55"/);
      assert.match(html, /href="\/running-coaches\/boston"/);
      assert.match(html, /href="\/#plan-finder"/);
      assert.match(html, /href="\/racers\/amos-kipruto"/);
      assert.match(html, /href="\/racers\/john-korir"/);
      assert.match(html, /dateTime="2026-10-14"/);
      assert.match(html, /October 14, 2026/);
    } else {
      assert.equal(html.includes("data-race-training"), false, race.slug);
      assert.equal(html.includes("When should you start training"), false, race.slug);
      assert.equal(html.includes("Marathon plans that fit"), false, race.slug);
      assert.equal(html.includes("Want a coach for"), false, race.slug);
    }
  }

  const london = await renderRace("london-marathon-2027");
  assert.match(london, /When is the London Marathon 2027\?/);
  assert.doesNotMatch(london, /December 14, 2026/);
  assert.match(london, /data-london-marathon-2027="article"/);

  const boston2026 = await renderRace("boston-marathon-2026");
  assert.match(boston2026, /Selected results/);
  assert.match(boston2026, /2:01:52/);
  assert.doesNotMatch(boston2026, /December 14, 2026/);
});

test("boston race metadata and summary stay on the race record", async () => {
  const race = getRaceBySlug("boston-marathon-2027");
  const meta = await racePage.generateMetadata({ params: Promise.resolve({ slug: race.slug }) });
  assert.equal(meta.title, race.name);
  assert.equal(meta.description, race.why);
  assert.equal(meta.description, "The 131st Boston Marathon returns on Patriots' Day — the 26.2-mile journey from Hopkinton to Boylston Street. No elite field yet, but Chicago champion Amos Kipruto and reigning Boston titleholder John Korir headline the likely men's contenders.");
  assert.equal(race.verification.checkedAt, "2026-10-14");
  assert.equal(race.verification.state, "review-needed");
});
