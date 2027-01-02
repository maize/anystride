import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const { getSiteRevisions, getAllSitePaths } = load("src/lib/site-urls.ts");
const { getRaceBySlug } = load("src/lib/races.ts");
const { pageMarkdown } = load("src/lib/page-markdown.ts");
const {
  LONDON_MARATHON_2027_COURSE_ANSWER,
  LONDON_MARATHON_2027_DATE_ANSWER,
  LONDON_MARATHON_2027_DAYS_ANSWER,
  LONDON_MARATHON_2027_DESCRIPTION,
  LONDON_MARATHON_2027_PLAN_ANSWER,
  LONDON_MARATHON_2027_TITLE,
  LONDON_MARATHON_2027_TLDR,
  LONDON_MARATHON_2027_WHY,
  isLondonMarathon2027,
  londonMarathon2027Faqs,
  londonMarathon2027SuggestedStarts,
  londonMarathon2027Updated,
} = load("src/lib/london-marathon-2027.ts");
const {
  MEGAN_COOKE_CHOOSE_ANSWER,
  MEGAN_COOKE_CHOOSE_QUESTION,
  MEGAN_COOKE_COVER_ANSWER,
  MEGAN_COOKE_COVER_QUESTION,
  MEGAN_COOKE_DESCRIPTION,
  MEGAN_COOKE_TITLE,
  MEGAN_COOKE_TLDR,
  isMeganCookeProfile,
  meganCookeFaqs,
  meganCookeProfileUpdated,
} = load("src/lib/megan-cooke-profile.ts");
const { VDOT_COACHES } = load("src/data/vdot-coaches.generated.ts");
const { coachingFocusPage } = load("src/lib/coaching-focus.ts");
const { availableCities } = load("src/lib/coaches.ts");
const { citySlug } = load("src/lib/slug.ts");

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

const BANNED = [
  /—/,
  /\bdelve\b/i,
  /\bpivotal\b/i,
  /\btapestry\b/i,
  /\blandscape\b/i,
  /\btestament\b/i,
  /\bunderscore\b/i,
  /\bfoster\b/i,
  /\bgarner\b/i,
  /\binterplay\b/i,
  /\bintricate\b/i,
  /\bcrucial\b/i,
  /\bvibrant\b/i,
  /\benduring\b/i,
  /\bshowcase\b/i,
  /\badditionally\b/i,
  /\bmoreover\b/i,
  /\bfurthermore\b/i,
  /\bseamless\b/i,
  /\beffortless\b/i,
  /\bunlock\b/i,
  /\belevate\b/i,
  /game-changer/i,
  /in today's world/i,
  /\[NEEDS FACT\]/,
];

function words(value) {
  return value.trim().split(/\s+/).filter(Boolean);
}

function assertClean(value) {
  for (const pattern of BANNED) assert.doesNotMatch(value, pattern);
}

async function renderRace(slug) {
  const element = await racePage.default({ params: Promise.resolve({ slug }) });
  return renderToStaticMarkup(element);
}

