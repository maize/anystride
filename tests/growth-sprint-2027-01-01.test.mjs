import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const { getGuideBySlug } = load("src/lib/guides.ts");
const { getSiteRevisions } = load("src/lib/site-urls.ts");
const { pageMarkdown } = load("src/lib/page-markdown.ts");
const {
  MALINDI_ELMORE_CONTACT_ANSWER,
  MALINDI_ELMORE_CONTACT_QUESTION,
  MALINDI_ELMORE_COVER_ANSWER,
  MALINDI_ELMORE_COVER_QUESTION,
  MALINDI_ELMORE_DESCRIPTION,
  MALINDI_ELMORE_TITLE,
  MALINDI_ELMORE_TLDR,
  isMalindiElmoreProfile,
  malindiElmoreFaqs,
  malindiElmoreProfileUpdated,
} = load("src/lib/malindi-elmore-profile.ts");
const { VDOT_COACHES } = load("src/data/vdot-coaches.generated.ts");
const coachPage = readFileSync(new URL("../src/app/coaching/[slug]/page.tsx", import.meta.url), "utf8");
const guidePage = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");

function words(value) {
  return value.trim().split(/\s+/).filter(Boolean);
}

test("Malindi Elmore profile copy stays scoped and other coach titles stay on the shared template", () => {
  assert.equal(isMalindiElmoreProfile("coach-malindi-elmore"), true);
  assert.equal(isMalindiElmoreProfile("coach-mark-day"), false);
  assert.equal(malindiElmoreProfileUpdated, "2027-01-01");
  assert.equal(MALINDI_ELMORE_TITLE, "Malindi Elmore coaching: online running coach in Kelowna, BC");
  assert.doesNotMatch(MALINDI_ELMORE_TITLE, /—/);
  assert.doesNotMatch(MALINDI_ELMORE_DESCRIPTION, /—/);
  assert.match(MALINDI_ELMORE_TLDR, /Kelowna, BC, Canada/);
  assert.match(MALINDI_ELMORE_TLDR, /unclaimed/);
  assert.ok(words(MALINDI_ELMORE_COVER_ANSWER).length <= 40);
  assert.ok(words(MALINDI_ELMORE_CONTACT_ANSWER).length <= 40);
  assert.match(MALINDI_ELMORE_COVER_ANSWER, /Road Runners Club of America/);
  const faqs = malindiElmoreFaqs();
  assert.equal(faqs[0].q, MALINDI_ELMORE_COVER_QUESTION);
  assert.equal(faqs[0].a, MALINDI_ELMORE_COVER_ANSWER);
  assert.equal(faqs[1].q, MALINDI_ELMORE_CONTACT_QUESTION);
  assert.equal(faqs[1].a, MALINDI_ELMORE_CONTACT_ANSWER);
  assert.match(faqs[2].a, /unclaimed/);
  assert.equal(getSiteRevisions().get("/coaching/coach-malindi-elmore"), "2027-01-01");
  assert.equal(getSiteRevisions().has("/coaching/coach-mark-day"), false);
  const markDay = VDOT_COACHES.find((coach) => coach.slug === "coach-mark-day");
  assert.equal(markDay.blurb, "Mark Day offers online running coaching with a focus on strength training, trail and ultrarunning and marathon.");
  assert.match(coachPage, /isMalindiElmoreProfile/);
  assert.match(coachPage, /\$\{coach\.name\} — running coach in \$\{coach\.location\}/);
  assert.match(coachPage, /\/training-plans\/marathon/);
  assert.match(coachPage, /\/coaching\/focus\/marathon/);
  assert.match(coachPage, /\/guides\/strength-training-for-runners/);
  assert.match(coachPage, /\/running-coaches\/online/);
  assert.match(coachPage, /\/plans\/couch-to-5k/);
  assert.match(coachPage, /\/guides\/injury-prevention-for-runners/);
  assert.match(coachPage, /FAQPage/);
  assert.match(coachPage, /unclaimed/);
});

test("injury prevention guide answers prevention and daily-running questions with sources", () => {
  const guide = getGuideBySlug("injury-prevention-for-runners");
  assert.equal(guide.updated, "2027-01-01");
  assert.equal(guide.title, "How to Prevent Running Injuries: Load, Rest and Strength");
  assert.equal(guide.heading, "How to prevent running injuries");
  assert.doesNotMatch(guide.title, /—/);
  assert.doesNotMatch(guide.description, /—|--/);
  assert.match(guide.tldr, /NHS Inform/);
  assert.match(guide.tldr, /https:\/\/www.nhsinform.scot\/illnesses-and-conditions\/muscle-bone-and-joints\/how-to-reduce-your-risk-of-injury-from-exercise-or-physical-activity\//);
  assert.equal(guide.sections[0].heading, "How can runners prevent running injuries?");
  assert.equal(guide.sections[1].heading, "Can I run every day without getting injured?");
  assert.ok(words(guide.sections[0].body[0]).length <= 40);
  assert.ok(words(guide.sections[1].body[0]).length <= 40);
  assert.match(guide.sections[0].body[0], /10%/);
  assert.match(guide.sections[1].body[0], /at least one rest day per week/);
  assert.equal(guide.faq[0].q, "How can runners prevent running injuries?");
  assert.equal(guide.faq[1].q, "Can I run every day without getting injured?");
  const body = JSON.stringify(guide);
  assert.doesNotMatch(body, /60 to 90 seconds/);
  assert.doesNotMatch(body, /20 to 30 minutes/);
  assert.doesNotMatch(body, /two to five days/);
  assert.doesNotMatch(body, /—/);
  assert.doesNotMatch(body.replace(/https?:\/\/[^"\\]+/g, ""), /--/);
  assert.match(body, /300 to 500 miles/);
  assert.match(body, /7 to 9 hours/);
  assert.match(body, /2 resistance training sessions/);
  for (const href of [
    "/guides/rest-days-for-runners",
    "/guides/strength-training-for-runners",
    "/guides/post-marathon-recovery",
    "/coaching/focus/beginners",
  ]) {
    assert.match(body, new RegExp(href.replaceAll("/", "\\/")));
  }
  const markdown = pageMarkdown("guides/injury-prevention-for-runners");
  assert.match(markdown, /^# How to prevent running injuries\n/);
  assert.match(markdown, /Updated: 2027-01-01/);
  assert.match(markdown, /## How can runners prevent running injuries\?/);
  assert.match(markdown, /### Can I run every day without getting injured\?/);
  assert.equal(getSiteRevisions().get("/guides/injury-prevention-for-runners"), "2027-01-01");
  assert.match(guidePage, /GuidePlanCta/);
  assert.match(guidePage, /Not independently reviewed by a named clinician or sports dietitian/);
  assert.match(guidePage, /guide\.heading \?\? guide\.title/);
});
