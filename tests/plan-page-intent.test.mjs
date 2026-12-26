import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./support/load-module.mjs";

const { getAllPlans, getPlanBySlug } = load("src/lib/plans.ts");
const { getGuideBySlug } = load("src/lib/guides.ts");
const { planPageMetadata } = load("src/lib/plan-page-metadata.ts");
const { pageMarkdown } = load("src/lib/page-markdown.ts");
const { planPageCopy, planPageHeading, planPageFaqs, faqPageSchema, faqPlainText, planWebPageSchema, planHowToSchema } = load("src/lib/plan-page-intent.ts");

const plans = getAllPlans();
const priority = [
  "pfitzinger-18-55",
  "higdon-marathon-novice-1",
  "higdon-half-novice-1",
  "higdon-half-intermediate-1",
  "higdon-10k-intermediate",
  "higdon-5k-intermediate",
  "hansons-marathon-method",
  "bridge-to-10k",
  "couch-to-5k",
];

const headings = {
  "pfitzinger-18-55": "Pfitz 18/55 Marathon Plan",
  "higdon-marathon-novice-1": "Hal Higdon Marathon Novice 1 Plan",
  "higdon-half-novice-1": "Hal Higdon Half Marathon Novice 1 Plan",
  "higdon-half-intermediate-1": "Hal Higdon Half Marathon Intermediate 1 Plan",
  "higdon-10k-intermediate": "Hal Higdon 10K Intermediate Plan",
  "higdon-5k-intermediate": "Hal Higdon 5K Intermediate Plan",
  "hansons-marathon-method": "Hansons Marathon Method Plan",
  "bridge-to-10k": "Bridge to 10K Plan",
  "couch-to-5k": "Couch to 5K Plan",
};

const higdonRemainder = [
  "higdon-half-novice-1",
  "higdon-half-intermediate-1",
  "higdon-10k-intermediate",
  "higdon-5k-intermediate",
];

function textOf(copy) {
  const chunks = [
    copy.heading,
    faqPlainText(copy.affiliation),
    ...copy.sections.flatMap((section) => [
      section.heading,
      faqPlainText(section.answer),
      ...(section.details ?? []).flatMap((detail) => [detail.heading, faqPlainText(detail.answer)]),
      section.sources ? faqPlainText(section.sources) : "",
    ]),
    copy.structure ? faqPlainText(copy.structure.answer) : "",
    copy.schedule?.intro ?? "",
    copy.crossLink ? faqPlainText(copy.crossLink) : "",
    ...copy.faqs.flatMap((faq) => [faq.question, faqPlainText(faq.answer)]),
  ];
  return chunks.join("\n");
}

function linksOf(parts, found = []) {
  for (const part of parts) {
    if (part && typeof part === "object" && part.href) found.push(part);
  }
  return found;
}

function allLinks(copy) {
  const found = [];
  linksOf(copy.affiliation, found);
  for (const section of copy.sections) {
    linksOf(section.answer, found);
    for (const detail of section.details ?? []) linksOf(detail.answer, found);
    if (section.sources) linksOf(section.sources, found);
  }
  if (copy.structure) linksOf(copy.structure.answer, found);
  if (copy.crossLink) linksOf(copy.crossLink, found);
  for (const faq of copy.faqs) linksOf(faq.answer, found);
  return found;
}

