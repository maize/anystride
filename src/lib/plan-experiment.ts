/**
 * Anonymous start-CTA experiment.
 * Add a slug to enroll another plan page later. Do not put visitor data in the variant.
 */
import {
  assignExperimentVariant,
  experimentBootScript,
  randomUnitInterval,
  readExperimentVariant,
  writeExperimentCookie,
  EXPERIMENT_COOKIE,
  EXPERIMENT_MAX_AGE,
  type ExperimentPersistence,
  type ExperimentVariant,
} from "@/lib/experiment-cookie";

export const PLAN_START_EXPERIMENT_ID = "plan_start_cta" as const;
export const PLAN_EXPERIMENT_STORAGE_KEY = "anystride:experiment:plan_start_cta";
export const PLAN_EXPERIMENT_COOKIE = EXPERIMENT_COOKIE;
export const PLAN_EXPERIMENT_MAX_AGE = EXPERIMENT_MAX_AGE;
export type { ExperimentPersistence };
export { randomUnitInterval };

/**
 * Runs before paint on enrolled plan pages. It only writes this experiment's
 * anonymous variant so the reserved slot can collapse for control without a jump.
 * Other experiment tokens already in the shared cookie are left in place.
 * Keep this free of plan copy, dates, and visitor data.
 */
export const PLAN_START_BOOT_SCRIPT = experimentBootScript({
  storageKey: PLAN_EXPERIMENT_STORAGE_KEY,
  experimentId: PLAN_START_EXPERIMENT_ID,
  datasetKey: "planStart",
});

export const PLAN_START_EXPERIMENT_SLUGS = ["pfitzinger-18-55"] as const;

export const PLAN_EXPERIMENT_VARIANTS = ["control", "treatment"] as const;
export type PlanExperimentVariant = ExperimentVariant;

const ENROLLED = new Set<string>(PLAN_START_EXPERIMENT_SLUGS);

export function planExperimentEnabled(slug: string) {
  return ENROLLED.has(slug);
}

export interface PlanAlternative {
  href: string;
  label: string;
}

/** Secondary next step for visitors who are not going to start this plan. */
export function planExperimentAlternatives(slug: string): PlanAlternative[] {
  if (slug === "pfitzinger-18-55") {
    return [
      { href: "/plans/higdon-marathon-novice-1", label: "Hal Higdon Marathon Novice 1" },
      { href: "/plans/hansons-marathon-method", label: "Hansons Marathon Method" },
      { href: "/coaching/focus/marathon", label: "Marathon coaches" },
    ];
  }
  return [{ href: "/coaches", label: "Find a coach" }];
}

export function planStartModuleCopy(kind: "full" | "explainer", durationWeeks: number) {
  if (kind === "full") {
    return "Set a start date on this page. You can then download the calendar and keep progress in this browser. No account is required.";
  }
  const weeks = Number.isInteger(durationWeeks) && durationWeeks > 0 ? durationWeeks : 0;
  return `Pick the date week 1 begins. Anystride saves it in this browser. You can then download a ${weeks}-week calendar of week markers. Daily workouts from the book are not included.`;
}

export function parsePlanExperimentVariant(value: string | null | undefined): PlanExperimentVariant | null {
  return readExperimentVariant(value, PLAN_START_EXPERIMENT_ID, { legacyBare: true });
}

export function planExperimentCookieValue(variant: PlanExperimentVariant) {
  return writeExperimentCookie(null, PLAN_START_EXPERIMENT_ID, variant);
}

/** Uniform draw on [0, 1). Values outside that range stay on control. */
export function assignPlanExperimentVariant(randomUnit: number): PlanExperimentVariant {
  return assignExperimentVariant(randomUnit);
}

/** Funnel events that should carry a plan assignment whenever this browser has one. */
export const PLAN_FUNNEL_EVENTS = [
  "plan_experiment_exposure",
  "plan_activation_view",
  "plan_activation_start",
  "plan_activation_abandon",
  "plan_activated",
  "plan_calendar_download",
] as const;

export function isPlanFunnelEvent(event: string) {
  return (PLAN_FUNNEL_EVENTS as readonly string[]).includes(event);
}

/**
 * Existing assignment only. Local storage wins, then the shared cookie.
 * Does not draw or write a variant, so another page cannot enroll the visitor.
 */
export function storedPlanExperimentVariant(): PlanExperimentVariant | null {
  if (typeof window === "undefined") return null;
  let local: string | null = null;
  try {
    local = window.localStorage.getItem(PLAN_EXPERIMENT_STORAGE_KEY);
  } catch {
    local = null;
  }
  const fromLocal = parsePlanExperimentVariant(local);
  if (fromLocal) return fromLocal;
  if (typeof document === "undefined") return null;
  try {
    const prefix = `${PLAN_EXPERIMENT_COOKIE}=`;
    const raw = document.cookie.split("; ").find((part) => part.startsWith(prefix));
    if (!raw) return null;
    return parsePlanExperimentVariant(decodeURIComponent(raw.slice(prefix.length)));
  } catch {
    return null;
  }
}

/**
 * Public slug plus the experiment enum, when this browser already has one.
 * A passed variant wins. Otherwise the stored assignment is used, including
 * after a reload, a sign-in redirect, or a start on a page that is not enrolled.
 * Dates, mileage and contact fields are not accepted here. No assignment means
 * the experiment keys are omitted, not sent blank.
 */
export function planActivationParameters(slug: string, variant: PlanExperimentVariant | null = null) {
  const params: Record<string, string> = { plan_slug: slug };
  const assigned = variant === "control" || variant === "treatment" ? variant : storedPlanExperimentVariant();
  if (assigned) {
    params.experiment = PLAN_START_EXPERIMENT_ID;
    params.variant = assigned;
  }
  return params;
}

/** Fills a missing plan assignment at send time. An empty string does not count as one. */
export function withStoredPlanExperiment(event: string, parameters: Record<string, unknown>) {
  if (!isPlanFunnelEvent(event)) return parameters;
  if (parameters.experiment === PLAN_START_EXPERIMENT_ID && (parameters.variant === "control" || parameters.variant === "treatment")) {
    return parameters;
  }
  const stored = storedPlanExperimentVariant();
  if (!stored) return parameters;
  return { ...parameters, experiment: PLAN_START_EXPERIMENT_ID, variant: stored };
}

/**
 * Local storage wins when both are present, so the assignment stays stable.
 * The stored strings are only `control` or `treatment` (cookie uses the experiment prefix).
 * A homepage token already in the cookie is written back unchanged.
 */
export function resolvePlanExperimentVariant(
  storage: ExperimentPersistence,
  randomUnit: number,
): PlanExperimentVariant {
  const variant = parsePlanExperimentVariant(storage.getLocal())
    ?? parsePlanExperimentVariant(storage.getCookie())
    ?? assignPlanExperimentVariant(randomUnit);
  storage.setLocal(variant);
  storage.setCookie(writeExperimentCookie(storage.getCookie(), PLAN_START_EXPERIMENT_ID, variant));
  return variant;
}
