import { RACE_TRAINING_BLOCKS, type RaceTrainingBlockSpec, type RaceTrainingLink } from "@/data/race-training-blocks";
import { LEVEL_LABELS } from "@/data/types";
import { getAllPlans, getPlanBySlug } from "@/lib/plans";
import { getRaceBySlug } from "@/lib/races";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type InlinePart = string | RaceTrainingLink;

export type RaceTrainingRow = {
  href: string;
  label: string;
  level: string;
  schedule: string;
  fit: string;
};

export type RaceTrainingBlock = {
  slug: string;
  question: string;
  answer: string;
  intro: InlinePart[];
  plansHeading: string;
  columns: RaceTrainingBlockSpec["columns"];
  rows: RaceTrainingRow[];
  compare: InlinePart[];
  coachHeading: string;
  coach: InlinePart[];
  source: InlinePart[];
};

type CivilDate = { year: number; month: number; day: number };

function parseCivilDate(iso: string): CivilDate {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) throw new Error(`Invalid civil date: ${iso}`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) {
    throw new Error(`Invalid civil date: ${iso}`);
  }
  return { year, month, day };
}

/** Shift a YYYY-MM-DD civil date by a whole number of days. */
export function addCivilDays(iso: string, days: number): string {
  if (!Number.isInteger(days)) throw new Error(`Invalid day offset: ${days}`);
  const { year, month, day } = parseCivilDate(iso);
  const utc = new Date(Date.UTC(year, month - 1, day));
  utc.setUTCDate(utc.getUTCDate() + days);
  const shiftedMonth = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const shiftedDay = String(utc.getUTCDate()).padStart(2, "0");
  return `${utc.getUTCFullYear()}-${shiftedMonth}-${shiftedDay}`;
}

/**
 * First day of week 1 when race day is the day after week `weeks`.
 * An 18-week plan therefore starts 126 days before race day.
 */
export function trainingStartDate(raceDate: string, weeks: number): string {
  if (!Number.isInteger(weeks) || weeks < 1) throw new Error(`Invalid plan length: ${weeks}`);
  return addCivilDays(raceDate, -weeks * 7);
}

/** "Monday, April 19, 2027" or "December 14, 2026". Uses the civil date, not a timezone. */
export function formatCivilDate(iso: string, withWeekday: boolean): string {
  const { year, month, day } = parseCivilDate(iso);
  const body = `${MONTHS[month - 1]} ${day}, ${year}`;
  if (!withWeekday) return body;
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday}, ${body}`;
}

export function inlineText(parts: readonly InlinePart[]): string {
  return parts.map((part) => (typeof part === "string" ? part : part.label)).join("");
}

function sameSlugs(left: string[], right: string[]): boolean {
  if (left.length !== right.length) return false;
  const sortedLeft = [...left].sort();
  const sortedRight = [...right].sort();
  return sortedLeft.every((slug, index) => slug === sortedRight[index]);
}

/**
 * Server-rendered training block for a race slug.
 * Returns undefined when this slug has no editorial entry, so other race pages stay unchanged.
 */
export function getRaceTrainingBlock(slug: string): RaceTrainingBlock | undefined {
  const spec = RACE_TRAINING_BLOCKS[slug];
  if (!spec) return undefined;

  const race = getRaceBySlug(slug);
  if (!race) throw new Error(`No race for training block: ${slug}`);

  const plans = spec.plans.map((row) => {
    const plan = getPlanBySlug(row.slug);
    if (!plan) throw new Error(`No plan for training block row: ${row.slug}`);
    return { row, plan };
  });
  const marathonPlans = getAllPlans().filter((plan) => plan.distance === "marathon");
  if (!sameSlugs(marathonPlans.map((plan) => plan.slug), plans.map(({ plan }) => plan.slug))) {
    throw new Error(`Training block for ${slug} must list every marathon plan`);
  }
  if (marathonPlans.length !== 3) {
    throw new Error(`Training copy says three marathon plans, found ${marathonPlans.length}`);
  }
  const weeks = plans[0]?.plan.durationWeeks;
  if (weeks == null || plans.some(({ plan }) => plan.durationWeeks !== weeks)) {
    throw new Error(`Training block plans for ${slug} do not share one length`);
  }

  const raceDay = formatCivilDate(race.date, true);
  const startWeek = formatCivilDate(trainingStartDate(race.date, weeks), false);
  const checked = formatCivilDate(spec.checkedOn, false);
  const answer = `The ${spec.raceLabel} is on ${raceDay}, according to the ${spec.sourceShort} (as of ${checked}). An ${weeks}-week marathon plan starts the week of ${startWeek}, so race day comes right after week ${weeks}.`;

  return {
    slug,
    question: spec.question,
    answer,
    intro: [
      `All three marathon plans on Anystride run ${weeks} weeks. Pick by how many days you can run and how much mileage you already handle. Not sure? The `,
      spec.planFinder,
      " matches you in a few questions.",
    ],
    plansHeading: spec.plansHeading,
    columns: spec.columns,
    rows: plans.map(({ row, plan }) => ({
      href: `/plans/${plan.slug}`,
      label: row.label,
      level: LEVEL_LABELS[plan.level],
      schedule: `${plan.durationWeeks} weeks, ${plan.daysPerWeek} days a week`,
      fit: row.fit,
    })),
    compare: ["Deciding between the last two? Read ", spec.compare, "."],
    coachHeading: spec.coachHeading,
    coach: [
      "Browse ",
      spec.coachCity,
      " or the full ",
      spec.coachDirectory,
      " if you would rather have someone adjust the plan to you.",
    ],
    source: ["Race date source: ", spec.source, `, checked ${checked}. ${spec.sourceNote}`],
  };
}