test("remaining Higdon plan pages use the searched phrase once, without an em dash", () => {
  const detail = readFileSync(new URL("../src/components/PlanDetail.tsx", import.meta.url), "utf8");
  assert.equal(detail.match(/<h1\b/g).length, 1);
  const questions = {
    "higdon-half-novice-1": "Hal Higdon Half Marathon Novice 1",
    "higdon-half-intermediate-1": "Hal Higdon Half Marathon Intermediate 1",
    "higdon-10k-intermediate": "Hal Higdon 10K Intermediate",
    "higdon-5k-intermediate": "Hal Higdon 5K Intermediate",
  };
  for (const slug of higdonRemainder) {
    const plan = getPlanBySlug(slug);
    const copy = planPageCopy(plan);
    const meta = planPageMetadata(plan);
    const name = questions[slug];
    assert.ok(meta.title.length <= 60, `${slug} title is ${meta.title.length}: ${meta.title}`);
    assert.match(meta.title, new RegExp(`${plan.durationWeeks}-Week`));
    assert.ok(meta.description.length <= 155, `${slug} description is ${meta.description.length}`);
    assert.match(meta.description, new RegExp(`^${name} overview:`));
    assert.equal(copy.heading, headings[slug]);
    assert.equal(copy.heading.includes("—"), false);
    const markdown = pageMarkdown(`plans/${slug}`);
    const h1s = markdown.split("\n").filter((line) => line.startsWith("# "));
    assert.deepEqual(h1s, [`# ${headings[slug]}`]);
    assert.match(markdown, new RegExp(`^# ${headings[slug].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\n`));
    const h2s = [
      ...copy.sections.map((section) => section.heading),
      copy.structure.heading,
    ];
    assert.ok(h2s.includes(`Who is the ${name} plan for?`), slug);
    for (const heading of h2s) assert.equal(heading.includes("—"), false, heading);
    for (const faq of copy.faqs) assert.equal(faq.question.includes("—"), false, faq.question);
    const visible = copy.faqs.map((faq) => faq.question);
    const schema = faqPageSchema(planPageFaqs(copy));
    assert.deepEqual(schema.mainEntity.map((entity) => entity.name), visible);
    schema.mainEntity.forEach((entity, index) => {
      assert.equal(entity.acceptedAnswer.text, faqPlainText(copy.faqs[index].answer));
    });
    assert.equal(plan.pageOverrides.updated, "2026-12-14");
    assert.match(markdown, /Updated: 2026-12-14/);
  }

  const half = planPageCopy(getPlanBySlug("higdon-half-novice-1"));
  assert.equal(faqPlainText(half.crossLink), "Training for the full 26.2 instead? See the Hal Higdon Marathon Novice 1 plan.");
  assert.equal(half.crossLink[1].href, "/plans/higdon-marathon-novice-1");
  assert.equal(half.crossLink[1].label, "Hal Higdon Marathon Novice 1");
  assert.match(pageMarkdown("plans/higdon-half-novice-1"), /\[Hal Higdon Marathon Novice 1\]\(https:\/\/anystride\.com\/plans\/higdon-marathon-novice-1\)/);
  const marathon = planPageCopy(getPlanBySlug("higdon-marathon-novice-1"));
  assert.equal(marathon.crossLink, undefined);
  assert.equal(marathon.heading, "Hal Higdon Marathon Novice 1 Plan");
  assert.equal(planPageMetadata(getPlanBySlug("higdon-marathon-novice-1")).title, "Hal Higdon Marathon Novice 1: Beginner Overview");
  for (const slug of ["higdon-half-intermediate-1", "higdon-10k-intermediate", "higdon-5k-intermediate"]) {
    assert.equal(planPageCopy(getPlanBySlug(slug)).crossLink, undefined);
  }
});

test("priority plan pages use the searched phrase as the only H1 source", () => {
  for (const slug of priority) {
    const plan = getPlanBySlug(slug);
    assert.equal(planPageHeading(plan), headings[slug]);
    assert.equal(planPageCopy(plan).heading, headings[slug]);
    assert.notEqual(headings[slug], plan.name);
  }
  for (const plan of plans) {
    if (priority.includes(plan.slug) || plan.slug === "base-building-4-week") continue;
    assert.equal(planPageHeading(plan), plan.name);
  }
  const base = getPlanBySlug("base-building-4-week");
  assert.equal(planPageHeading(base), "4-Week Base Building Running Plan");
  assert.equal(planPageCopy(base).heading, "4-Week Base Building Running Plan");
  assert.equal(base.name, "Base Building (4 Weeks)");
});

test("search-intent copy does not change titles or meta descriptions", () => {
  for (const plan of plans) {
    const meta = planPageMetadata(plan);
    assert.equal(typeof meta.title, "string");
    assert.equal(typeof meta.description, "string");
    assert.ok(!meta.title.includes(planPageCopy(plan).faqs[0].question));
  }
});

