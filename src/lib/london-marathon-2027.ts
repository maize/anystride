import { LEVEL_LABELS } from "@/data/types";
import { formatCivilDate, trainingStartDate } from "@/lib/race-training-block";
import { getPlanBySlug } from "@/lib/plans";
import { getRaceBySlug } from "@/lib/races";

/** London Marathon 2027 page revision after the 2027-01-02 content edit. */
export const LONDON_MARATHON_2027_SLUG = "london-marathon-2027";

export const londonMarathon2027Updated = "2027-01-02";

export const LONDON_MARATHON_2027_TITLE =
  "London Marathon 2027 Date: April 24 and 25, and Training Plans";

export const LONDON_MARATHON_2027_DESCRIPTION =
  "London Marathon 2027 date: Saturday, April 24 and Sunday, April 25, 2027. Official start, finish, two-day format, and marathon training plan suggestions.";

export const LONDON_MARATHON_2027_WHY =
  "The 2027 TCS London Marathon is a one-off two-day event on Saturday, April 24 and Sunday, April 25, 2027. London Marathon Events says the Double will welcome 100,000 participants across the two days on the same route from Greenwich to Westminster.";

export const LONDON_MARATHON_2027_TLDR =
  "The London Marathon 2027 date is Saturday, April 24 and Sunday, April 25, 2027. London Marathon Events says this is a one-off two-day TCS London Marathon, with 100,000 participants across both days on the same route from Greenwich to Westminster.";

export const LONDON_MARATHON_2027_ANSWER_FIRST =
  "The London Marathon 2027 is on Saturday, April 24 and Sunday, April 25, 2027, according to London Marathon Events. Participants run on one assigned day. Anystride is independent and not affiliated with London Marathon Events.";

export const LONDON_MARATHON_2027_DATE_QUESTION = "When is the London Marathon 2027?";

export const LONDON_MARATHON_2027_DATE_ANSWER =
  "The London Marathon 2027 date is Saturday, April 24 and Sunday, April 25, 2027. London Marathon Events lists those two days for this one-off Double edition.";

export const LONDON_MARATHON_2027_NEXT_QUESTION = "When is the next London Marathon?";

export const LONDON_MARATHON_2027_NEXT_ANSWER =
  "As of January 2, 2027, the next TCS London Marathon is the 2027 Double on Saturday, April 24 and Sunday, April 25. The 2026 race has already taken place. Check London Marathon Events for any later change.";

export const LONDON_MARATHON_2027_COURSE_QUESTION =
  "Where does the London Marathon 2027 start and finish?";

export const LONDON_MARATHON_2027_COURSE_ANSWER =
  "The 2027 start line is Greenwich/Blackheath, according to London Marathon Events. The route runs from Greenwich to Westminster. On Saturday the Finish Line is on The Mall. On Sunday the secondary Finish Line is in Green Park.";

export const LONDON_MARATHON_2027_DAYS_QUESTION =
  "How do the two days of the London Marathon 2027 work?";

export const LONDON_MARATHON_2027_DAYS_ANSWER =
  "London Marathon Events says both days use the same route, and you can run the in-person race on only one day. Saturday is likely to start at 09:00 and close at 17:30. Sunday is likely to start at 09:30.";

export const LONDON_MARATHON_2027_PLAN_QUESTION =
  "What training plan should I use for the London Marathon 2027?";

export const LONDON_MARATHON_2027_PLAN_ANSWER =
  "Anystride lists three 18-week marathon plans: Hal Higdon Marathon Novice 1, Hansons Marathon Method, and Pfitzinger 18/55. Pick by current mileage and how many days you can run. These are suggestions, not a required schedule.";

