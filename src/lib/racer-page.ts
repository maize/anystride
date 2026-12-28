import type { FieldEntry, Race } from "@/data/races";
import type { Racer } from "@/data/racers";
import { DISTANCE_LABELS, type Distance } from "@/data/types";
import { getAllPlans } from "@/lib/plans";
import {
  ageFromBorn,
  getRaceStatus,
  racesForRacer,
  type RaceStatus,
} from "@/lib/races";

/**
 * Search titles are the `%s` in the root layout template `%s · anystride`.
 * Do not append the site name here.
 */
export const RACER_TITLE_LIMIT = 60;
export const RACER_DESCRIPTION_LIMIT = 155;

export const PLAN_FINDER_HREF = "/#plan-finder";
export const COACH_DIRECTORY_HREF = "/coaches";

export type RacerFaq = { question: string; answer: string };

export type RacerResult = {
  race: Race;
  entry: FieldEntry;
  year: string;
  raceLabel: string;
};

/** Year from "YYYY" or "YYYY-MM-DD". Undefined when the field is missing or not a year. */
export function birthYearFromBorn(born: string | undefined): string | undefined {
  if (!born) return undefined;
  const match = /^(\d{4})(?:-\d{2}-\d{2})?$/.exec(born.trim());
  if (!match) return undefined;
  const year = Number(match[1]);
  const current = new Date().getFullYear();
  if (year < 1900 || year > current) return undefined;
  return match[1];
}

export function bornQuickFact(
  born: string | undefined,
  age: number | undefined,
): { label: "Age" | "Born"; value: string } | undefined {
  const year = birthYearFromBorn(born);
  if (year && age != null) return { label: "Age", value: `${age} (born ${year})` };
  if (year) return { label: "Born", value: year };
  if (age != null) return { label: "Age", value: String(age) };
  return undefined;
}

/** Suffix for the header line, including the leading separator. */
export function bornHeaderSuffix(born: string | undefined, age: number | undefined): string {
  const fact = bornQuickFact(born, age);
  if (!fact) return "";
  if (fact.label === "Age" && fact.value.includes("born")) return ` · Age ${fact.value}`;
  if (fact.label === "Born") return ` · Born ${fact.value}`;
  return ` · ${fact.value}`;
}

