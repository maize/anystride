import type { CoachFormat } from "@/data/coaches";

/** Template copy revision for /running-coaches/[city]. Not the clock. */
export const runningCoachCityPageUpdated = "2026-11-30";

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