export const LONDON_MARATHON_2027_SOURCES = {
  faqs: {
    label: "London Marathon Events: 2027 TCS London Marathon Double FAQs",
    url: "https://www.londonmarathonevents.co.uk/london-marathon/2027-tcs-london-marathon-double-faqs",
  },
  overview: {
    label: "London Marathon Events: Event overview",
    url: "https://www.londonmarathonevents.co.uk/london-marathon/event-overview",
  },
  announce: {
    label: "London Marathon Events: Announcing the 2027 Double TCS London Marathon",
    url: "https://www.londonmarathonevents.co.uk/london-marathon/article/announcing-2027-tcs-london-marathon-double-two-days-one-event-100000-people",
  },
  history2026: {
    label: "London Marathon Events: 2026 TCS London Marathon makes sporting history",
    url: "https://www.londonmarathonevents.co.uk/london-marathon/article/2026-tcs-london-marathon-makes-sporting-history-sawe-breaks-landmark-two",
  },
} as const;

export const LONDON_MARATHON_2027_PLAN_ROWS = [
  {
    slug: "higdon-marathon-novice-1",
    label: "Hal Higdon Marathon Novice 1",
    fit: "want a finish-focused plan with no speedwork and long runs up to 20 miles",
  },
  {
    slug: "hansons-marathon-method",
    label: "Hansons Marathon Method",
    fit: "can run often and want goal-pace tempo runs with a 16-mile long run cap",
  },
  {
    slug: "pfitzinger-18-55",
    label: "Pfitzinger 18/55",
    fit: "already run solid mileage and want a plan peaking at 55 miles (89 km) a week",
  },
] as const;

export function isLondonMarathon2027(slug: string): boolean {
  return slug === LONDON_MARATHON_2027_SLUG;
}

export function londonMarathon2027Faqs(): { q: string; a: string }[] {
  return [
    { q: LONDON_MARATHON_2027_DATE_QUESTION, a: LONDON_MARATHON_2027_DATE_ANSWER },
    { q: LONDON_MARATHON_2027_NEXT_QUESTION, a: LONDON_MARATHON_2027_NEXT_ANSWER },
    { q: LONDON_MARATHON_2027_COURSE_QUESTION, a: LONDON_MARATHON_2027_COURSE_ANSWER },
    { q: LONDON_MARATHON_2027_DAYS_QUESTION, a: LONDON_MARATHON_2027_DAYS_ANSWER },
    { q: LONDON_MARATHON_2027_PLAN_QUESTION, a: LONDON_MARATHON_2027_PLAN_ANSWER },
  ];
}

export function londonMarathon2027PlanRows() {
  return LONDON_MARATHON_2027_PLAN_ROWS.map((row) => {
    const plan = getPlanBySlug(row.slug);
    if (!plan) throw new Error(`No plan for London 2027 row: ${row.slug}`);
    return {
      href: `/plans/${plan.slug}`,
      label: row.label,
      level: LEVEL_LABELS[plan.level],
      schedule: `${plan.durationWeeks} weeks, ${plan.daysPerWeek} days a week`,
      weeks: plan.durationWeeks,
      fit: row.fit,
    };
  });
}

export function londonMarathon2027SuggestedStarts() {
  const race = getRaceBySlug(LONDON_MARATHON_2027_SLUG);
  if (!race) throw new Error("London Marathon 2027 race record is missing");
  const rows = londonMarathon2027PlanRows();
  const weeks = rows[0]?.weeks;
  if (weeks == null || rows.some((row) => row.weeks !== weeks)) {
    throw new Error("London 2027 marathon plans do not share one length");
  }
  const saturday = "2027-04-24";
  const sunday = race.date;
  return {
    weeks,
    saturdayRace: formatCivilDate(saturday, true),
    sundayRace: formatCivilDate(sunday, true),
    saturdayStart: formatCivilDate(trainingStartDate(saturday, weeks), true),
    sundayStart: formatCivilDate(trainingStartDate(sunday, weeks), true),
    saturdayStartIso: trainingStartDate(saturday, weeks),
    sundayStartIso: trainingStartDate(sunday, weeks),
  };
}
