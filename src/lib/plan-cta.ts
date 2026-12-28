import { planExperimentEnabled } from "@/lib/plan-experiment";

export const PLAN_CTA_LOCATIONS = ["above_fold", "post_activation"] as const;
export type PlanCtaLocation = (typeof PLAN_CTA_LOCATIONS)[number];

const PLAN_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isPlanSlug(value: string) {
  return PLAN_SLUG.test(value) && value.length <= 100;
}

/** Public plan pages that do not show the rolled-out above-the-fold start module. */
export function planStartCardEnabled(slug: string, basePath = "/plans") {
  return basePath === "/plans" && isPlanSlug(slug) && !planExperimentEnabled(slug);
}

export function planPagePath(slug: string) {
  return isPlanSlug(slug) ? `/plans/${slug}` : null;
}

export function freePlanAccountPath(slug: string) {
  return isPlanSlug(slug) ? `/account/free-plans/${slug}` : null;
}

export function planSignUpHref(nextPath: string) {
  return `/account/sign-up?next=${encodeURIComponent(nextPath)}`;
}

export function planStartCardSignUpHref(slug: string) {
  const next = planPagePath(slug);
  return next ? planSignUpHref(next) : "/account/sign-up";
}

export function planActivatedSignUpHref(slug: string) {
  const next = freePlanAccountPath(slug);
  return next ? planSignUpHref(next) : "/account/sign-up";
}

export function planCtaParameters(slug: string, location: PlanCtaLocation) {
  return { plan_slug: slug, cta_location: location };
}

/** Same start-module focus used by the existing lower-page start button. */
export function focusPlanStart() {
  document.getElementById("plan-setup")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const input = document.getElementById("plan-start-date");
  if (input instanceof HTMLElement) input.focus({ preventScroll: true });
}
