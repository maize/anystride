import { COACH_FORMAT_LABELS, type CoachFocus, type CoachFormat } from "@/data/coaches";

/** Template copy revision for /running-coaches/[city]. Not the clock. */
export const runningCoachCityPageUpdated = "2026-11-30";

/** San Francisco city page revision after the 2026-12-31 content edit. */
export const sanFranciscoCoachPageUpdated = "2026-12-31";

export const SAN_FRANCISCO_COACH_DESCRIPTION =
  "Find a running coach in San Francisco or the Bay Area, including marathon coaches. Browse unclaimed listings by focus and format, then contact the coach directly.";

export const SAN_FRANCISCO_COACH_TLDR =
  "Browse the unclaimed San Francisco and Bay Area listings on this page, compare recorded focus and format, then contact the coach directly. An unclaimed listing is not an endorsement or verification.";

export const SAN_FRANCISCO_MARATHON_QUESTION =
  "How do I find a marathon coach in San Francisco or the Bay Area?";

export const SAN_FRANCISCO_MARATHON_ANSWER =
  "Start with the listings on this page whose recorded focus includes marathon, then contact each coach directly. The Road Runners Club of America says outlining your goals in advance helps you find a coach that fits.";

export const SAN_FRANCISCO_RRCA_SOURCE = {
  label: "Road Runners Club of America: Working with a Coach",
  url: "https://www.rrca.org/education/for-runners/working-with-a-coach/",
};

export const SAN_FRANCISCO_UNCLAIMED_FAQ = {
  q: "Are San Francisco running coach listings verified?",
  a: "Coach cards on this page keep imported and compiled profiles labeled unclaimed. An unclaimed listing is not an endorsement or verification, and Anystride does not verify certifications or guarantee results.",
};

type SanFranciscoCoachNote = {
  name: string;
  location: string;
  format: CoachFormat;
  focus: CoachFocus[];
  blurb: string;
  verified: boolean;
};

/** Describe marathon-focus listings in the same order the page already uses. */
export function sanFranciscoMarathonCoachNotes(coaches: SanFranciscoCoachNote[]): string[] {
  return coaches
    .filter((coach) => coach.focus.includes("marathon"))
    .map((coach) => {
      const claim = coach.verified ? "claimed" : "unclaimed";
      return `${coach.name} is an ${claim} listing in ${coach.location}. Format: ${COACH_FORMAT_LABELS[coach.format]}. Recorded focus includes marathon. ${coach.blurb}`;
    });
}

export function sanFranciscoCoachFaqs(): { q: string; a: string }[] {
  return [
    { q: SAN_FRANCISCO_MARATHON_QUESTION, a: SAN_FRANCISCO_MARATHON_ANSWER },
    SAN_FRANCISCO_UNCLAIMED_FAQ,
  ];
}

export function runningCoachCityPageUpdatedFor(city: string): string {
  return city === "San Francisco" ? sanFranciscoCoachPageUpdated : runningCoachCityPageUpdated;
}

export function runningCoachCityDescription(city: string): string {
  if (city === "San Francisco") return SAN_FRANCISCO_COACH_DESCRIPTION;
  return `Find running coaches ${city === "Online" ? "online" : `in ${city}`} — browse profiles by focus and format, then connect with the coach directly. Free, community-built directory.`;
}

const TITLE_LIMIT = 60;

/** Title before the root `· anystride` suffix. Falls back when the new pattern exceeds 60 characters. */
export function runningCoachCityTitle(city: string): string {
  const current = city === "Online" ? "Running coaches online" : `Running coaches in ${city}`;
  if (city === "Online") return current;
  const next = `Running coach in ${city}: local and online coaches`;
  return next.length <= TITLE_LIMIT ? next : current;
}

export function runningCoachCityHeading(city: string): string {
  return city === "Online" ? "Running coaches online" : `Running coaches in ${city}`;
}

export function runningCoachCityQuestion(city: string): string {
  return city === "Online" ? "How do I find an online running coach?" : `How do I find a running coach in ${city}?`;
}

const FORMAT_ORDER: CoachFormat[] = ["in-person", "online", "hybrid"];
const FORMAT_LABELS: Record<CoachFormat, string> = {
  "in-person": "in person",
  online: "online",
  hybrid: "hybrid",
};

function formatClause(coaches: { format: CoachFormat }[]): string {
  const parts = FORMAT_ORDER.flatMap((format) => {
    const count = coaches.filter((coach) => coach.format === format).length;
    return count ? [`${count} ${FORMAT_LABELS[format]}`] : [];
  });
  if (parts.length === 0) return "";
  if (parts.length === 1) return `: ${parts[0]}`;
  return `: ${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/** Two sentences: the listed count and formats, then the directory disclaimer. */
export function runningCoachCityFinderAnswer(city: string, coaches: { format: CoachFormat }[]): [string, string] {
  const where = city === "Online" ? "online" : `in ${city}`;
  const count = coaches.length;
  const noun = count === 1 ? "coach" : "coaches";
  const listed = count === 0
    ? `This directory lists no running coaches ${where}.`
    : `This directory lists ${count} running ${noun} ${where}${formatClause(coaches)}.`;
  const disclaimer = "Contact the coach directly; an unclaimed listing is not an endorsement or verification, and Anystride does not verify certifications or guarantee results.";
  return [listed, disclaimer];
}