test("every plan page has question headings, a direct answer, and 4 to 6 FAQs", () => {
  for (const plan of plans) {
    const copy = planPageCopy(plan);
    const expectedIds = plan.slug === "hansons-marathon-method"
      ? "who,first-marathon,duration,volume,paces,start"
      : plan.slug === "base-building-4-week"
        ? "what,who,easy,duration,volume,after,start"
        : "who,duration,volume,paces,start";
    assert.equal(copy.sections.map((section) => section.id).join(","), expectedIds);
    for (const section of copy.sections) {
      assert.match(section.heading, /\?$/);
      const answer = faqPlainText(section.answer).trim();
      assert.ok(answer.length > 40, `${plan.slug} ${section.id} answer is short`);
      const sentences = answer.split(/(?<=[.!?])\s+/).filter(Boolean);
      assert.ok(sentences.length >= 1 && sentences.length <= 3, `${plan.slug} ${section.id} has ${sentences.length} sentences`);
    }
    const maxFaqs = plan.slug === "bridge-to-10k" || plan.slug === "couch-to-5k"
      ? 8
      : plan.slug === "higdon-marathon-novice-1" || plan.slug === "hansons-marathon-method"
        ? 7
        : 6;
    assert.ok(copy.faqs.length >= 4 && copy.faqs.length <= maxFaqs, `${plan.slug} has ${copy.faqs.length} FAQs`);
    const schema = faqPageSchema(copy.faqs);
    assert.equal(schema["@type"], "FAQPage");
    assert.equal(schema.mainEntity.length, copy.faqs.length);
    copy.faqs.forEach((faq, index) => {
      assert.equal(schema.mainEntity[index].name, faq.question);
      assert.equal(schema.mainEntity[index].acceptedAnswer.text, faqPlainText(faq.answer));
      assert.ok(!faqPlainText(faq.answer).includes("  "), `${faq.question} has a double space`);
    });
    if (plan.kind === "explainer") {
      assert.ok(copy.structure);
      assert.match(copy.structure.heading, /\?$/);
      assert.match(faqPlainText(copy.structure.answer), /does not reproduce|not a copy of the week-by-week schedule/i);
    } else {
      assert.ok(copy.schedule);
      assert.match(copy.schedule.heading, /\?$/);
      assert.match(copy.schedule.intro, /full/i);
    }
  }
});

test("priority pages answer from plan data and name their independence", () => {
  const expectations = {
    "pfitzinger-18-55": [/18 weeks/, /55 miles/, /33 miles/, /20 miles/, /not affiliated with Pete Pfitzinger/, /no pace chart|does not list numeric paces/i],
    "higdon-marathon-novice-1": [/18 weeks/, /40 miles/, /20-mile/, /no speedwork/i, /not affiliated with Hal Higdon/, /single 20-mile long run in Week 15/, /57\.5 miles/, /61\.5 miles/],
    "hansons-marathon-method": [/18 weeks/, /57\.5 miles/, /61\.5 miles/, /12 miles in week 1/, /16 miles/, /6 running days/, /Beginner plan/, /no pace chart/i, /not affiliated with the Hansons/],
    "bridge-to-10k": [/6 weeks/, /18 miles/, /6 miles in week 5/, /4 miles in week 1/, /not affiliated with a named author/],
    "couch-to-5k": [/9 weeks/, /30-minute continuous run|30 minutes of continuous running/, /not a promise/, /not affiliated with the NHS/, /60 seconds of jogging/],
  };

  for (const [slug, patterns] of Object.entries(expectations)) {
    const copy = planPageCopy(getPlanBySlug(slug));
    const text = textOf(copy);
    for (const pattern of patterns) assert.match(text, pattern, `${slug} missing ${pattern}`);
    assert.doesNotMatch(text, /\b\d:\d{2}\b/, `${slug} invented a clock pace`);
    assert.doesNotMatch(text, /million|testimonial|star rating|official partner|endorsed by/i, slug);
    assert.match(faqPlainText(copy.affiliation), /Anystride is independent/);
    assert.match(faqPlainText(copy.affiliation), /not affiliated/);
  }

  const couch = textOf(planPageCopy(getPlanBySlug("couch-to-5k")));
  assert.doesNotMatch(couch, /will (finish|run) a 5K|guaranteed/i);
  const hansonsCopy = planPageCopy(getPlanBySlug("hansons-marathon-method"));
  const hansons = textOf(hansonsCopy);
  assert.match(hansons, /has no pace chart/);
  assert.doesNotMatch(hansons, /taper length of \d|3-week taper/);
  assert.doesNotMatch(hansons, /50 miles|18 miles at the start/);
  assert.doesNotMatch(hansons, /25 miles|25 mpw|~25/);
  const firstMarathon = hansonsCopy.sections.find((section) => section.id === "first-marathon");
  assert.equal(firstMarathon.heading, "Is the Hansons Marathon Method good for a first marathon?");
  assert.equal(firstMarathon.details[0].heading, "Is a 16-mile long run enough for a first marathon?");
  assert.equal(firstMarathon.details[1].heading, "How much time does the Hansons Marathon Method take each week?");
  assert.equal(firstMarathon.details[2].heading, "Do I need the Hansons book, or are the free plans enough?");
  assert.match(faqPlainText(firstMarathon.sources), /Sources checked Nov 23, 2026/);
  assert.doesNotMatch(faqPlainText(firstMarathon.details[1].answer), /\bhours?\b/i);
  assert.doesNotMatch(faqPlainText(firstMarathon.details[2].answer), /\benough\b/i);
  const higdon = textOf(planPageCopy(getPlanBySlug("higdon-marathon-novice-1")));
  assert.match(higdon, /records 33 miles in its first week/);
  assert.doesNotMatch(higdon, /30\+ miles a week/);
  assert.doesNotMatch(higdon, /three 20-mile/i);
  assert.doesNotMatch(higdon, /3–5 miles|3-5 miles/);
  const pfitz = textOf(planPageCopy(getPlanBySlug("pfitzinger-18-55")));
  assert.doesNotMatch(pfitz, /20–22|20-22/);
});

