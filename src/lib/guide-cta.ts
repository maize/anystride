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
 * Only guides that are literally about a full Anystride plan.
 * Every other guide, including guides added later, uses the plan finder.
 */
export const GUIDE_PLAN_CTA_MAP: Record<string, string> = {
  "couch-to-5k-guide": "couch-to-5k",
  "base-building-for-runners": "base-building-4-week",
};

export function isGuideSlug(value: string) {
  return GUIDE_SLUG.test(value) && value.length <= 100;
}

export function isCleanPublicHref(href: string) {
  return href.startsWith("/") && !href.startsWith("//") && !href.includes("?") && !href.includes("utm_");
}

/** Internal links the old guide “Next step” block used. Shown on the bottom CTA only. */
export function guideCtaExtraLink(guideSlug: string) {
  if (guideSlug === "how-to-choose-a-training-plan") {
    return { href: "/compare", label: "Compare training plans" };
  }
  if (guideSlug === "running-cadence") {
    return { href: "/plans", label: "Browse training plans" };
  }
  return { href: "/calculator", label: "Open the pace calculator" };
}

function finderCta(guideSlug: string, extra: { href: string; label: string }): GuidePlanCtaCopy | null {
  if (!isCleanPublicHref(PLAN_FINDER_HREF) || !isCleanPublicHref(extra.href)) return null;
  return {
    guideSlug,
    primaryTarget: "finder",
    primaryHref: PLAN_FINDER_HREF,
    primaryLabel: "Find my plan",
    title: "Find a free training plan that fits you",
    body: "Answer a few questions about your running.",
    accountHref: "/account/sign-up",
    accountLabel: "Create a free account",
    extraHref: extra.href,
    extraLabel: extra.label,
  };
}

/** Server-ready copy for the shared guide CTA. Unknown guides return null. */
export function guidePlanCta(guideSlug: string): GuidePlanCtaCopy | null {
  if (!isGuideSlug(guideSlug) || !getGuideBySlug(guideSlug)) return null;
  const extra = guideCtaExtraLink(guideSlug);
  const planSlug = Object.hasOwn(GUIDE_PLAN_CTA_MAP, guideSlug) ? GUIDE_PLAN_CTA_MAP[guideSlug] : null;

  if (planSlug) {
    const plan = getPlanBySlug(planSlug);
    const href = planPagePath(planSlug);
    if (plan?.kind === "full" && href && isCleanPublicHref(href) && isCleanPublicHref(extra.href)) {
      return {
        guideSlug,
        primaryTarget: "plan",
        primaryHref: href,
        primaryLabel: "Start this plan",
        title: `Start ${plan.name} free`,
        body: "A free schedule you can start today.",
        accountHref: planSignUpHref(href),
        accountLabel: "Save it with a free account",
        extraHref: extra.href,
        extraLabel: extra.label,
      };
    }
  }

  return finderCta(guideSlug, extra);
}
