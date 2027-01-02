import { getAllPlans } from "./plans";
import { getAllGuides } from "./guides";
import {
  getAllCoaches,
  getAllCoachesWithDiscovered,
  availableCities,
  availableCitiesFor,
} from "./coaches";
import { getAllRaces, getAllRacers } from "./races";
import { DISTANCE_ORDER } from "@/data/types";
import { comparisonChecked } from "./coaching-comparisons";
import { marathonHubRevision } from "./content-revisions";
import { sanFranciscoCoachPageUpdated } from "./running-coach-city";
import { malindiElmoreProfileUpdated } from "./malindi-elmore-profile";
import { meganCookeProfileUpdated } from "./megan-cooke-profile";
import { londonMarathon2027Updated } from "./london-marathon-2027";
import { citySlug } from "./slug";
import { runClubCities } from "./run-clubs";

export const BASE = "https://anystride.com";

/** Distances that have at least one plan (for /training-plans/[distance] hubs). */
function distancesWithPlans(): string[] {
  const present = new Set(getAllPlans().map((p) => p.distance));
  return DISTANCE_ORDER.filter((d) => present.has(d));
}

/**
 * Canonical list of all indexable site paths. Single source of truth for both
 * the sitemap and IndexNow submission.
 */
function sitePaths(coachSlugs: string[], coachCities: string[]): string[] {
  const staticPaths = [
    "/",
    "/for-coaches",
    "/for-creators",
    "/for-coaches/switching",
    "/alternatives",
    "/alternatives/final-surge",
    "/alternatives/vdot-coach",
    "/compare/vdot-vs-final-surge",
    "/compare/pfitz-18-55-vs-hansons",
    "/pricing",
    "/plans",
    "/guides",
    "/races",
    "/run-clubs",
    "/racers",
    "/compare",
    "/calculator",
    "/coaches",
    "/editorial",
    "/coaching/match",
    "/partners",
    "/partners/race-hubs",
  ];
  const plans = getAllPlans().map((p) => `/plans/${p.slug}`);
  const guides = getAllGuides().map((g) => `/guides/${g.slug}`);
  const coaches = coachSlugs.map((slug) => `/coaching/${slug}`);
  const cityPages = coachCities.map((city) => `/running-coaches/${citySlug(city)}`);
  const distancePages = distancesWithPlans().map((d) => `/training-plans/${d}`);
  const races = getAllRaces().map((r) => `/races/${r.slug}`);
  const racers = getAllRacers().map((r) => `/racers/${r.slug}`);

  return [
    ...staticPaths,
    ...plans,
    ...guides,
    ...coaches,
    ...cityPages,
    ...runClubCities.map((city) => `/run-clubs/${city.slug}`),
    ...distancePages,
    ...races,
    ...racers,
  ];
}

export function getAllSitePaths(): string[] {
  return sitePaths(
    getAllCoaches().map((coach) => coach.slug),
    availableCities(),
  );
}

/** Request-time paths, including reviewed profiles from the private view. */
export async function getAllSitePathsWithDiscovered(): Promise<string[]> {
  const coaches = await getAllCoachesWithDiscovered();
  const { indexableCoachingFocusPaths } = await import("./public-coaching-focus");
  return [...sitePaths(
    coaches.map((coach) => coach.slug),
    availableCitiesFor(coaches),
  ), ...await indexableCoachingFocusPaths()];
}

/** Same list as absolute URLs. */
export function getAllSiteUrls(): string[] {
  return getAllSitePaths().map((p) => `${BASE}${p}`);
}

/** Content dates, not build timestamps. Leave unknown revision dates unset. */
export function getSiteRevisions(): Map<string, string> {
  const revisions = new Map<string, string>([["/editorial", "2026-09-12"]]);
  for (const guide of getAllGuides()) revisions.set(`/guides/${guide.slug}`, guide.updated);
  revisions.set("/alternatives", "2026-11-05");
  revisions.set("/for-creators", "2026-12-28");
  revisions.set("/for-coaches/switching", "2026-11-05");
  for (const path of ["/alternatives/final-surge", "/alternatives/vdot-coach", "/compare/vdot-vs-final-surge"]) revisions.set(path, comparisonChecked);
  revisions.set("/compare/pfitz-18-55-vs-hansons", "2026-11-22");
  revisions.set("/training-plans/marathon", marathonHubRevision);
  revisions.set("/running-coaches/san-francisco", sanFranciscoCoachPageUpdated);
  revisions.set("/coaching/coach-malindi-elmore", malindiElmoreProfileUpdated);
  revisions.set("/coaching/coach-megan-cooke", meganCookeProfileUpdated);
  const latestGuide = getAllGuides()[0]?.updated;
  if (latestGuide) revisions.set("/guides", latestGuide);
  // Verification dates are visible page content, not an automated refresh clock.
  for (const race of getAllRaces()) revisions.set(`/races/${race.slug}`, race.verification.checkedAt);
  revisions.set("/races/london-marathon-2027", londonMarathon2027Updated);
  return revisions;
}