test("FAQ links point at real internal pages or the plan source", () => {
  const internal = new Set([
    "/calculator",
    "/#plan-finder",
    "/coaches",
    "/coaching/focus/marathon",
    "/coaching/focus/half-marathon",
    "/coaching/focus/beginners",
    "/guides/how-to-choose-a-training-plan",
    "/guides/couch-to-5k-guide",
    "/compare/pfitz-18-55-vs-hansons",
    ...plans.map((plan) => `/plans/${plan.slug}`),
    ...new Set(plans.map((plan) => `/training-plans/${plan.distance}`)),
  ]);
  assert.ok(getGuideBySlug("how-to-choose-a-training-plan"));
  assert.ok(getGuideBySlug("couch-to-5k-guide"));

  for (const slug of priority) {
    const plan = getPlanBySlug(slug);
    const copy = planPageCopy(plan);
    const hrefs = allLinks(copy).map((item) => item.href);
    assert.ok(hrefs.includes("/calculator"), slug);
    assert.ok(hrefs.includes("/#plan-finder"), slug);
    assert.ok(hrefs.some((href) => href === "/coaches" || href.startsWith("/coaching/focus/")), slug);
    assert.ok(hrefs.some((href) => href.startsWith("/plans/") && href !== `/plans/${slug}`), slug);
    const officialSources = new Set([
      "https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf",
      "https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf",
      "https://lukehumphreyrunning.com/lhr-podcast-approaching-the-hansons-marathon-method-beginning-marathon-plan/",
    ]);
    for (const href of hrefs) {
      assert.ok(
        internal.has(href) || href === plan.source.url || officialSources.has(href),
        `${slug} unexpected ${href}`,
      );
    }
  }
});

