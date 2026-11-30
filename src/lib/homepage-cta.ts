/**
 * Homepage hero CTA experiment. Only `/` is enrolled.
 * Control is the current hero button. Treatment is applied before paint from the boot script.
 * Do not put visitor data in the variant.
 */
import {
  experimentBootScript,
  parseStoredVariant,
  readExperimentVariant,
  writeExperimentCookie,
  assignExperimentVariant,
  type ExperimentPersistence,
  type ExperimentVariant,
} from "@/lib/experiment-cookie";

export const HOMEPAGE_CTA_EXPERIMENT_ID = "homepage_cta" as const;
export const HOMEPAGE_CTA_STORAGE_KEY = "anystride:experiment:homepage_cta";
export const HOMEPAGE_CTA_PATH = "/";

export type HomepageCtaVariant = ExperimentVariant;

/** Before paint on `/` only. Other pathnames return without reading or writing storage. */
export const HOMEPAGE_CTA_BOOT_SCRIPT = experimentBootScript({
  storageKey: HOMEPAGE_CTA_STORAGE_KEY,
  experimentId: HOMEPAGE_CTA_EXPERIMENT_ID,
  datasetKey: "homepageCta",
  path: HOMEPAGE_CTA_PATH,
  barePlanFallback: true,
});

export function homepageCtaEnabled(pathname: string) {
  return pathname === HOMEPAGE_CTA_PATH;
}

/** Cookie tokens only. A bare `control` or `treatment` belongs to plan_start_cta, not this experiment. */
export function readHomepageCtaCookie(value: string | null | undefined): HomepageCtaVariant | null {
  return readExperimentVariant(value, HOMEPAGE_CTA_EXPERIMENT_ID);
}

export function assignHomepageCtaVariant(randomUnit: number): HomepageCtaVariant {
  return assignExperimentVariant(randomUnit);
}

/**
 * Local storage wins when both are present.
 * A legacy bare cookie belongs to plan_start_cta and is preserved, not reused as this variant.
 */
export function resolveHomepageCtaVariant(storage: ExperimentPersistence, randomUnit: number): HomepageCtaVariant {
  const variant = parseStoredVariant(storage.getLocal())
    ?? readHomepageCtaCookie(storage.getCookie())
    ?? assignHomepageCtaVariant(randomUnit);
  storage.setLocal(variant);
  storage.setCookie(writeExperimentCookie(storage.getCookie(), HOMEPAGE_CTA_EXPERIMENT_ID, variant, { barePlanFallback: true }));
  return variant;
}

/** Experiment enum only. No path, label, or visitor field is accepted here. */
export function homepageCtaParameters(variant: HomepageCtaVariant | null) {
  if (!variant) return {};
  return {
    experiment: HOMEPAGE_CTA_EXPERIMENT_ID,
    variant,
  };
}
