import type { Distance, TrainingPlan } from "@/data/types";
import { planAnswersRevision } from "@/lib/content-revisions";
import { getAllPlans, getPlanBySlug } from "@/lib/plans";

/**
 * On-page search intent for /plans/[slug].
 * Titles and meta descriptions stay in plan-page-metadata.ts and are not set here.
 * Every number in this copy comes from the plan record (weeks, volume, outline, source).
 */

export type TextPart = string | { href: string; label: string };

export interface PlanIntentDetail {
  heading: string;
  answer: TextPart[];
}

export interface PlanIntentSection {
  id: string;
  heading: string;
  answer: TextPart[];
  details?: PlanIntentDetail[];
  sources?: TextPart[];
}

export interface PlanFaq {
  question: string;
  answer: TextPart[];
}

export interface PlanPageCopy {
  heading: string;
  /** First paragraph under the H1. Defaults to the plan summary. */
  lede: string;
  affiliation: TextPart[];
  sections: PlanIntentSection[];
  structure?: { heading: string; answer: TextPart[] };
  schedule?: { heading: string; intro: string };
  /** One sentence under the affiliation. Only set when the page names a sibling plan. */
  crossLink?: TextPart[];
  faqs: PlanFaq[];
}

const SEARCH_HEADINGS: Record<string, string> = {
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

const QUESTION_NAMES: Record<string, string> = {
  "pfitzinger-18-55": "Pfitz 18/55",
  "higdon-marathon-novice-1": "Hal Higdon Marathon Novice 1",
  "higdon-half-novice-1": "Hal Higdon Half Marathon Novice 1",
  "higdon-half-intermediate-1": "Hal Higdon Half Marathon Intermediate 1",
  "higdon-10k-intermediate": "Hal Higdon 10K Intermediate",
  "higdon-5k-intermediate": "Hal Higdon 5K Intermediate",
  "hansons-marathon-method": "Hansons Marathon Method",
  "bridge-to-10k": "Bridge to 10K",
  "couch-to-5k": "Couch to 5K",
};

const RELATED_SLUGS: Record<string, string[]> = {
  "pfitzinger-18-55": ["higdon-marathon-novice-1", "hansons-marathon-method"],
  "higdon-marathon-novice-1": ["pfitzinger-18-55", "hansons-marathon-method"],
  "hansons-marathon-method": ["pfitzinger-18-55", "higdon-marathon-novice-1"],
  "bridge-to-10k": ["couch-to-5k", "higdon-10k-intermediate"],
  "couch-to-5k": ["bridge-to-10k", "base-building-4-week"],
  "base-building-4-week": ["couch-to-5k", "bridge-to-10k"],
};

const DISTANCE_PROSE: Record<Distance, string> = {
  "5k": "5K",
  "10k": "10K",
  "half-marathon": "half marathon",
  marathon: "marathon",
  ultra: "ultra",
};

export function planPageHeading(
  plan: Pick<TrainingPlan, "slug" | "name"> & { pageOverrides?: TrainingPlan["pageOverrides"] },
): string {
  return plan.pageOverrides?.heading ?? SEARCH_HEADINGS[plan.slug] ?? plan.name;
}

export function faqPlainText(parts: TextPart[]): string {
  return parts.map((part) => (typeof part === "string" ? part : part.label)).join("");
}

export function faqPageSchema(faqs: PlanFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faqPlainText(faq.answer) },
    })),
  };
}

/** WebPage JSON-LD for /plans/[slug], matching guide Article dateModified conventions. */
export function planWebPageSchema(
  plan: TrainingPlan,
  copy: PlanPageCopy,
  description: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: copy.heading,
    description,
    url: `https://anystride.com/plans/${plan.slug}`,
    dateModified: plan.pageOverrides?.updated ?? planAnswersRevision,
    isPartOf: {
      "@type": "WebSite",
      name: "anystride",
      url: "https://anystride.com",
    },
  };
}

/**
 * HowTo JSON-LD for full schedules with week data (e.g. base building).
 * Explainer pages stay FAQ-only because they do not reproduce copyrighted weeks.
 */
export function planHowToSchema(plan: TrainingPlan) {
  if (plan.kind !== "full" || !plan.weeks?.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `Follow the ${plan.name} schedule`,
    description: plan.pageOverrides?.lede ?? plan.summary,
    totalTime: `P${plan.durationWeeks}W`,
    step: plan.weeks.map((week) => {
      const sessions = week.days
        .filter((day) => day.type !== "rest")
        .map((day) => day.label)
        .join("; ");
      return {
        "@type": "HowToStep",
        position: week.week,
        name: week.focus ? `Week ${week.week}: ${week.focus}` : `Week ${week.week}`,
        text: sessions
          ? `Week ${week.week} sessions: ${sessions}.`
          : `Week ${week.week} of the ${plan.name} schedule.`,
      };
    }),
  };
}

export function planPageFaqs(copy: PlanPageCopy): PlanFaq[] {
  const extras: PlanFaq[] = [];
  for (const section of copy.sections) {
    if (!section.details?.length) continue;
    extras.push({ question: section.heading, answer: section.answer });
    for (const detail of section.details) {
      extras.push({ question: detail.heading, answer: detail.answer });
    }
  }
  return [...copy.faqs, ...extras];
}

function searchedName(plan: Pick<TrainingPlan, "slug" | "name">): string {
  return QUESTION_NAMES[plan.slug] ?? plan.name;
}

export function planPageCopy(plan: TrainingPlan): PlanPageCopy {
  const questionName = searchedName(plan);
  return {
    heading: planPageHeading(plan),
    lede: plan.pageOverrides?.lede ?? plan.summary,
    affiliation: affiliation(plan),
    crossLink: crossLink(plan),
    sections: sections(plan, questionName),
    ...(plan.kind === "explainer"
      ? { structure: structureCopy(plan, questionName) }
      : { schedule: scheduleCopy(plan, questionName) }),
    faqs: faqs(plan),
  };
}

function link(href: string, label: string): TextPart {
  return { href, label };
}

