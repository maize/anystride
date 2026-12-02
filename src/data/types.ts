export type Distance = "5k" | "10k" | "half-marathon" | "marathon" | "ultra";

export type Level = "beginner" | "intermediate" | "advanced";

export type Intensity = "low" | "moderate" | "high";

export type WorkoutType =
  | "rest"
  | "walk-run"
  | "easy"
  | "long"
  | "tempo"
  | "interval"
  | "cross"
  | "race";

export interface Workout {
  type: WorkoutType;
  /** Short label shown in the schedule cell, e.g. "3 mi easy" or "Rest". */
  label: string;
  /** Optional extra guidance shown on hover / detail. */
  note?: string;
}

export interface PlanWeek {
  week: number;
  /** Optional theme for the week, e.g. "Build" or "Taper". */
  focus?: string;
  /** Exactly 7 entries, Monday → Sunday. */
  days: Workout[];
}

export interface TrainingPlan {
  slug: string;
  name: string;
  distance: Distance;
  level: Level;
  durationWeeks: number;
  daysPerWeek: number;
  summary: string;
  /** One-line "start this if you can already…" prerequisite. */
  prerequisite: string;
  /** Rough weekly time commitment, e.g. "1.5–2.5 hrs". */
  timePerWeek: string;
  /** How much hard/fast running the plan asks for. */
  intensity: Intensity;
  /** The biggest session you build up to, e.g. "30-min continuous run". */
  peakWorkout: string;
  /** Short bullets: who this plan is a great fit for. */
  bestFor: string[];
  /**
   * Weekly running volume in MILES, used by the recommender to match a plan to a
   * runner's current mileage. `start` = first week, `peak` = biggest week.
   */
  weeklyVolume: { start: number; peak: number };
  /** Attribution + link to the community source / methodology. */
  source: { name: string; url: string };
  /** Why the running community recommends this plan. */
  communityNote?: string;
  /**
   * Optional on-page wording for /plans/[slug].
   * Cards, the recommender, and filters keep using name, summary, distance, and level.
   * Set this only when the shared plan template would misstate the page.
   * Plans that omit it render the shared template unchanged.
   */
  pageOverrides?: {
    /** Replaces the H1. The title tag stays in plan-page-metadata. */
    heading?: string;
    /** First paragraph under the H1. Cards still use `summary`. */
    lede?: string;
    /** Markdown-mirror Updated date. Other plans keep the shared plan revision. */
    updated?: string;
  };
  /**
   * "full" plans ship the complete week-by-week schedule in `weeks`.
   * "explainer" plans are popular copyrighted plans we describe (philosophy,
   * structure, pros/cons) and link out to, rather than reproduce verbatim.
   */
  kind: "full" | "explainer";
  /** Present on "full" plans. */
  weeks?: PlanWeek[];
  /** Present on "explainer" plans: a few lines describing the weekly structure. */
  outline?: string[];
  /** Explainer plans: strengths and trade-offs the community debates. */
  pros?: string[];
  cons?: string[];
}

export const INTENSITY_LABELS: Record<Intensity, string> = {
  low: "Low",
  moderate: "Moderate",
  high: "High",
};

export const DISTANCE_LABELS: Record<Distance, string> = {
  "5k": "5K",
  "10k": "10K",
  "half-marathon": "Half Marathon",
  marathon: "Marathon",
  ultra: "Ultra",
};

export const LEVEL_LABELS: Record<Level, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const WORKOUT_LABELS: Record<WorkoutType, string> = {
  rest: "Rest",
  "walk-run": "Walk/Run",
  easy: "Easy",
  long: "Long",
  tempo: "Tempo",
  interval: "Intervals",
  cross: "Cross-train",
  race: "Race",
};

/** Display order for filters and listings. */
export const DISTANCE_ORDER: Distance[] = [
  "5k",
  "10k",
  "half-marathon",
  "marathon",
  "ultra",
];

export const LEVEL_ORDER: Level[] = ["beginner", "intermediate", "advanced"];