test("priority CTR pages expose WebPage schema and full schedules expose HowTo", () => {
  for (const slug of ["pfitzinger-18-55", "higdon-marathon-novice-1", "base-building-4-week", "hansons-marathon-method", "couch-to-5k"]) {
    const plan = getPlanBySlug(slug);
    const copy = planPageCopy(plan);
    const meta = planPageMetadata(plan);
    const web = planWebPageSchema(plan, copy, meta.description);
    assert.equal(web["@type"], "WebPage");
    assert.equal(web.name, copy.heading);
    assert.equal(web.description, meta.description);
    assert.equal(web.url, `https://anystride.com/plans/${slug}`);
    assert.equal(web.dateModified, plan.pageOverrides?.updated ?? "2026-11-23");
  }
  assert.equal(planHowToSchema(getPlanBySlug("pfitzinger-18-55")), null);
  assert.equal(planHowToSchema(getPlanBySlug("higdon-marathon-novice-1")), null);
  assert.equal(planHowToSchema(getPlanBySlug("hansons-marathon-method")), null);
  const couchHowTo = planHowToSchema(getPlanBySlug("couch-to-5k"));
  assert.equal(couchHowTo["@type"], "HowTo");
  assert.equal(couchHowTo.step.length, 9);
  assert.match(couchHowTo.step[0].text, /60s jog/);
  assert.match(couchHowTo.step[8].text, /30 min continuous jog/);
  const howTo = planHowToSchema(getPlanBySlug("base-building-4-week"));
  assert.equal(howTo["@type"], "HowTo");
  assert.equal(howTo.step.length, 4);
  assert.match(howTo.step[0].text, /20 min easy/);
  assert.match(howTo.step[3].text, /40 min easy/);
});

test("Pfitz and Higdon FAQ schema include definition answers for AEO", () => {
  const pfitz = planPageFaqs(planPageCopy(getPlanBySlug("pfitzinger-18-55")));
  const higdon = planPageFaqs(planPageCopy(getPlanBySlug("higdon-marathon-novice-1")));
  assert.ok(pfitz.some((faq) => faq.question === "What is Pfitz 18/55?"));
  assert.ok(higdon.some((faq) => faq.question === "What is Hal Higdon Marathon Novice 1?"));
  assert.ok(pfitz.some((faq) => faq.question === "How does Pfitz 18/55 compare with Higdon Novice 1 or Hansons?"));
  assert.ok(higdon.some((faq) => faq.question === "How many days a week is Hal Higdon Marathon Novice 1?"));
});

test("Hansons and Couch to 5K FAQ schema answer the searched questions", () => {
  const hansons = planPageFaqs(planPageCopy(getPlanBySlug("hansons-marathon-method")));
  const couch = planPageFaqs(planPageCopy(getPlanBySlug("couch-to-5k")));
  assert.ok(hansons.some((faq) => faq.question === "What is the Hansons Marathon Method?"));
  assert.ok(hansons.some((faq) => faq.question === "Why does the Hansons Marathon Method cap long runs at 16 miles?"));
  assert.ok(hansons.some((faq) => faq.question === "How does Hansons compare to Pfitzinger 18/55?"));
  assert.ok(couch.some((faq) => faq.question === "How long does Couch to 5K take?"));
  assert.ok(couch.some((faq) => faq.question === "How do the walking and running intervals step down each week?"));
  const hansonsCompare = hansons.find((faq) => faq.question === "How does Hansons compare to Pfitzinger 18/55?");
  assert.equal(hansonsCompare.answer[1].href, "/plans/pfitzinger-18-55");
  assert.equal(hansonsCompare.answer[3].href, "/compare/pfitz-18-55-vs-hansons");
  const couchDuration = couch.find((faq) => faq.question === "How long does Couch to 5K take?");
  assert.match(faqPlainText(couchDuration.answer), /9 weeks, with 3 sessions per week and 27 total workouts/);
  assert.equal(couchDuration.answer[1].href, "/guides/couch-to-5k-guide");
  assert.equal(couchDuration.answer[3].href, "/plans/bridge-to-10k");
});

