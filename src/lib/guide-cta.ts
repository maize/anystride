import { getGuideBySlug } from "@/lib/guides";
import { getPlanBySlug } from "@/lib/plans";
import { planPagePath, planSignUpHref } from "@/lib/plan-cta";
import { PLAN_FINDER_HREF } from "@/lib/racer-page";
import type { GuidePlanCtaCopy } from "@/lib/guide-cta-params";

export {
  GUIDE_CTA_POSITIONS,
  GUIDE_CTA_TARGETS,
  guideCtaParameters,
  type GuideCtaPosition,
  type GuideCtaTarget,
  type GuidePlanCtaCopy,
} from "@/lib/guide-cta-params";

const GUIDE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Obvious plan fits only. Guides that cover several distances, general form,
 * weather or recovery without a single next plan use the homepage plan finder.
 * `null` means the finder.
 */
export const GUIDE_PLAN_CTA_MAP: Record<string, string | null> = {
  "how-long-to-train-for-a-race": null,
  "training-paces-explained": null,
  "how-to-choose-a-training-plan": null,
  "couch-to-5k-guide": "couch-to-5k",
  "fueling-for-long-runs": "higdon-marathon-novice-1",
  "marathon-taper": "higdon-marathon-novice-1",
  "hitting-the-wall-marathon": "higdon-marathon-novice-1",
  "running-in-heat": null,
  "strength-training-for-runners": null,
  "running-cadence": null,
  "run-walk-method": "couch-to-5k",
  "negative-splits": null,
  "what-is-a-tempo-run": "bridge-to-10k",
  "rest-days-for-runners": null,
  "treadmill-vs-outdoor-running": null,
  "base-building-for-runners": "base-building-4-week",
  "hill-training-for-runners": null,
  "injury-prevention-for-runners": null,
  "interval-training-for-runners": "higdon-10k-intermediate",
  "running-in-cold-weather": null,
  "post-marathon-recovery": "base-building-4-week",
  "heart-rate-training-for-runners": null,
  "how-to-breathe-while-running": null,
};

export function isGuideSlug(value: string) {
  return GUIDE_SLUG.test(value) && value.length <= 100;
}

export function isCleanPublicHref(href: string) {
  return href.startsWith("/") && !href.startsWith("//") && !href.includes("?") && !href.includes("utm_");
}

function mappedPlanSlug(guideSlug: string) {
  if (!Object.hasOwn(GUIDE_PLAN_CTA_MAP, guideSlug)) return undefined;
  return GUIDE_PLAN_CTA_MAP[guideSlug];
}

/** Server-ready copy for the shared guide CTA. Unknown guides return null. */
export function guidePlanCta(guideSlug: string): GuidePlanCtaCopy | null {
  if (!isGuideSlug(guideSlug) || !getGuideBySlug(guideSlug)) return null;
  const planSlug = mappedPlanSlug(guideSlug);
  if (planSlug === undefined) return null;

  if (planSlug) {
    const plan = getPlanBySlug(planSlug);
    const href = planPagePath(planSlug);
    if (!plan || !href || !isCleanPublicHref(href)) return null;
    const explainer = plan.kind === "explainer";
    return {
      guideSlug,
      primaryTarget: "plan",
      primaryHref: href,
      primaryLabel: "Start this plan",
      eyebrow: "Free training plan",
      title: `Start ${plan.name}`,
      body: explainer
        ? "Set a start date on the plan page and download week markers. Daily workouts from the book are not included."
        : "Set a start date on the plan page. Progress stays in this browser. No account is required.",
      accountHref: planSignUpHref(href),
      accountLabel: "Save it with a free account",
    };
  }

  if (!isCleanPublicHref(PLAN_FINDER_HREF)) return null;
  return {
    guideSlug,
    primaryTarget: "finder",
    primaryHref: PLAN_FINDER_HREF,
    primaryLabel: "Find a training plan",
    eyebrow: "Free training plans",
    title: "Find a free plan",
    body: "A few questions on the homepage match a plan to your distance, mileage and running days. No account needed.",
    accountHref: "/account/sign-up",
    accountLabel: "Create a free account",
  };
}
