import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const { getGuideBySlug } = load("src/lib/guides.ts");
const { getSiteRevisions } = load("src/lib/site-urls.ts");
const { pageMarkdown } = load("src/lib/page-markdown.ts");
const {
  SAN_FRANCISCO_COACH_DESCRIPTION,
  SAN_FRANCISCO_COACH_TLDR,
  SAN_FRANCISCO_MARATHON_ANSWER,
  SAN_FRANCISCO_MARATHON_QUESTION,
  runningCoachCityDescription,
  runningCoachCityPageUpdatedFor,
  sanFranciscoCoachFaqs,
  sanFranciscoMarathonCoachNotes,
} = load("src/lib/running-coach-city.ts");
const guidePage = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");
const cityPage = readFileSync(new URL("../src/app/running-coaches/[city]/page.tsx", import.meta.url), "utf8");

function words(value) {
  return value.trim().split(/\s+/).filter(Boolean);
}

test("rest-day guide answers how many rest days with NHS sources and keeps the CTA", () => {
  const guide = getGuideBySlug("rest-days-for-runners");
  assert.equal(guide.updated, "2026-12-31");
  assert.equal(guide.title, "How Many Rest Days Per Week Do Runners Need?");
  assert.doesNotMatch(guide.description, /—/);
  assert.match(guide.tldr, /NHS Couch to 5K plan/);
  assert.match(guide.tldr, /https:\/\/www.nhs.uk\/better-health\/get-active\/get-running-with-couch-to-5k\/couch-to-5k-running-plan\//);
  assert.match(guide.intro[0], /There is no single number of rest days for every runner/);
  assert.equal(guide.sections[0].heading, "How many days should you wait between runs?");
  const weekly = guide.sections.find((section) => section.heading === "When should runners take rest days during the week?");
  assert.ok(weekly);
  assert.ok(words(weekly.body[0]).length <= 40);
  assert.match(weekly.body[0], /Take a rest day between runs if you are starting out/);
  assert.match(weekly.body[0], /https:\/\/www.nhs.uk\/better-health\/get-active\/get-running-with-couch-to-5k\/couch-to-5k-running-plan\//);
  assert.equal(guide.faq[0].q, "How many rest days per week do runners need?");
  assert.equal(guide.faq[1].q, "When should runners take rest days during the week?");
  assert.match(guide.faq[1].a, /Take a rest day between runs if you are starting out/);
  const body = JSON.stringify(guide);
  for (const href of [
    "/guides/post-marathon-recovery",
    "/guides/injury-prevention-for-runners",
    "/coaching/focus/beginners",
    "/plans/couch-to-5k",
  ]) {
    assert.match(body, new RegExp(href.replaceAll("/", "\\/")));
  }
  const markdown = pageMarkdown("guides/rest-days-for-runners");
  assert.match(markdown, /Updated: 2026-12-31/);
  assert.match(markdown, /## When should runners take rest days during the week\?/);
  assert.match(markdown, /### When should runners take rest days during the week\?/);
  assert.equal(getSiteRevisions().get("/guides/rest-days-for-runners"), "2026-12-31");
  assert.match(guidePage, /GuidePlanCta/);
  assert.match(guidePage, /renderGuideText\(guide\.tldr\)/);
});

test("San Francisco coach copy stays scoped and other city descriptions stay unchanged", () => {
  assert.equal(runningCoachCityPageUpdatedFor("San Francisco"), "2026-12-31");
  assert.equal(runningCoachCityPageUpdatedFor("Boston"), "2026-11-30");
  assert.equal(runningCoachCityPageUpdatedFor("Online"), "2026-11-30");
  assert.equal(runningCoachCityDescription("San Francisco"), SAN_FRANCISCO_COACH_DESCRIPTION);
  assert.doesNotMatch(SAN_FRANCISCO_COACH_DESCRIPTION, /—/);
  assert.match(SAN_FRANCISCO_COACH_DESCRIPTION, /Bay Area/);
  assert.match(SAN_FRANCISCO_COACH_DESCRIPTION, /marathon coaches/);
  assert.equal(
    runningCoachCityDescription("Boston"),
    "Find running coaches in Boston — browse profiles by focus and format, then connect with the coach directly. Free, community-built directory.",
  );
  assert.ok(words(SAN_FRANCISCO_MARATHON_ANSWER).length <= 40);
  assert.match(SAN_FRANCISCO_MARATHON_ANSWER, /Road Runners Club of America/);
  const faqs = sanFranciscoCoachFaqs();
  assert.equal(faqs[0].q, SAN_FRANCISCO_MARATHON_QUESTION);
  assert.equal(faqs[0].a, SAN_FRANCISCO_MARATHON_ANSWER);
  assert.match(SAN_FRANCISCO_COACH_TLDR, /unclaimed/);
  const notes = sanFranciscoMarathonCoachNotes([
    {
      name: "Miles Bennett-Smith",
      location: "San Francisco, CA",
      format: "online",
      focus: ["marathon"],
      blurb: "San Francisco coach for competitive runners looking to improve from the 5K to the marathon.",
      verified: false,
    },
  ]);
  assert.match(notes[0], /unclaimed listing/);
  assert.match(notes[0], /Recorded focus includes marathon/);
  assert.equal(getSiteRevisions().get("/running-coaches/san-francisco"), "2026-12-31");
  assert.equal(getSiteRevisions().has("/running-coaches/boston"), false);
  assert.match(cityPage, /isSanFrancisco/);
  assert.match(cityPage, /\/run-clubs\/san-francisco/);
  assert.match(cityPage, /\/coaching\/focus\/marathon/);
  assert.match(cityPage, /\/running-coaches\/online/);
  assert.match(cityPage, /\/training-plans\/marathon/);
  assert.match(cityPage, /FAQPage/);
  assert.match(cityPage, /Unclaimed|unclaimed/);
});