test("base building page answers from the schedule and does not count back from race day", () => {
  const plan = getPlanBySlug("base-building-4-week");
  const copy = planPageCopy(plan);
  const text = `${copy.lede}\n${textOf(copy)}`;
  const ledeWords = copy.lede.trim().split(/\s+/);
  assert.ok(ledeWords.length <= 40, `lede is ${ledeWords.length} words`);
  assert.match(copy.lede, /4-week base building running plan/);
  assert.match(copy.lede, /4 days a week/);
  assert.match(copy.lede, /3 easy runs/);
  assert.match(copy.lede, /1 low-impact cross-train day/);
  assert.match(copy.lede, /jog 20 to 30 minutes/);
  assert.match(copy.lede, /40-minute easy run/);

  assert.equal(plan.distance, "5k");
  assert.equal(plan.level, "beginner");
  assert.equal(plan.peakWorkout, "40-min easy run");
  assert.equal(JSON.stringify(plan.weeklyVolume), JSON.stringify({ start: 8, peak: 12 }));
  assert.equal(plan.prerequisite, "You can already jog 20–30 minutes");
  assert.doesNotMatch(text, /8 miles|12 miles|count back|beginner 5K plan|Keep every run conversational|—/);
  assert.match(text, /not affiliated with a named author/);
  assert.match(text, /community methodology/);
  assert.match(plan.communityNote, /r\/running/);
  assert.doesNotMatch(plan.communityNote, /conversational|—/);

  const easyMinutes = plan.weeks.map((week) =>
    week.days
      .filter((day) => day.type === "easy")
      .reduce((sum, day) => sum + Number(day.label.match(/(\d+)\s*min/)[1]), 0),
  );
  assert.equal([...easyMinutes].join(","), "65,80,95,100");
  assert.ok(plan.weeks.every((week) => week.days.filter((day) => day.type === "easy").length === 3));
  assert.ok(plan.weeks.every((week) => week.days.filter((day) => day.type === "cross").length === 1));
  assert.equal(plan.weeks[3].days.find((day) => day.label === "40 min easy").type, "easy");
  assert.match(text, /65 minutes in week 1/);
  assert.match(text, /100 minutes in week 4/);
  assert.match(text, /40-minute easy run in week 4/);

  const couch = getPlanBySlug("couch-to-5k");
  const bridge = getPlanBySlug("bridge-to-10k");
  assert.match(text, /walk briskly for 30 minutes/);
  assert.match(text, /comfortably run a 5K/);
  assert.equal(couch.prerequisite, "You can walk briskly for 30 minutes");
  assert.equal(bridge.prerequisite, "You can comfortably run a 5K");

  const start = copy.sections.find((section) => section.id === "start");
  const startFaq = copy.faqs.find((faq) => faq.question === start.heading);
  assert.match(faqPlainText(start.answer), /week before your race plan starts/);
  assert.match(faqPlainText(start.answer), /4 weeks before week 1/);
  assert.match(faqPlainText(startFaq.answer), /week before your race plan starts/);
  assert.doesNotMatch(faqPlainText(startFaq.answer), /count back|race day/);

  const schema = faqPageSchema(copy.faqs);
  for (const question of [
    "What is base building in running?",
    "How do I know my base building runs are easy enough?",
    "What should I do after the 4-week base building plan?",
    "When should I start the 4-week base building plan for a race?",
  ]) {
    assert.ok(copy.sections.some((section) => section.heading === question), question);
    assert.ok(schema.mainEntity.some((entity) => entity.name === question), question);
  }
  assert.match(text, /can talk but not sing/);
  assert.match(text, /few words without pausing for breath/);
  assert.match(text, /https:\/\/www\.cdc\.gov\/physical-activity-basics\/measuring\/index\.html|Measuring Physical Activity Intensity/);

  const links = allLinks(copy);
  const labels = links.map((item) => item.label);
  assert.equal(new Set(labels).size, labels.length, labels.join(" | "));
  const byLabel = Object.fromEntries(links.map((item) => [item.label, item.href]));
  assert.equal(byLabel["Bridge to 10K plan"], "/plans/bridge-to-10k");
  assert.equal(byLabel["start with Couch to 5K"], "/plans/couch-to-5k");
  assert.equal(byLabel["compare 5K and 10K plans in the plan finder"], "/#plan-finder");
  assert.equal(byLabel["how to build an aerobic base"], "/guides/base-building-for-runners");
  assert.equal(byLabel["coaches who work with new runners"], "/coaching/focus/beginners");
  assert.equal(byLabel["Measuring Physical Activity Intensity"], "https://www.cdc.gov/physical-activity-basics/measuring/index.html");
  assert.ok(labels.length >= 4 && labels.length <= 8, `expected 4 to 8 links, got ${labels.length}: ${labels.join(", ")}`);
  assert.equal(copy.lede.includes("http"), false);
});