test("London Marathon 2027 override answers date, course, two-day, and plan questions", async () => {
  assert.equal(isLondonMarathon2027("london-marathon-2027"), true);
  assert.equal(isLondonMarathon2027("boston-marathon-2027"), false);
  assert.equal(londonMarathon2027Updated, "2027-01-02");
  assert.equal(LONDON_MARATHON_2027_TITLE, "London Marathon 2027 Date: April 24 and 25, and Training Plans");
  assertClean(LONDON_MARATHON_2027_TITLE);
  assertClean(LONDON_MARATHON_2027_DESCRIPTION);
  assertClean(LONDON_MARATHON_2027_TLDR);
  assertClean(LONDON_MARATHON_2027_WHY);
  assert.doesNotMatch(LONDON_MARATHON_2027_WHY, /largest mass-participation/);
  assert.ok(words(LONDON_MARATHON_2027_DATE_ANSWER).length <= 40);
  assert.ok(words(LONDON_MARATHON_2027_COURSE_ANSWER).length <= 40);
  assert.ok(words(LONDON_MARATHON_2027_DAYS_ANSWER).length <= 40);
  assert.ok(words(LONDON_MARATHON_2027_PLAN_ANSWER).length <= 40);

  const starts = londonMarathon2027SuggestedStarts();
  assert.equal(starts.weeks, 18);
  assert.equal(starts.saturdayStartIso, "2026-12-19");
  assert.equal(starts.sundayStartIso, "2026-12-20");

  const race = getRaceBySlug("london-marathon-2027");
  assert.equal(race.why, LONDON_MARATHON_2027_WHY);
  assert.equal(race.verification.checkedAt, "2027-01-02");
  assert.equal(
    JSON.stringify(race.faq.map((faq) => [faq.q, faq.a])),
    JSON.stringify(londonMarathon2027Faqs().map((faq) => [faq.q, faq.a])),
  );
  assert.equal(getSiteRevisions().get("/races/london-marathon-2027"), "2027-01-02");
  assert.equal(pageMarkdown("races/london-marathon-2027"), null);

  const html = await renderRace("london-marathon-2027");
  assert.match(html, /<h1[^>]*>London Marathon 2027<\/h1>/);
  assert.equal((html.match(/<h1/g) ?? []).length, 1);
  assert.match(html, /TL;DR/);
  assert.match(html, /When is the London Marathon 2027\?/);
  assert.match(html, /Where does the London Marathon 2027 start and finish\?/);
  assert.match(html, /How do the two days of the London Marathon 2027 work\?/);
  assert.match(html, /What training plan should I use for the London Marathon 2027\?/);
  assert.match(html, /Greenwich\/Blackheath/);
  assert.match(html, /Saturday, December 19, 2026/);
  assert.match(html, /Sunday, December 20, 2026/);
  assert.match(html, /Field not yet verified/);
  assert.match(html, /FAQPage/);
  assert.match(html, /dateModified":"2027-01-02"/);
  for (const faq of londonMarathon2027Faqs()) {
    assert.match(html, new RegExp(faq.a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  for (const href of [
    "/training-plans/marathon",
    "/plans/pfitzinger-18-55",
    "/plans/higdon-marathon-novice-1",
    "/plans/hansons-marathon-method",
    "/guides/how-long-to-train-for-a-race",
    "/guides/marathon-taper",
    "/coaching/focus/marathon",
    "/#plan-finder",
  ]) {
    assert.match(html, new RegExp(`href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  }
  assertClean(html.replace(/<[^>]+>/g, " "));

  const meta = await racePage.generateMetadata({
    params: Promise.resolve({ slug: "london-marathon-2027" }),
  });
  assert.equal(meta.title, LONDON_MARATHON_2027_TITLE);
  assert.equal(meta.description, LONDON_MARATHON_2027_DESCRIPTION);
  assert.equal(meta.alternates.canonical, "/races/london-marathon-2027");

  const boston = await renderRace("boston-marathon-2027");
  assert.doesNotMatch(boston, /data-london-marathon-2027/);
  assert.doesNotMatch(boston, /Where does the London Marathon 2027 start and finish/);
  const tokyo = await renderRace("tokyo-marathon-2027");
  assert.doesNotMatch(tokyo, /data-london-marathon-2027/);
});

test("Megan Cooke profile copy stays scoped and other coach titles stay on the shared template", () => {
  assert.equal(isMeganCookeProfile("coach-megan-cooke"), true);
  assert.equal(isMeganCookeProfile("coach-malindi-elmore"), false);
  assert.equal(isMeganCookeProfile("coach-mark-day"), false);
  assert.equal(meganCookeProfileUpdated, "2027-01-02");
  assert.equal(MEGAN_COOKE_TITLE, "Megan Cooke running coach: online coach in Hillsborough, NC");
  assertClean(MEGAN_COOKE_TITLE);
  assertClean(MEGAN_COOKE_DESCRIPTION);
  assertClean(MEGAN_COOKE_TLDR);
  assert.match(MEGAN_COOKE_TLDR, /Hillsborough, North Carolina/);
  assert.match(MEGAN_COOKE_TLDR, /unclaimed/);
  assert.equal((MEGAN_COOKE_TLDR.match(/unclaimed/gi) ?? []).length, 1);
  assert.ok(words(MEGAN_COOKE_COVER_ANSWER).length <= 40);
  assert.ok(words(MEGAN_COOKE_CHOOSE_ANSWER).length <= 40);
  assert.match(MEGAN_COOKE_COVER_ANSWER, /NGU Coaching/);
  assert.match(MEGAN_COOKE_CHOOSE_ANSWER, /Road Runners Club of America/);
  const faqs = meganCookeFaqs();
  assert.equal(faqs[0].q, MEGAN_COOKE_COVER_QUESTION);
  assert.equal(faqs[0].a, MEGAN_COOKE_COVER_ANSWER);
  assert.equal(faqs[1].q, MEGAN_COOKE_CHOOSE_QUESTION);
  assert.equal(faqs[1].a, MEGAN_COOKE_CHOOSE_ANSWER);
  assert.equal(getSiteRevisions().get("/coaching/coach-megan-cooke"), "2027-01-02");
  assert.equal(getSiteRevisions().has("/coaching/coach-mark-day"), false);
  const megan = VDOT_COACHES.find((coach) => coach.slug === "coach-megan-cooke");
  assert.equal(megan.location, "Hillsborough, North Carolina, United States");
  assert.equal(megan.format, "online");
  assert.equal(megan.verified, false);
  assert.equal(megan.link, "https://www.ngucoaching.com/");
  const markDay = VDOT_COACHES.find((coach) => coach.slug === "coach-mark-day");
  assert.equal(
    markDay.blurb,
    "Mark Day offers online running coaching with a focus on strength training, trail and ultrarunning and marathon.",
  );

  const coachPage = readFileSync(new URL("../src/app/coaching/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(coachPage, /isMeganCookeProfile/);
  assert.match(coachPage, /isMalindiElmoreProfile/);
  assert.match(coachPage, /\$\{coach\.name\} — running coach in \$\{coach\.location\}/);
  for (const href of [
    "/running-coaches/online",
    "/coaching/focus/marathon",
    "/coaching/focus/half-marathon",
    "/guides/strength-training-for-runners",
    "/plans/couch-to-5k",
    "/guides/injury-prevention-for-runners",
    "/training-plans/marathon",
  ]) {
    assert.match(coachPage, new RegExp(href.replaceAll("/", "\\/")));
  }
  assert.match(coachPage, /FAQPage/);

  const paths = new Set(getAllSitePaths());
  for (const href of [
    "/training-plans/marathon",
    "/plans/pfitzinger-18-55",
    "/plans/higdon-marathon-novice-1",
    "/plans/hansons-marathon-method",
    "/guides/how-long-to-train-for-a-race",
    "/guides/marathon-taper",
    "/guides/strength-training-for-runners",
    "/plans/couch-to-5k",
    "/guides/injury-prevention-for-runners",
  ]) {
    assert.ok(paths.has(href), href);
  }
  assert.ok(coachingFocusPage("marathon"));
  assert.ok(coachingFocusPage("half-marathon"));
  assert.ok(availableCities().some((city) => citySlug(city) === "online"));
});