/** Short race label for snippets: drop trailing year and common prefixes. */
export function shortRaceLabel(race: Pick<Race, "name">): string {
  return race.name
    .replace(/\s+20\d{2}\b/g, "")
    .replace(/^TCS\s+/i, "")
    .replace(/^World Athletics\s+/i, "")
    .replace(/\bAthletics\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function ordinalPlace(place: number): string {
  const mod100 = place % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${place}th`;
  switch (place % 10) {
    case 1:
      return `${place}st`;
    case 2:
      return `${place}nd`;
    case 3:
      return `${place}rd`;
    default:
      return `${place}th`;
  }
}

function fieldEntryForRacer(race: Race, slug: string): FieldEntry | undefined {
  return [...(race.men ?? []), ...(race.women ?? [])].find((entry) => entry.racer === slug);
}

/** Most recent completed race with published place for this athlete. */
export function latestVerifiedResult(
  slug: string,
  now: Date = new Date(),
): RacerResult | undefined {
  for (const race of racesForRacer(slug)) {
    if (getRaceStatus(race, now) !== "completed") continue;
    if (race.coverage !== "results") continue;
    const entry = fieldEntryForRacer(race, slug);
    if (entry?.place == null) continue;
    return {
      race,
      entry,
      year: race.date.slice(0, 4),
      raceLabel: shortRaceLabel(race),
    };
  }
  return undefined;
}

/** Upcoming or live races where the athlete is listed in the field. */
export function upcomingRacesForRacer(slug: string, now: Date = new Date()): Race[] {
  return racesForRacer(slug).filter((race) => {
    const status: RaceStatus = getRaceStatus(race, now);
    return status === "upcoming" || status === "live";
  });
}

function resultClause(result: RacerResult): string {
  const { entry, raceLabel, year } = result;
  const place = entry.place!;
  const time = entry.time ? ` in ${entry.time}` : "";
  if (place === 1) return `Won ${raceLabel} ${year}${time}`;
  return `${ordinalPlace(place)} at ${raceLabel} ${year}${time}`;
}

/** First honor claim only, with year pulled from the trailing parenthesis when present. */
export function compactHonor(honor: string): string {
  const match = /^([^(]+)\(([^)]*)\)/.exec(honor.trim());
  if (!match) {
    return honor.split(/[—,]/)[0]?.trim() || honor.trim();
  }
  const head = match[1].replace(/\s+and\s+.+$/i, "").trim();
  const year = /\b(20\d{2})\b/.exec(match[2])?.[1];
  if (year && !head.includes(year)) return `${head} ${year}`;
  return head;
}

function pbPhrase(pr: Racer["prs"][number], style: "pb" | "bare"): string {
  if (style === "pb") return `${pr.event} PB ${pr.time}`;
  if (pr.event === "Half Marathon") return `half ${pr.time}`;
  if (pr.event === "Marathon") return `marathon ${pr.time}`;
  return `${pr.event} ${pr.time}`;
}

function multiPbHook(prs: Racer["prs"]): string | undefined {
  if (prs.length < 2) return undefined;
  return `${prs[0].event} ${prs[0].time}, ${pbPhrase(prs[1], "bare")}`;
}

export function racerSearchMetadata(racer: Racer): { title: string; description: string } {
  const year = birthYearFromBorn(racer.born);
  const age = year ? ageFromBorn(racer.born) : undefined;
  const pr = racer.prs[0];
  const event = pr?.event ?? racer.events[0];
  const result = latestVerifiedResult(racer.slug);
  const upcoming = upcomingRacesForRacer(racer.slug);
  const honor = racer.honors[0] ? compactHonor(racer.honors[0]) : undefined;
  // Long honors crowd out PBs in the 155-char meta; keep them for titles/summary only.
  const honorForDescription = honor && honor.length <= 48 ? honor : undefined;

  return {
    title: firstWithin(
      RACER_TITLE_LIMIT,
      titleCandidates(racer, event, pr, year, age, result, honor),
    ),
    description: firstWithin(
      RACER_DESCRIPTION_LIMIT,
      descriptionCandidates(racer, pr, event, year, age, result, upcoming, honorForDescription),
    ),
  };
}

function titleCandidates(
  racer: Racer,
  event: string | undefined,
  pr: Racer["prs"][number] | undefined,
  year: string | undefined,
  age: number | undefined,
  result: RacerResult | undefined,
  honor: string | undefined,
): string[] {
  const { name, country } = racer;
  const candidates: string[] = [];
  const multi = multiPbHook(racer.prs);

  if (result) {
    const { entry, raceLabel, year: raceYear } = result;
    const place = entry.place!;
    if (place === 1) {
      candidates.push(`${name}: Won ${raceLabel} ${raceYear}`);
      if (entry.time) candidates.push(`${name}: ${raceLabel} champ ${entry.time}`);
      candidates.push(`${name}: ${raceLabel} winner ${raceYear}`);
    } else {
      candidates.push(`${name}: ${ordinalPlace(place)} at ${raceLabel} ${raceYear}`);
      if (entry.time) {
        candidates.push(`${name}: ${raceLabel} ${ordinalPlace(place)}, ${entry.time}`);
      }
    }
  }

  if (multi) candidates.push(`${name}: ${multi}`);
  if (honor) candidates.push(`${name}: ${honor}`);
  if (event && pr?.time && year) candidates.push(`${name}: ${event} PB ${pr.time}, Born ${year}`);
  if (event && pr?.time && age != null) candidates.push(`${name}: ${event} PB ${pr.time}, Age ${age}`);
  if (event && pr?.time) candidates.push(`${name}: ${event} PB ${pr.time}`);
  if (event && year) candidates.push(`${name}: ${country} ${roleFor(event)}, Born ${year}`);
  if (event) candidates.push(`${name}: ${country} ${roleFor(event)}`);
  candidates.push(`${name}: ${country} runner`);
  candidates.push(name);
  return candidates;
}

function descriptionCandidates(
  racer: Racer,
  pr: Racer["prs"][number] | undefined,
  event: string | undefined,
  year: string | undefined,
  age: number | undefined,
  result: RacerResult | undefined,
  upcoming: Race[],
  honor: string | undefined,
): string[] {
  const who = `${racer.name} is ${roleWithArticle(event)} from ${racer.country}.`;
  const ageBit =
    year && age != null ? ` Age ${age} (born ${year}).` : year ? ` Born ${year}.` : "";
  const resultBit = result ? ` ${resultClause(result)}.` : honor ? ` ${honor}.` : "";
  const pbBit = pbSentence(racer.prs);
  const pbShort = pr ? ` ${pr.event} PB ${pr.time}.` : "";
  const upcomingBit =
    upcoming.length > 0
      ? ` Upcoming: ${shortRaceLabel(upcoming[0])} ${upcoming[0].date.slice(0, 4)}.`
      : "";
  const offer = " Results, PBs, and race history.";
  const also = alsoSentence(racer.events, event);

  return [
    `${who}${resultBit}${pbBit}${ageBit}${upcomingBit}${offer}`,
    `${who}${resultBit}${pbBit}${ageBit}${offer}`,
    `${who}${resultBit}${pbShort}${ageBit}${offer}`,
    `${who}${resultBit}${pbBit}${offer}`,
    `${who}${resultBit}${pbShort}${offer}`,
    `${who}${resultBit}${ageBit}${offer}`,
    `${who}${resultBit}${offer}`,
    `${who}${pbBit}${ageBit}${also}${offer}`,
    `${who}${pbBit}${offer}`,
    `${who}${pbShort}${offer}`,
    `${racer.country} ${roleFor(event)} ${racer.name}.${pbShort}${offer}`,
  ];
}

function pbSentence(prs: Racer["prs"]): string {
  if (prs.length === 0) return "";
  if (prs.length === 1) return ` ${prs[0].event} PB ${prs[0].time}.`;
  const first = `${prs[0].event} PB ${prs[0].time}`;
  const second = pbPhrase(prs[1], "bare");
  return ` ${first}; ${second}.`;
}

/**
 * Answer-first summary for AI engines and humans: who, nationality, event,
 * PBs, and the most recent notable result when we have one.
 */
export function racerAnswerSummary(racer: Racer, now: Date = new Date()): string {
  const year = birthYearFromBorn(racer.born);
  const age = year ? ageFromBorn(racer.born) : undefined;
  const event = racer.prs[0]?.event ?? racer.events[0];
  const result = latestVerifiedResult(racer.slug, now);
  const honor = racer.honors[0] ? compactHonor(racer.honors[0]) : undefined;
  const upcoming = upcomingRacesForRacer(racer.slug, now);

  const who = `${racer.name} is ${roleWithArticle(event)} from ${racer.country}`;
  const ageBit =
    year && age != null ? `, age ${age} (born ${year})` : year ? `, born ${year}` : "";
  const lead = `${who}${ageBit}.`;

  const notable = result
    ? ` Most recent result on anystride: ${resultClause(result)}.`
    : honor
      ? ` Notable result: ${honor}.`
      : "";
  const pbs = pbSentence(racer.prs);
  const also = alsoSentence(racer.events, event);
  const next =
    upcoming.length > 0
      ? ` Listed for ${shortRaceLabel(upcoming[0])} ${upcoming[0].date.slice(0, 4)}.`
      : "";

  return firstWithin(320, [`${lead}${notable}${pbs}${also}${next}`, `${lead}${notable}${pbs}`, lead]);
}

/** FAQ pairs generated only from fields present on the racer / race data. */
export function racerFaqs(racer: Racer, now: Date = new Date()): RacerFaq[] {
  const faqs: RacerFaq[] = [];
  const year = birthYearFromBorn(racer.born);
  const age = year ? ageFromBorn(racer.born) : undefined;
  const result = latestVerifiedResult(racer.slug, now);
  const upcoming = upcomingRacesForRacer(racer.slug, now);

  for (const pr of racer.prs.slice(0, 2)) {
    faqs.push({
      question: `What is ${racer.name}'s ${pr.event} PB?`,
      answer: `${racer.name}'s ${pr.event} personal best is ${pr.time}.`,
    });
  }

  if (year && age != null) {
    faqs.push({
      question: `How old is ${racer.name}?`,
      answer: `${racer.name} is ${age} (born ${year}).`,
    });
  } else if (year) {
    faqs.push({
      question: `When was ${racer.name} born?`,
      answer: `${racer.name} was born in ${year}.`,
    });
  }

  faqs.push({
    question: `What country is ${racer.name} from?`,
    answer: `${racer.name} represents ${racer.country}.`,
  });

  if (result) {
    faqs.push({
      question: `What was ${racer.name}'s most recent race result?`,
      answer: `${racer.name} ${resultClause(result).replace(/^Won /, "won ").replace(/^(\d)/, "finished $1")}.`,
    });
  } else if (racer.honors[0]) {
    faqs.push({
      question: `What are ${racer.name}'s career highlights?`,
      answer: `${racer.name}: ${racer.honors.slice(0, 2).join("; ")}.`,
    });
  }

  if (upcoming.length > 0) {
    const race = upcoming[0];
    faqs.push({
      question: `Does ${racer.name} have an upcoming race on anystride?`,
      answer: `${racer.name} is listed for ${race.name}.`,
    });
  }

  return faqs;
}