test("Higdon Marathon Novice 1 and Bridge to 10K pages state the corrected plan facts", () => {
  const higdon = getPlanBySlug("higdon-marathon-novice-1");
  assert.equal(higdon.kind, "explainer");
  assert.equal(higdon.weeks, undefined);
  assert.equal(higdon.name.includes("—"), false);
  assert.equal(higdon.bestFor.some((item) => item.includes("—")), false);
  assert.equal(higdon.cons.some((item) => item.includes("—")), false);
  assert.equal(
    JSON.stringify(higdon.outline),
    JSON.stringify([
      "4 running days + cross-training + 2 rest days",
      "Three weekday runs building from 3 miles each to 5, 10, and 5 miles at peak",
      "One weekend long run, building ~1–2 mi/week",
      "One 20-mile peak long run in Week 15, plus a Week 8 half marathon",
      "Stepback week every third week and a 3-week taper (12 mi, 8 mi, race)",
    ]),
  );
  assert.equal(higdon.weeklyVolume.start, 15);
  assert.equal(higdon.weeklyVolume.peak, 40);

  const higdonCopy = planPageCopy(higdon);
  const higdonText = textOf(higdonCopy);
  assert.match(higdonText, /does not reproduce|not a copy of the week-by-week schedule/i);
  assert.doesNotMatch(higdonText, /three 20-mile/i);
  assert.doesNotMatch(higdonText, /—/);
  const twentyMile = higdonCopy.faqs.find((faq) => faq.question === "How many 20-mile runs are in Hal Higdon Novice 1?");
  assert.equal(
    faqPlainText(twentyMile.answer),
    "One. The official Hal Higdon Marathon Novice 1 schedule peaks with a single 20-mile long run in Week 15, after building from 6 miles in Week 1 with a stepback week every third week and a 3-week taper.",
  );
  const distanceFaq = higdonCopy.faqs.find((faq) => faq.question === "Is Hal Higdon Novice 1 for a marathon or a half marathon?");
  assert.equal(
    faqPlainText(distanceFaq.answer),
    "This page covers the 18-week Marathon Novice 1 plan (peaking at 40 miles and a 20-mile long run in Week 15). If you want the 12-week 13.1-mile version, see the Hal Higdon Half Marathon Novice 1 overview.",
  );
  assert.equal(distanceFaq.answer[1].href, "/plans/higdon-half-novice-1");
  assert.equal(distanceFaq.answer[1].label, "Hal Higdon Half Marathon Novice 1 overview");
  const higdonMarkdown = pageMarkdown("plans/higdon-marathon-novice-1");
  assert.match(higdonMarkdown, /One 20-mile peak long run in Week 15, plus a Week 8 half marathon/);
  assert.doesNotMatch(higdonMarkdown, /Three 20-mile long runs in the back half/);
  assert.doesNotMatch(higdonMarkdown, /Week 1 \| Rest \| 3 mi run/);

  const bridge = getPlanBySlug("bridge-to-10k");
  const couch = getPlanBySlug("couch-to-5k");
  assert.equal(bridge.durationWeeks, 6);
  assert.equal(bridge.daysPerWeek, 4);
  assert.equal(couch.durationWeeks, 9);
  assert.equal(couch.daysPerWeek, 3);
  const bridgeCopy = planPageCopy(bridge);
  const vsC25k = bridgeCopy.faqs.find((faq) => faq.question === "How is Bridge to 10K different from Couch to 5K?");
  assert.equal(
    faqPlainText(vsC25k.answer),
    "Couch to 5K is a 9-week, 3-day run/walk plan that builds to 30 minutes of continuous running. Bridge to 10K is a 6-week, 4-day running schedule for runners who can already run a 5K, building long runs from 4 to 6 miles before the Week 6 10K.",
  );
  assert.equal(vsC25k.answer[0].href, "/plans/couch-to-5k");
  const daysFaq = bridgeCopy.faqs.find((faq) => faq.question === "How many days a week is the Bridge to 10K plan?");
  assert.equal(
    faqPlainText(daysFaq.answer),
    "Four running days a week for 6 weeks, with 3 rest or cross-training days. Long runs progress from 4 miles in week 1 to 6 miles in week 5 before the 10K race in week 6.",
  );
  assert.doesNotMatch(faqPlainText(vsC25k.answer), /—/);
  assert.doesNotMatch(faqPlainText(daysFaq.answer), /—/);
});
