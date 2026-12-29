export const GUIDE_CTA_POSITIONS = ["top", "bottom"] as const;
export type GuideCtaPosition = (typeof GUIDE_CTA_POSITIONS)[number];

export const GUIDE_CTA_TARGETS = ["plan", "finder", "account"] as const;
export type GuideCtaTarget = (typeof GUIDE_CTA_TARGETS)[number];

export interface GuidePlanCtaCopy {
  guideSlug: string;
  primaryTarget: Exclude<GuideCtaTarget, "account">;
  primaryHref: string;
  primaryLabel: string;
  title: string;
  body: string;
  accountHref: string;
  accountLabel: string;
  extraHref: string;
  extraLabel: string;
}

export function guideCtaParameters(guideSlug: string, position: GuideCtaPosition, target: GuideCtaTarget) {
  return { guide_slug: guideSlug, cta_position: position, cta_target: target };
}
