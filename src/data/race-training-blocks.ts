/**
 * Editorial "when to start" blocks for race pages, keyed by race slug.
 * Kept out of races.ts so a races-update job can refresh schedule, field,
 * and verification data without removing this copy.
 */

export type RaceTrainingLink = {
  href: string;
  label: string;
};

export type RaceTrainingPlanRow = {
  slug: string;
  label: string;
  /** Completes the "Best if you" column. */
  fit: string;
};

export type RaceTrainingBlockSpec = {
  question: string;
  /** Name used in the answer sentence, which differs from the page H1. */
  raceLabel: string;
  sourceShort: string;
  /** Civil date the race date was checked. */
  checkedOn: string;
  plansHeading: string;
  columns: readonly [string, string, string, string];
  coachHeading: string;
  planFinder: RaceTrainingLink;
  compare: RaceTrainingLink;
  coachCity: RaceTrainingLink;
  coachDirectory: RaceTrainingLink;
  source: RaceTrainingLink;
  sourceNote: string;
  plans: readonly RaceTrainingPlanRow[];
};

export const RACE_TRAINING_BLOCKS: Record<string, RaceTrainingBlockSpec> = {
  "boston-marathon-2027": {
    question: "When should you start training for the 2027 Boston Marathon?",
    raceLabel: "2027 Boston Marathon",
    sourceShort: "B.A.A.",
    checkedOn: "2026-12-13",
    plansHeading: "Marathon plans that fit Boston 2027",
    columns: ["Plan", "Level", "Weeks and days", "Best if you"],
    coachHeading: "Want a coach for Boston?",
    planFinder: { href: "/#plan-finder", label: "plan finder" },
    compare: { href: "/compare/pfitz-18-55-vs-hansons", label: "Pfitz 18/55 vs Hansons" },
    coachCity: { href: "/running-coaches/boston", label: "running coaches in Boston" },
    coachDirectory: { href: "/coaches", label: "coach directory" },
    source: {
      href: "https://www.baa.org/news/registration-updates-and-information-announced-for-2027-boston-marathon-presented-by-bank-of-america/",
      label: "B.A.A., 131st Boston Marathon",
    },
    sourceNote: "Anystride is independent and not affiliated with the B.A.A. or the plan authors.",
    plans: [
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
    ],
  },
};