/** Single Person JSON-LD block for a racer page (no duplicates). */
export function racerPersonSchema(racer: Racer, url: string): Record<string, unknown> {
  const summary = racerAnswerSummary(racer);
  const sameAs = [racer.links?.worldAthletics, racer.links?.instagram].filter(
    (value): value is string => Boolean(value),
  );

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${url}#person`,
    name: racer.name,
    url,
    description: summary,
    jobTitle: "Professional runner",
    nationality: {
      "@type": "Country",
      name: racer.country,
    },
    gender: racer.gender === "F" ? "Female" : "Male",
    ...(racer.born ? { birthDate: racer.born } : {}),
    ...(racer.hometown
      ? { homeLocation: { "@type": "Place", name: racer.hometown } }
      : {}),
    ...(racer.height ? { height: racer.height } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    sport: "Athletics",
  };
}

export function racerFaqPageSchema(faqs: RacerFaq[]): Record<string, unknown> | null {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

function roleFor(event: string | undefined): string {
  if (event === "Marathon") return "marathoner";
  if (event === "Half Marathon") return "half marathoner";
  if (event === "Mile") return "mile runner";
  if (!event) return "runner";
  return `${event} runner`;
}

/** "a marathoner" / "an 800m runner" (eight…). Other digit-led roles use "a". */
function roleWithArticle(event: string | undefined): string {
  const role = roleFor(event);
  if (/^8/.test(role) || /^[aeiou]/i.test(role)) return `an ${role}`;
  return `a ${role}`;
}

function eventPhrase(event: string): string {
  switch (event) {
    case "Marathon":
      return "marathon";
    case "Half Marathon":
      return "half marathon";
    case "Mile":
      return "mile";
    case "Cross country":
      return "cross country";
    case "Track":
      return "track";
    default:
      return event;
  }
}

function joinList(items: string[], conjunction: "and" | "or"): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, ${conjunction} ${items[items.length - 1]}`;
}

function alsoSentence(events: string[], primary: string | undefined): string {
  const rest = events.filter((event) => event !== primary);
  if (rest.length === 0) return "";
  return ` Also ${joinList(rest.map(eventPhrase), "and")}.`;
}

function firstWithin(limit: number, candidates: string[]): string {
  const cleaned = candidates.map((candidate) => candidate.replace(/\s+/g, " ").trim()).filter(Boolean);
  const fit = cleaned.find((candidate) => candidate.length <= limit);
  if (fit) return fit;
  const cut = (cleaned[cleaned.length - 1] ?? "").slice(0, limit);
  const space = cut.lastIndexOf(" ");
  return (space > 20 ? cut.slice(0, space) : cut).trim();
}

type RoadDistance = Extract<Distance, "5k" | "10k" | "half-marathon" | "marathon">;

type EventMatch = { distance: RoadDistance; exact: boolean };

/**
 * Racer event → plans that already exist.
 * `exact` means the race distance matches the plan distance (5000m is a 5K,
 * 10,000m is a 10K). Other events use the closest road distance we publish.
 */
const EVENT_MATCH: Record<string, EventMatch> = {
  Marathon: { distance: "marathon", exact: true },
  "Half Marathon": { distance: "half-marathon", exact: true },
  "10,000m": { distance: "10k", exact: true },
  "10K road": { distance: "10k", exact: true },
  "10K": { distance: "10k", exact: true },
  "5000m": { distance: "5k", exact: true },
  "Cross country": { distance: "10k", exact: false },
  "1500m": { distance: "5k", exact: false },
  Mile: { distance: "5k", exact: false },
  "3000m": { distance: "5k", exact: false },
  "3000m Steeplechase": { distance: "5k", exact: false },
  "800m": { distance: "5k", exact: false },
  "1000m": { distance: "5k", exact: false },
  Track: { distance: "5k", exact: false },
};

const PLAN_SLUGS: Record<RoadDistance, string[]> = {
  marathon: ["higdon-marathon-novice-1", "pfitzinger-18-55", "hansons-marathon-method"],
  "half-marathon": ["higdon-half-novice-1", "higdon-half-intermediate-1"],
  "10k": ["bridge-to-10k", "higdon-10k-intermediate"],
  "5k": ["couch-to-5k", "base-building-4-week", "higdon-5k-intermediate"],
};

export type TrainLink = { href: string; label: string };

export type TrainGroup = {
  id: RoadDistance;
  /** Words after "Train for the ". */
  heading: string;
  events: string[];
  body: string;
  links: TrainLink[];
};

export function trainGroupsForEvents(events: string[]): TrainGroup[] {
  const plans = getAllPlans();
  const order: RoadDistance[] = [];
  const buckets = new Map<RoadDistance, { exact: string[]; approx: string[] }>();

  for (const event of events) {
    const match = EVENT_MATCH[event];
    if (!match) continue;
    let bucket = buckets.get(match.distance);
    if (!bucket) {
      bucket = { exact: [], approx: [] };
      buckets.set(match.distance, bucket);
      order.push(match.distance);
    }
    const list = match.exact ? bucket.exact : bucket.approx;
    if (!list.includes(event)) list.push(event);
  }

  return order.map((distance) => {
    const bucket = buckets.get(distance)!;
    const shown = [...bucket.exact, ...bucket.approx];
    return {
      id: distance,
      heading: joinList(shown.map(eventPhrase), "and"),
      events: shown,
      body: groupBody(distance, bucket.exact, bucket.approx),
      links: linksFor(distance, plans),
    };
  });
}

/** Plan links only (`/plans/...`), for a compact conversion strip. */
export function planLinksForEvents(events: string[]): TrainLink[] {
  const seen = new Set<string>();
  const links: TrainLink[] = [];
  for (const group of trainGroupsForEvents(events)) {
    for (const link of group.links) {
      if (!link.href.startsWith("/plans/")) continue;
      if (seen.has(link.href)) continue;
      seen.add(link.href);
      links.push(link);
    }
  }
  return links;
}

function linksFor(distance: RoadDistance, plans: ReturnType<typeof getAllPlans>): TrainLink[] {
  const links: TrainLink[] = [
    {
      href: `/training-plans/${distance}`,
      label: `Free ${DISTANCE_LABELS[distance]} training plans`,
    },
  ];
  for (const slug of PLAN_SLUGS[distance]) {
    const plan = plans.find((item) => item.slug === slug && item.distance === distance);
    if (!plan) continue;
    links.push({ href: `/plans/${plan.slug}`, label: plan.name });
  }
  return links;
}

function groupBody(distance: RoadDistance, exact: string[], approx: string[]): string {
  const parts: string[] = [];
  if (exact.length > 0) parts.push(exactIntro(distance));
  if (approx.length > 0) {
    const list = joinList(approx.map(eventPhrase), "or");
    const label = DISTANCE_LABELS[distance];
    parts.push(
      exact.length > 0
        ? `There is no ${list} plan on anystride, so these ${label} plans are the closest schedules for your own training.`
        : `There is no ${list} plan on anystride. The closest free schedules are ${label} plans for your own training.`,
    );
  }
  return parts.join(" ");
}

function exactIntro(distance: RoadDistance): string {
  switch (distance) {
    case "marathon":
      return "Training for your own marathon? Free plans for every level.";
    case "half-marathon":
      return "Training for your own half marathon? Free plans for newer and intermediate runners.";
    case "10k":
      return "Training for your own 10K? A 10,000m race is the same distance. Free road 10K plans for runners who already have a base.";
    case "5k":
      return "Training for your own 5K? A 5000m race is the same distance. Free plans from a first 5K to a faster one.";
  }
}

export function trainAffiliationNote(name: string): string {
  return `These are free plans for your own training. They are not affiliated with ${name}, and listing a plan here does not mean its author endorses this page.`;
}