function article(word: string): "a" | "an" {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

function joinList(items: string[]): string {
  const normalized = items.map((item) => item.charAt(0).toLowerCase() + item.slice(1));
  if (normalized.length <= 1) return normalized[0] ?? "";
  if (normalized.length === 2) return `${normalized[0]} and ${normalized[1]}`;
  return `${normalized.slice(0, -1).join(", ")}, and ${normalized[normalized.length - 1]}`;
}

function scheduleIsTimed(plan: TrainingPlan): boolean {
  if (plan.kind !== "full" || !plan.weeks) return false;
  return !plan.weeks.some((week) =>
    week.days.some((day) => /\d+(\.\d+)?\s*mi\b/i.test(day.label)),
  );
}

function relatedPlans(plan: TrainingPlan): TrainingPlan[] {
  const preferred = RELATED_SLUGS[plan.slug];
  const slugs = preferred ?? getAllPlans()
    .filter((candidate) => candidate.distance === plan.distance && candidate.slug !== plan.slug)
    .map((candidate) => candidate.slug)
    .slice(0, 2);
  return slugs.flatMap((slug) => {
    const related = getPlanBySlug(slug);
    return related ? [related] : [];
  });
}

function coachLink(plan: TrainingPlan): TextPart {
  if (plan.distance === "half-marathon") {
    return link("/coaching/focus/half-marathon", "half marathon coaches");
  }
  if (plan.distance === "marathon") return link("/coaching/focus/marathon", "marathon coaches");
  if (plan.level === "beginner") return link("/coaching/focus/beginners", "coaches who work with new runners");
  return link("/coaches", "running coaches");
}

function distanceHub(distance: Distance): TextPart {
  return link(`/training-plans/${distance}`, `${DISTANCE_PROSE[distance]} plans`);
}

function sourceLink(plan: TrainingPlan): TextPart {
  return link(plan.source.url, plan.source.name);
}

function crossLink(plan: TrainingPlan): TextPart[] | undefined {
  if (plan.slug !== "higdon-half-novice-1") return undefined;
  // 26.2 miles is the marathon distance named in src/data/races.ts.
  return [
    "Training for the full 26.2 instead? See the ",
    link("/plans/higdon-marathon-novice-1", "Hal Higdon Marathon Novice 1"),
    " plan.",
  ];
}

function affiliation(plan: TrainingPlan): TextPart[] {
  const source = sourceLink(plan);
  switch (plan.slug) {
    case "pfitzinger-18-55":
      return [
        "Anystride is independent and is not affiliated with Pete Pfitzinger or Human Kinetics. The original source is ",
        source,
        ".",
      ];
    case "higdon-marathon-novice-1":
      return [
        "Anystride is independent and is not affiliated with Hal Higdon. The original plan is at ",
        source,
        ".",
      ];
    case "hansons-marathon-method":
      return [
        "Anystride is independent and is not affiliated with the Hansons or Luke Humphrey Running. The source linked here is ",
        source,
        ".",
      ];
    case "couch-to-5k":
      return [
        "Anystride is independent and is not affiliated with the NHS or Cool Running. The source named for this schedule is ",
        source,
        ".",
      ];
    case "bridge-to-10k":
      return [
        "Anystride is independent and is not affiliated with a named author for this schedule. It is a community-style easy, long, and tempo build. The source noted here is ",
        source,
        ".",
      ];
    case "base-building-4-week":
      return [
        "Anystride is independent and is not affiliated with a named author for this schedule. It is a community methodology for easy running. The source noted here is ",
        source,
        ".",
      ];
    default:
      return [
        "Anystride is independent and is not affiliated with ",
        source,
        ".",
      ];
  }
}

function volumeSentence(plan: TrainingPlan): string {
  const { start, peak } = plan.weeklyVolume;
  return `The plan records weekly volume of ${start} miles at the start and ${peak} miles at the peak.`;
}

function sections(plan: TrainingPlan, questionName: string): PlanIntentSection[] {
  const custom = customSections(plan, questionName);
  if (custom) return custom;

  const who = `${plan.name} is ${article(plan.level)} ${plan.level} ${DISTANCE_PROSE[plan.distance]} plan. The listed starting point is: ${plan.prerequisite}. It is listed for ${joinList(plan.bestFor)}.`;
  const duration = `${plan.name} is ${plan.durationWeeks} weeks, with ${plan.daysPerWeek} training days a week and about ${plan.timePerWeek} of training.`;
  const volume = scheduleIsTimed(plan)
    ? `The schedule is written in minutes, not miles. ${volumeSentence(plan)} The biggest session listed is ${plan.peakWorkout}.`
    : `${volumeSentence(plan)} The biggest session listed is ${plan.peakWorkout}.`;

  return [
    { id: "who", heading: `Who is the ${questionName} plan for?`, answer: [who] },
    { id: "duration", heading: `How long is the ${questionName} plan?`, answer: [duration] },
    { id: "volume", heading: `How many miles a week does the ${questionName} plan peak at?`, answer: [volume] },
    {
      id: "paces",
      heading: `What paces should I run on the ${questionName} plan?`,
      answer: [
        "This page does not assign numeric paces. The ",
        link("/calculator", "pace calculator"),
        " estimates training paces from a recent race result.",
      ],
    },
    {
      id: "start",
      heading: `When should I start the ${questionName} plan for a race?`,
      answer: [
        `${plan.name} is ${plan.durationWeeks} weeks, so count back ${plan.durationWeeks} weeks from race day to start week 1. The `,
        link("/#plan-finder", "plan finder"),
        ` can compare it with other ${DISTANCE_PROSE[plan.distance]} plans if this workload does not fit.`,
      ],
    },
  ];
}

function customSections(plan: TrainingPlan, name: string): PlanIntentSection[] | null {
  switch (plan.slug) {
    case "pfitzinger-18-55":
      return [
        {
          id: "who",
          heading: `Who is the ${name} plan for?`,
          answer: [
            "Pfitz 18/55 is an advanced marathon plan for runners already running 30+ miles a week with a 10+ mile long run. It is listed for experienced marathoners chasing a big PR or BQ, runners who want structure and mileage, and people with time for five running days and midweek longer runs. The ",
            link("/guides/how-to-choose-a-training-plan", "guide to choosing a training plan"),
            " walks through whether that starting mileage and five-day week fit.",
          ],
          details: [
            {
              heading: "What is Pfitz 18/55?",
              answer: [
                "Pfitz 18/55 is Pete Pfitzinger's 18-week advanced marathon plan from Advanced Marathoning. It peaks at 55 miles (89 km) a week on five running days, with threshold work, midweek medium-long runs, and long runs up to 20 miles.",
              ],
            },
            {
              heading: "How does Pfitz 18/55 compare with Higdon Novice 1 or Hansons?",
              answer: [
                "Pfitz 18/55 starts higher (33 miles in week 1) and peaks at 55 miles on five days. ",
                link("/plans/higdon-marathon-novice-1", "Hal Higdon Marathon Novice 1"),
                " is a beginner plan peaking at 40 miles on four days. The ",
                link("/plans/hansons-marathon-method", "Hansons Marathon Method"),
                " uses six running days and caps the long run at 16 miles. See also ",
                link("/compare/pfitz-18-55-vs-hansons", "Pfitz 18/55 vs Hansons"),
                ".",
              ],
            },
          ],
        },
        {
          id: "duration",
          heading: `How long is the ${name} plan?`,
          answer: [
            "Pfitz 18/55 is 18 weeks, with five running days a week and about 6–9 hours of training. The outline includes a structured 3-week taper inside those 18 weeks.",
          ],
        },
        {
          id: "volume",
          heading: `How many miles a week does the ${name} plan peak at?`,
          answer: [
            "Pfitz 18/55 peaks at 55 miles (89 km) a week. The plan records weekly volume of 33 miles at the start and 55 miles at the peak, and the longest run listed is 20 miles.",
          ],
        },
        {
          id: "paces",
          heading: `What paces should I run on the ${name} plan?`,
          answer: [
            "The overview describes lactate-threshold runs at about 15K to half-marathon effort and long runs at a controlled effort. It does not list numeric paces. The ",
            link("/calculator", "pace calculator"),
            " estimates paces from a recent race result.",
          ],
        },
        {
          id: "start",
          heading: `When should I start the ${name} plan for my race?`,
          answer: [
            "Count back 18 weeks from marathon day to start week 1. The 3-week taper sits inside those 18 weeks, not after them. If the mileage does not fit, compare ",
            link("/training-plans/marathon", "other marathon plans"),
            " or use the ",
            link("/#plan-finder", "plan finder"),
            ".",
          ],
        },
      ];
    case "higdon-marathon-novice-1":
      return [
        {
          id: "who",
          heading: `Who is the ${name} plan for?`,
          answer: [
            "Hal Higdon Marathon Novice 1 is a beginner plan for a first marathon. The listed starting point is being able to run 3–6 miles comfortably. It uses four running days a week with no speedwork, and it is listed for runners who want to finish rather than race a time.",
          ],
          details: [
            {
              heading: "What is Hal Higdon Marathon Novice 1?",
              answer: [
                "It is Hal Higdon's 18-week beginner marathon plan: four runs a week, weekly volume from 15 to 40 miles, no speedwork, and one 20-mile long run in Week 15. This page is a free overview with a link to the original schedule.",
              ],
            },
            {
              heading: "How many days a week is Hal Higdon Marathon Novice 1?",
              answer: [
                "Four running days a week, plus cross-training and two rest days in the outline. Listed training time is about 4–6 hours a week.",
              ],
            },
          ],
        },
        {
          id: "duration",
          heading: `How long is the ${name} plan?`,
          answer: [
            "Hal Higdon Marathon Novice 1 is 18 weeks, with 4 running days a week and about 4–6 hours of training. The outline also includes cross-training, two rest days, a stepback week every third week, and a 3-week taper.",
          ],
        },
        {
          id: "volume",
          heading: `How many miles a week does the ${name} plan peak at?`,
          answer: [
            "The plan records weekly volume of 15 miles at the start and 40 miles at the peak. Three weekday runs build from 3 miles each to 5, 10, and 5 miles, and the long run peaks once at 20 miles in Week 15.",
          ],
        },
        {
          id: "paces",
          heading: `What paces should I run on the ${name} plan?`,
          answer: [
            "Novice 1 is described as finish-focused, with no speedwork and no time-goal sessions, so this page does not list numeric paces. The ",
            link("/calculator", "pace calculator"),
            " can still estimate easy paces from a recent race result.",
          ],
        },
        {
          id: "start",
          heading: `When should I start the ${name} plan for my race?`,
          answer: [
            "Count back 18 weeks from marathon day. The 3-week taper is part of those 18 weeks. If four runs a week does not fit, use the ",
            link("/#plan-finder", "plan finder"),
            " to compare ",
            link("/training-plans/marathon", "other marathon plans"),
            ".",
          ],
        },
      ];
    case "hansons-marathon-method":
      return [
        {
          id: "who",
          heading: `Who is the ${name} plan for?`,
          answer: [
            "The Hansons Marathon Method is an 18-week plan with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. Beginner uses 6 running days from week 6, and Advanced uses 6 every week. Luke Humphrey suggests about 20 miles a week first, and Beginner week 1 is 12 miles.",
          ],
          details: [
            {
              heading: "What is the Hansons Marathon Method?",
              answer: [
                "The Hansons Marathon Method is an 18-week marathon plan built on 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. This page is a free overview with links to the free Beginner and Advanced schedules.",
              ],
            },
            {
              heading: "How does Hansons compare to Pfitzinger 18/55?",
              answer: [
                "Hansons is 18 weeks with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. ",
                link("/plans/pfitzinger-18-55", "Pfitzinger 18/55"),
                " is also 18 weeks, with five running days, 33 miles in week 1, a 55-mile peak, and long runs up to 20 miles. See ",
                link("/compare/pfitz-18-55-vs-hansons", "Pfitz 18/55 vs Hansons"),
                ".",
              ],
            },
          ],
        },
        {
          id: "first-marathon",
          heading: "Is the Hansons Marathon Method good for a first marathon?",
          answer: [
            "It can work for a first marathon if you already run regularly on this 18-week plan with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. Luke Humphrey, co-author of the Hansons method, says the Beginner plan is not for brand-new runners and suggests building to about 20 comfortable miles a week first. He says to add running days before volume over about four to six weeks, and that a typical Beginner plan runner has run about 15 to 30 miles a week.",
          ],
          details: [
            {
              heading: "Is a 16-mile long run enough for a first marathon?",
              answer: [
                "Both free Hansons plans cap the long run at 16 miles by design on this 18-week method with 6 running days, Something of Substance workouts, and cumulative fatigue. The free Beginner plan schedules three 16-mile runs in weeks 11, 13, and 15, with the long run done on tired legs.",
              ],
            },
            {
              heading: "How much time does the Hansons Marathon Method take each week?",
              answer: [
                "On this 18-week plan with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap, Beginner builds from 12 miles in week 1 to 24 miles in week 5. From week 6 it runs six days (40 miles) and peaks at 57.5 miles in week 15; Advanced runs six days from week 1 (38 miles) to a 61.5-mile peak.",
              ],
            },
            {
              heading: "Do I need the Hansons book, or are the free plans enough?",
              answer: [
                "On this 18-week plan with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap, Hansons Coaching Services publishes the free ",
                link(
                  "https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf",
                  "Beginner schedule",
                ),
                " and the free ",
                link(
                  "https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf",
                  "Advanced schedule",
                ),
                " as PDFs, and each PDF includes a pace key. The book Hansons Marathon Method explains the training philosophy and is sold separately by Luke Humphrey and book retailers.",
              ],
            },
          ],
          sources: [
            "Sources checked Nov 23, 2026. Guidance from Luke Humphrey is in the Oct 20, 2025 podcast ",
            link(
              "https://lukehumphreyrunning.com/lhr-podcast-approaching-the-hansons-marathon-method-beginning-marathon-plan/",
              "Approaching the Hansons Marathon Method Beginning Marathon Plan",
            ),
            ". Weekly miles are from the ",
            link(
              "https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf",
              "Beginner marathon PDF",
            ),
            " and the ",
            link(
              "https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf",
              "Advanced marathon PDF",
            ),
            ".",
          ],
        },
        {
          id: "duration",
          heading: `How long is the ${name} plan?`,
          answer: [
            "The Hansons Marathon Method is 18 weeks with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. Beginner uses 6 running days from week 6, and Advanced uses 6 every week. Listed training time is about 6-8 hours.",
          ],
        },
        {
          id: "volume",
          heading: `How many miles a week does the ${name} plan peak at?`,
          answer: [
            "Both free Hansons plans cap the long run at 16 miles on this 18-week method with 6 running days, Something of Substance workouts, and cumulative fatigue. The free ",
            link(
              "https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf",
              "Hansons Beginner plan",
            ),
            " records 12 miles in week 1 and a peak of 57.5 miles. The free ",
            link(
              "https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf",
              "Hansons Advanced plan",
            ),
            " peaks at 61.5 miles, and its tempo runs rise from 6 miles to 10 miles.",
          ],
        },
        {
          id: "paces",
          heading: `What paces should I run on the ${name} plan?`,
          answer: [
            "Tempo Something of Substance workouts are at goal marathon pace on this 18-week plan with 6 running days, cumulative fatigue, and a 16-mile long-run cap. This page does not include a Hansons pace chart or other numeric pace tables. The ",
            link("/calculator", "pace calculator"),
            " estimates paces from a recent race result, and those estimates are not a Hansons chart.",
          ],
        },
        {
          id: "start",
          heading: `When should I start the ${name} plan for my race?`,
          answer: [
            "Count back 18 weeks from marathon day to start week 1 of this plan with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. This overview does not list a separate taper length. If six running days does not fit, compare ",
            link("/training-plans/marathon", "other marathon plans"),
            " or use the ",
            link("/#plan-finder", "plan finder"),
            ".",
          ],
        },
      ];
    case "bridge-to-10k":
      return [
        {
          id: "who",
          heading: `Who is the ${name} plan for?`,
          answer: [
            "The Bridge to 10K plan is an intermediate 10K plan for runners who can already run a 5K comfortably. It is listed for 5K runners moving up, a first taste of tempo work, and a first 10K race.",
          ],
        },
        {
          id: "duration",
          heading: `How long is the ${name} plan?`,
          answer: [
            "The Bridge to 10K plan is 6 weeks, with 4 training days a week and about 2.5–3.5 hours of training. Week 6 is labeled taper and race.",
          ],
        },
        {
          id: "volume",
          heading: `How many miles a week does the ${name} plan peak at?`,
          answer: [
            "The plan records weekly volume of 12 miles at the start and 18 miles at the peak. The long run builds from 4 miles in week 1 to 6 miles in week 5.",
          ],
        },
        {
          id: "paces",
          heading: `What paces should I run on the ${name} plan?`,
          answer: [
            "Tempo sessions are described as comfortably hard, with easy running and a long run kept conversational. The schedule does not list numeric paces. The ",
            link("/calculator", "pace calculator"),
            " estimates them from a recent race result.",
          ],
        },
        {
          id: "start",
          heading: `When should I start the ${name} plan for my race?`,
          answer: [
            "Start 6 weeks before the 10K so week 6, which includes the race, lands on race week. Set that date in the schedule on this page.",
          ],
        },
      ];
    case "base-building-4-week":
      return baseBuildingSections();
    case "couch-to-5k":
      return [
        {
          id: "who",
          heading: `Who is the ${name} plan for?`,
          answer: [
            "Couch to 5K is a 9-week beginner plan with 3 sessions a week and 27 total workouts, using walk/run intervals that build to 30 minutes of continuous running. It is for new runners and people returning after a long break. The listed starting point is being able to walk briskly for 30 minutes.",
          ],
        },
        {
          id: "duration",
          heading: `How long is the ${name} plan?`,
          answer: [
            "Couch to 5K takes 9 weeks, with 3 sessions per week and 27 total workouts, building to 30 minutes of continuous running. Early walk/run sessions include a 5-minute brisk-walk warmup and a 5-minute walk cooldown. Listed training time is about 1.5–2 hours a week.",
          ],
          details: [
            {
              heading: "How long does Couch to 5K take?",
              answer: [
                "Couch to 5K takes 9 weeks, with 3 sessions per week and 27 total workouts, building to 30 minutes of continuous running. The ",
                link("/guides/couch-to-5k-guide", "Couch to 5K guide"),
                " explains the weekly structure, and ",
                link("/plans/bridge-to-10k", "Bridge to 10K"),
                " is the next step after 5K if you can already run a 5K comfortably.",
              ],
            },
            {
              heading: "How do the walking and running intervals step down each week?",
              answer: [
                "Running intervals get longer and walking breaks get shorter or fewer each week on this 9-week, 3-day schedule. Week 1 is 60 seconds of jogging and 90 seconds of walking, eight times. Week 5 adds a 20-minute continuous jog, and weeks 7 to 9 are continuous runs of 25, 28, and 30 minutes.",
              ],
            },
          ],
        },
        {
          id: "volume",
          heading: `How many miles a week does the ${name} plan peak at?`,
          answer: [
            "The 9-week schedule is written in minutes, not miles, and it builds to a 30-minute continuous run across 27 workouts. The plan records weekly volume of 5 miles at the start and 10 miles at the peak, which is the figure used to match plans.",
          ],
        },
        {
          id: "paces",
          heading: `What paces should I run on the ${name} plan?`,
          answer: [
            "The 9-week, 3-day Couch to 5K plan prescribes sessions by time and effort, not by a pace chart. Keep the jogging easy enough to finish the interval. The ",
            link("/calculator", "pace calculator"),
            " can estimate paces from a recent result once you have one.",
          ],
        },
        {
          id: "start",
          heading: `When should I start the ${name} plan for my race?`,
          answer: [
            "Couch to 5K is 9 weeks with 3 sessions a week and 27 total workouts, building to 30 minutes of continuous running. Count back 9 weeks if you have a date in mind. Week 9 includes a session labeled 30 min / 5K; the distance covered still depends on pace.",
          ],
        },
      ];
    default:
      return null;
  }
}

function structureCopy(plan: TrainingPlan, questionName: string): { heading: string; answer: TextPart[] } {
  const heading = `How is the ${questionName} plan structured?`;
  switch (plan.slug) {
    case "pfitzinger-18-55":
      return {
        heading,
        answer: [
          "This page summarizes the plan and does not reproduce the book's week-by-week schedule. The outline below lists five running days, lactate-threshold runs of 4–7 miles, midweek medium-long runs of 11–15 miles, VO2max intervals, long runs of 20 miles, and a 3-week taper.",
        ],
      };
    case "higdon-marathon-novice-1":
      return {
        heading,
        answer: [
          "This page is an overview, not a copy of the week-by-week schedule. The outline lists four running days, three weekday runs building from 3 miles each to 5, 10, and 5 miles at peak, one 20-mile peak long run in Week 15, a Week 8 half marathon, a stepback week every third week, and a 3-week taper.",
        ],
      };
    case "hansons-marathon-method":
      return {
        heading,
        answer: [
          "This page summarizes the 18-week method and does not reproduce a week-by-week schedule. The outline lists 6 running days, Something of Substance days for speed, strength, tempo, and long runs, cumulative fatigue, and a 16-mile long-run cap. Beginner tempo runs are 5 miles in week 6 and reach 9 miles by week 12, and Advanced tempo runs rise from 6 miles to 10 miles.",
        ],
      };
    default:
      return {
        heading,
        answer: [
          `This page summarizes ${plan.name} and does not reproduce a week-by-week schedule. The outline below is the structure stored with the plan. The original source is `,
          sourceLink(plan),
          ".",
        ],
      };
  }
}

function scheduleCopy(plan: TrainingPlan, questionName: string): { heading: string; intro: string } {
  const heading = `What does the ${questionName} week-by-week schedule include?`;
  switch (plan.slug) {
    case "bridge-to-10k":
      return {
        heading,
        intro:
          "The schedule below is the full 6-week plan: easy runs, one tempo, and a long run in weeks 1–5, then week 6 labeled taper and race, including the 10K. You can set a start date, print it, or download a calendar. No account is required.",
      };
    case "couch-to-5k":
      return {
        heading,
        intro:
          "The schedule below is the full 9-week plan with 3 sessions a week and 27 total workouts, from 60-second jogs in week 1 to 30-minute continuous runs in week 9. You can set a start date, print it, or download a calendar. No account is required.",
      };
    case "base-building-4-week":
      return {
        heading: "What does the 4-week base building schedule include?",
        intro:
          "The schedule below is the full 4-week plan. Sessions are in minutes: easy runs from 20 minutes up to a 40-minute easy run, plus one low-impact cross-train day. You can set a start date, print it, or download a calendar. No account is required.",
      };
    default:
      return {
        heading,
        intro: scheduleIsTimed(plan)
          ? `The schedule below is the full ${plan.durationWeeks}-week plan. Sessions are written in time rather than miles. You can set a start date on this page. No account is required.`
          : `The schedule below is the full ${plan.durationWeeks}-week plan, with ${plan.daysPerWeek} training days in a typical week. You can set a start date, print it, or download a calendar. No account is required.`,
      };
  }
}

function faqs(plan: TrainingPlan): PlanFaq[] {
  switch (plan.slug) {
    case "pfitzinger-18-55":
      return pfitzFaqs(plan);
    case "higdon-marathon-novice-1":
      return higdonFaqs(plan);
    case "hansons-marathon-method":
      return hansonsFaqs(plan);
    case "bridge-to-10k":
      return bridgeFaqs(plan);
    case "couch-to-5k":
      return couchFaqs(plan);
    case "base-building-4-week":
      return baseBuildingFaqs(plan);
    default:
      return genericFaqs(plan);
  }
}

function pfitzFaqs(plan: TrainingPlan): PlanFaq[] {
  return [
    {
      question: "What is Pfitz 18/55?",
      answer: [
        "Pfitz 18/55 is Pete Pfitzinger's advanced 18-week marathon plan from Advanced Marathoning. It peaks at 55 miles a week on five running days. On this page, Pfitz 18/55 and Pfitzinger 18/55 name the same plan. The original source is ",
        sourceLink(plan),
        ".",
      ],
    },
    {
      question: "What workouts does the Pfitz 18/55 overview include?",
      answer: [
        "The outline describes lactate-threshold runs of 4–7 miles at about 15K to half-marathon effort, midweek medium-long runs of 11–15 miles, VO2max intervals in the sharpening phase, and long runs of 20 miles. This page does not list each day of the book.",
      ],
    },
    {
      question: "Does this page include the full Pfitz 18/55 schedule?",
      answer: [
        "No. This is an overview and does not reproduce the book's week-by-week schedule. Use the ",
        sourceLink(plan),
        " link for the original plan.",
      ],
    },
    {
      question: "What mileage do I need before starting Pfitz 18/55?",
      answer: [
        "The listed starting point is already running 30+ miles a week with a 10+ mile long run. The plan records 33 miles in the starting week. If that is more than you run now, compare ",
        link("/plans/higdon-marathon-novice-1", "Hal Higdon Marathon Novice 1"),
        " or the ",
        link("/plans/hansons-marathon-method", "Hansons Marathon Method"),
        ", or use the ",
        link("/#plan-finder", "plan finder"),
        ". If you want help deciding, see ",
        coachLink(plan),
        ".",
      ],
    },
    {
      question: "What paces does this Pfitz 18/55 page give me?",
      answer: [
        "It describes effort, not a pace chart: threshold work at about 15K to half-marathon effort, and long runs at a controlled effort. The ",
        link("/calculator", "pace calculator"),
        " estimates numeric paces from a recent race result.",
      ],
    },
    {
      question: "Is Anystride affiliated with Pete Pfitzinger?",
      answer: [
        "No. Anystride is independent and is not affiliated with Pete Pfitzinger or Human Kinetics. This page is an overview with a link to the book, not an endorsement.",
      ],
    },
  ];
}

function higdonFaqs(plan: TrainingPlan): PlanFaq[] {
  return [
    {
      question: "What is Hal Higdon Marathon Novice 1?",
      answer: [
        "Hal Higdon Marathon Novice 1 is an 18-week beginner marathon plan for a first marathon: 4 runs a week, no speedwork, weekly volume from 15 to 40 miles, and one 20-mile long run in Week 15. This page is a free overview; the original schedule is at ",
        sourceLink(plan),
        ".",
      ],
    },
    {
      question: "Is Hal Higdon Marathon Novice 1 for beginners?",
      answer: [
        "Yes. It is listed as a beginner marathon plan for a first marathon. The starting point is being able to run 3–6 miles comfortably, on 4 running days a week.",
      ],
    },
    {
      question: "Does Hal Higdon Novice 1 include speedwork?",
      answer: [
        "No. The plan is described as finish-focused, with no speedwork, and it is not built for a time goal. It does not prescribe numeric paces. The ",
        link("/calculator", "pace calculator"),
        " can estimate easy paces separately.",
      ],
    },
    {
      question: "How many 20-mile runs are in Hal Higdon Novice 1?",
      answer: [
        "One. The official Hal Higdon Marathon Novice 1 schedule peaks with a single 20-mile long run in Week 15, after building from 6 miles in Week 1 with a stepback week every third week and a 3-week taper.",
      ],
    },
    {
      question: "Is Hal Higdon Novice 1 for a marathon or a half marathon?",
      answer: [
        "This page covers the 18-week Marathon Novice 1 plan (peaking at 40 miles and a 20-mile long run in Week 15). If you want the 12-week 13.1-mile version, see the ",
        link("/plans/higdon-half-novice-1", "Hal Higdon Half Marathon Novice 1 overview"),
        ".",
      ],
    },
    {
      question: "How does Novice 1 compare with Pfitz 18/55 or Hansons?",
      answer: [
        "Novice 1 is 18 weeks and 4 running days, and it records a peak of 40 miles, for beginners. ",
        link("/plans/pfitzinger-18-55", "Pfitz 18/55"),
        " peaks at 55 miles on 5 days and records 33 miles in its first week. The ",
        link("/plans/hansons-marathon-method", "Hansons Marathon Method"),
        " uses 6 running days and caps the long run at 16 miles. The free ",
        link(
          "https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf",
          "Hansons Beginner plan",
        ),
        " peaks at 57.5 miles, and the free ",
        link(
          "https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf",
          "Hansons Advanced plan",
        ),
        " peaks at 61.5 miles. The ",
        link("/#plan-finder", "plan finder"),
        " matches a plan to your mileage and days.",
      ],
    },
    {
      question: "Is Anystride affiliated with Hal Higdon?",
      answer: [
        "No. Anystride is independent and is not affiliated with Hal Higdon. The page summarizes the plan and links to the original. See ",
        coachLink(plan),
        " if you want coaching, which is separate from this plan.",
      ],
    },
  ];
}

function hansonsFaqs(plan: TrainingPlan): PlanFaq[] {
  return [
    {
      question: "Why does the Hansons Marathon Method cap long runs at 16 miles?",
      answer: [
        "The Hansons Marathon Method caps the long run at 16 miles by design on this 18-week plan. It uses 6 running days, Something of Substance workouts, and cumulative fatigue, so the long run is done on tired legs instead of one longer long run.",
      ],
    },
    {
      question: "How does Hansons compare to Pfitzinger 18/55?",
      answer: [
        "Hansons is 18 weeks with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. ",
        link("/plans/pfitzinger-18-55", "Pfitzinger 18/55"),
        " is also 18 weeks, with five running days, 33 miles in week 1, a 55-mile peak, and long runs up to 20 miles. See ",
        link("/compare/pfitz-18-55-vs-hansons", "Pfitz 18/55 vs Hansons"),
        ".",
      ],
    },
    {
      question: "How many days a week is the Hansons Marathon Method?",
      answer: [
        "The Hansons Marathon Method uses 6 running days a week from week 6 on the Beginner plan and every week on the Advanced plan. The 18-week outline lists Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. Listed training time is about 6-8 hours.",
      ],
    },
    {
      question: "Does this page include a Hansons Marathon Method pace chart?",
      answer: [
        "No. This 18-week Hansons plan with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap has no pace chart. Beginner tempos at goal marathon pace are 5 miles in week 6 and reach 9 miles by week 12, and Advanced tempos rise from 6 miles to 10 miles. The ",
        link("/calculator", "pace calculator"),
        " estimates paces from a recent race result, and it is not a Hansons chart.",
      ],
    },
    {
      question: "What mileage do I need to start the Hansons Marathon Method?",
      answer: [
        "On this 18-week plan with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap, Luke Humphrey suggests about 20 miles a week first. The free ",
        link(
          "https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf",
          "Hansons Beginner plan",
        ),
        " records 12 miles in week 1 and a peak of 57.5 miles. The free ",
        link(
          "https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf",
          "Hansons Advanced plan",
        ),
        " peaks at 61.5 miles. If six days a week does not fit, compare ",
        link("/plans/pfitzinger-18-55", "Pfitz 18/55"),
        " or ",
        link("/plans/higdon-marathon-novice-1", "Hal Higdon Marathon Novice 1"),
        ", or use the ",
        link("/#plan-finder", "plan finder"),
        ".",
      ],
    },
    {
      question: "Where is the original Hansons Marathon Method?",
      answer: [
        "This page summarizes the 18-week Hansons plan with 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. It is not the full schedule. The source linked here is ",
        sourceLink(plan),
        ".",
      ],
    },
    {
      question: "Is Anystride affiliated with the Hansons?",
      answer: [
        "No. Anystride is independent and is not affiliated with the Hansons or Luke Humphrey Running. This 18-week overview covers 6 running days, Something of Substance workouts, cumulative fatigue, and a 16-mile long-run cap. See ",
        coachLink(plan),
        " if you want coaching, which is separate from this plan.",
      ],
    },
  ];
}

function bridgeFaqs(plan: TrainingPlan): PlanFaq[] {
  return [
    {
      question: "Who can start the Bridge to 10K plan?",
      answer: [
        "Runners who can comfortably run a 5K. If you are still using walk/run intervals, start with ",
        link("/plans/couch-to-5k", "Couch to 5K"),
        " instead.",
      ],
    },
    {
      question: "How is Bridge to 10K different from Couch to 5K?",
      answer: [
        link("/plans/couch-to-5k", "Couch to 5K"),
        " is a 9-week, 3-day run/walk plan that builds to 30 minutes of continuous running. Bridge to 10K is a 6-week, 4-day running schedule for runners who can already run a 5K, building long runs from 4 to 6 miles before the Week 6 10K.",
      ],
    },
    {
      question: "How many days a week is the Bridge to 10K plan?",
      answer: [
        "Four running days a week for 6 weeks, with 3 rest or cross-training days. Long runs progress from 4 miles in week 1 to 6 miles in week 5 before the 10K race in week 6.",
      ],
    },
    {
      question: "What is the longest run in the Bridge to 10K plan?",
      answer: [
        "The long run is 4 miles in week 1, 4.5 in week 2, 5 in week 3, 5.5 in week 4, and 6 miles in week 5. Week 6 is the 10K race.",
      ],
    },
    {
      question: "Can I print the Bridge to 10K schedule?",
      answer: [
        "Yes. The full 6-week schedule is on this page. You can print it or download a calendar, and no account is required.",
      ],
    },
    {
      question: "What paces does the Bridge to 10K plan use?",
      answer: [
        "The schedule does not list numeric paces. Tempo work is labeled comfortably hard. Use the ",
        link("/calculator", "pace calculator"),
        " with a recent race result.",
      ],
    },
    {
      question: "When should the Bridge to 10K plan start?",
      answer: [
        "Six weeks before the 10K, so the race session in week 6 falls on race week. The ",
        link("/#plan-finder", "plan finder"),
        " can compare this with other ",
        distanceHub(plan.distance),
        ", including the ",
        link("/plans/higdon-10k-intermediate", "Hal Higdon 10K overview"),
        ".",
      ],
    },
    {
      question: "Do I need a coach for the Bridge to 10K plan?",
      answer: [
        "No. The schedule on this page is enough to follow. See ",
        coachLink(plan),
        " if you want someone to adjust the weeks.",
      ],
    },
  ];
}

function couchFaqs(plan: TrainingPlan): PlanFaq[] {
  return [
    {
      question: "How long does Couch to 5K take?",
      answer: [
        "Couch to 5K takes 9 weeks, with 3 sessions per week and 27 total workouts, building to 30 minutes of continuous running. The ",
        link("/guides/couch-to-5k-guide", "Couch to 5K guide"),
        " explains the weekly structure, and ",
        link("/plans/bridge-to-10k", "Bridge to 10K"),
        " is the next step after 5K if you can already run a 5K comfortably.",
      ],
    },
    {
      question: "How do the walking and running intervals step down each week?",
      answer: [
        "Running intervals get longer and walking breaks get shorter or fewer each week on this 9-week, 3-day schedule. Week 1 is 60 seconds of jogging and 90 seconds of walking, eight times. Week 2 is 90 seconds of jogging and 2 minutes of walking, six times. Week 3 repeats 90 seconds of jogging, 90 seconds of walking, 3 minutes of jogging, and 3 minutes of walking, twice. Week 4 uses 3, 5, 3, and 5 minute jogs with walks between them. Week 5 mixes longer jog-walk sets with a 20-minute continuous jog, week 6 mixes longer jog-walk sets with a 25-minute continuous jog, and weeks 7 to 9 are continuous runs of 25, 28, and 30 minutes.",
      ],
    },
    {
      question: "How many days a week is Couch to 5K?",
      answer: [
        "Three sessions a week for 9 weeks, with 27 total workouts and rest days between the sessions in this schedule. The recorded time is about 1.5–2 hours a week.",
      ],
    },
    {
      question: "Will Couch to 5K get me to a 5K?",
      answer: [
        "The 9-week plan builds to 30 minutes of continuous running. How far that takes you depends on your pace. Week 9 includes a session labeled 30 min / 5K, which is a time target on this page, not a promise that every runner covers 5 kilometers.",
      ],
    },
    {
      question: "What is week 1 of Couch to 5K?",
      answer: [
        "Week 1 of this 9-week plan repeats 60 seconds of jogging and 90 seconds of walking, eight times, on each of the three run days. The session note adds a 5-minute brisk-walk warmup and a 5-minute walk cooldown.",
      ],
    },
    {
      question: "Do I need an account to use Couch to 5K?",
      answer: [
        "No. You can follow, print, or download the 9-week calendar from this page without an account. A start date is saved only in this browser.",
      ],
    },
    {
      question: "What should I do after Couch to 5K?",
      answer: [
        "After the 9-week plan, if you can jog 20–30 minutes, the ",
        link("/plans/base-building-4-week", "4-week base-building plan"),
        " is listed for that starting point. If you can run a 5K comfortably, the ",
        link("/plans/bridge-to-10k", "Bridge to 10K plan"),
        " is the next step after 5K: 6 weeks that add a long run and a tempo. The ",
        link("/guides/couch-to-5k-guide", "Couch to 5K guide"),
        " covers what to do next, and the ",
        link("/#plan-finder", "plan finder"),
        " matches plans to your mileage. ",
        coachLink(plan),
        " are optional.",
      ],
    },
    {
      question: "Is Anystride affiliated with the NHS Couch to 5K program?",
      answer: [
        "No. Anystride is independent and is not affiliated with the NHS or Cool Running. The source named for this 9-week schedule is ",
        sourceLink(plan),
        ".",
      ],
    },
  ];
}

const CDC_TALK_TEST = link(
  "https://www.cdc.gov/physical-activity-basics/measuring/index.html",
  "Measuring Physical Activity Intensity",
);

function baseBuildingSections(): PlanIntentSection[] {
  return [
    {
      id: "what",
      heading: "What is base building in running?",
      answer: [
        "Base building in this plan is 4 weeks of easy running before a 5K or 10K plan: 4 days a week, with 3 easy runs and 1 low-impact cross-train day. Easy runs should let you talk in full sentences: the CDC talk test says a person doing moderate-intensity activity can talk but not sing, and a person doing vigorous activity cannot say more than a few words without pausing for breath. Read ",
        link("/guides/base-building-for-runners", "how to build an aerobic base"),
        " to choose the block, and use this page as the schedule.",
      ],
      details: [
        {
          heading: "Does this page include the full 4-week base building schedule?",
          answer: [
            "Yes. The full 4-week schedule is on this page in minutes: easy runs from 20 minutes up to a 40-minute easy run, plus one low-impact cross-train day each week. You can set a start date, print it, or download a calendar with no account.",
          ],
        },
      ],
    },
    {
      id: "who",
      heading: "Who is the 4-week base building plan for?",
      answer: [
        "This is a base block before a 5K or 10K plan, for runners who can already jog 20 to 30 minutes. It is not a 5K race plan.",
      ],
    },
    {
      id: "easy",
      heading: "How do I know my base building runs are easy enough?",
      answer: [
        "Easy base runs should let you talk in full sentences the whole time. The CDC page ",
        CDC_TALK_TEST,
        " (as of Dec 2, 2026) says that during moderate-intensity activity a person can talk but not sing, and during vigorous activity they cannot say more than a few words without pausing for breath. This page does not list numeric paces, and the ",
        link("/calculator", "pace calculator"),
        " estimates them from a recent race result.",
      ],
    },
    {
      id: "duration",
      heading: "How long is the 4-week base building plan?",
      answer: [
        "The plan is 4 weeks, with 4 training days a week and about 2 to 3 hours of training. Each week has 3 easy runs and 1 low-impact cross-train day.",
      ],
    },
    {
      id: "volume",
      heading: "How long are the runs in the 4-week base building plan?",
      answer: [
        "The schedule is written in minutes, not miles, and the longest session is a 40-minute easy run in week 4. Easy running time is 65 minutes in week 1 and 100 minutes in week 4. The cross-train day is low-impact and listed as 20 to 40 minutes.",
      ],
    },
    {
      id: "after",
      heading: "What should I do after the 4-week base building plan?",
      answer: [
        "Finish this block, then start a 5K or 10K plan the next week if you meet that plan's starting point. The ",
        link("/plans/bridge-to-10k", "Bridge to 10K plan"),
        " is for runners who can comfortably run a 5K. If you cannot yet jog 20 to 30 minutes, ",
        link("/plans/couch-to-5k", "start with Couch to 5K"),
        ", which starts from being able to walk briskly for 30 minutes.",
      ],
    },
    {
      id: "start",
      heading: "When should I start the 4-week base building plan for a race?",
      answer: [
        "Finish it the week before your race plan starts. For example, start it 4 weeks before week 1 of a 5K or 10K plan.",
      ],
    },
  ];
}

function baseBuildingFaqs(plan: TrainingPlan): PlanFaq[] {
  return [
    {
      question: "What is base building in running?",
      answer: [
        "On this plan, base building is 4 weeks of easy running before a 5K or 10K plan: 4 days a week, with 3 easy runs and 1 low-impact cross-train day. Easy runs should let you talk in full sentences.",
      ],
    },
    {
      question: "How do I know my base building runs are easy enough?",
      answer: [
        "Easy base runs should let you talk in full sentences the whole time. The CDC talk test says that during moderate-intensity activity a person can talk but not sing, and during vigorous activity they cannot say more than a few words without pausing for breath.",
      ],
    },
    {
      question: "What should I do after the 4-week base building plan?",
      answer: [
        "Move to a 5K or 10K plan the week after you finish, if you meet that plan's starting point. Bridge to 10K is for runners who can comfortably run a 5K. If you cannot yet jog 20 to 30 minutes, Couch to 5K comes first, and it starts from a brisk 30-minute walk.",
      ],
    },
    {
      question: "When should I start the 4-week base building plan for a race?",
      answer: [
        "Finish it the week before your race plan starts. For example, start it 4 weeks before week 1 of a 5K or 10K plan, and ",
        link("/#plan-finder", "compare 5K and 10K plans in the plan finder"),
        ".",
      ],
    },
    {
      question: "Is the 4-week base building plan a 5K race plan?",
      answer: [
        "No. It is a base block you finish before a 5K or 10K plan. The listed starting point is being able to jog 20 to 30 minutes.",
      ],
    },
    {
      question: "Do I need an account to follow this schedule?",
      answer: [
        "No. The schedule is free on this page, and you can set a start date, print it, or download a calendar with no account. See ",
        coachLink(plan),
        " if you want help adjusting a week.",
      ],
    },
  ];
}

function genericFaqs(plan: TrainingPlan): PlanFaq[] {
  const name = searchedName(plan);
  const related = relatedPlans(plan);
  const volume = scheduleIsTimed(plan)
    ? `The schedule is written in minutes, not miles. ${volumeSentence(plan)} The biggest session listed is ${plan.peakWorkout}.`
    : `${volumeSentence(plan)} The biggest session listed is ${plan.peakWorkout}.`;
  const compare: TextPart[] = related.length
    ? [
        " Related plans at the same distance include ",
        ...related.flatMap((item, index) => {
          const piece: TextPart[] = [link(`/plans/${item.slug}`, item.name)];
          if (index < related.length - 1) {
            const lastGap = index === related.length - 2;
            piece.push(lastGap ? (related.length === 2 ? " and " : ", and ") : ", ");
          }
          return piece;
        }),
        ".",
      ]
    : [];

  return [
    {
      question: `How long is the ${name} plan?`,
      answer: [
        `${plan.name} is ${plan.durationWeeks} weeks, with ${plan.daysPerWeek} training days a week and about ${plan.timePerWeek} of training.`,
      ],
    },
    {
      question: `How many miles a week does the ${name} plan peak at?`,
      answer: [volume],
    },
    {
      question: `Who is the ${name} plan for?`,
      answer: [
        `It is ${article(plan.level)} ${plan.level} ${DISTANCE_PROSE[plan.distance]} plan. The listed starting point is: ${plan.prerequisite}. It is listed for ${joinList(plan.bestFor)}.`,
      ],
    },
    {
      question: `When should I start the ${name} plan?`,
      answer: [
        `Count back ${plan.durationWeeks} weeks from race day to start week 1. The `,
        link("/#plan-finder", "plan finder"),
        " compares it with other ",
        distanceHub(plan.distance),
        ".",
      ],
    },
    {
      question: `What paces does the ${name} plan use?`,
      answer: [
        "This page does not assign numeric paces. The ",
        link("/calculator", "pace calculator"),
        " estimates training paces from a recent race result. If you want someone to adjust the work, see ",
        coachLink(plan),
        ".",
      ],
    },
    {
      question: plan.kind === "explainer"
        ? `Where is the full ${name} schedule?`
        : `Where is the ${name} week-by-week schedule?`,
      answer: plan.kind === "explainer"
        ? [
            "This page summarizes the plan and does not reproduce a week-by-week schedule. The original source is ",
            sourceLink(plan),
            ".",
            ...compare,
          ]
        : [
            "The full schedule is on this page. You can set a start date, print it, or download a calendar without an account.",
            ...compare,
          ],
    },
  ];
}
