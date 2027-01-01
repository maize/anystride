// This module has no storage, analytics, payment or account dependencies.
export type Offer = {
  slug: string; name: string; service: string; title: string; amount: number; currency: string;
};
export type Creator = {
  id: string; invited: string; consent: boolean; slug: string; service: string; verified: boolean;
  launched: string; promoted: string; checked: string; orders: number | null;
  buyers: number | null; activated: number | null; minutes: string; issue: boolean;
};
export type CreatorPilot = { version: 1; start: string; creators: Creator[] };

export function emptyCreatorPilot(): CreatorPilot {
  return { version: 1, start: "", creators: Array.from({ length: 10 }, (_, i) => ({
    id: "C" + String(i + 1).padStart(2, "0"), invited: "", consent: false,
    slug: "", service: "", verified: false, launched: "", promoted: "", checked: "",
    orders: null, buyers: null, activated: null, minutes: "", issue: false,
  })) };
}

export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const instant = Date.parse(value);
  return Number.isFinite(instant) && new Date(instant).toISOString().slice(0, 10) === value;
}

export function plusDays(value: string, days: number) {
  return isDay(value) ? new Date(Date.parse(value) + days * 86_400_000).toISOString().slice(0, 10) : "";
}

function isSlug(value: unknown): value is string {
  return typeof value === "string" && value.length >= 3 && value.length <= 70 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);
}

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function times(c: Creator): number[] | null {
  if (!c.minutes.trim()) return [];
  const bits = c.minutes.split(",").map(t => t.trim());
  if (bits.some(t => !/^\d+$/.test(t) || !count(Number(t)))) return null;
  return bits.map(Number);
}

function validTotals(c: Creator) {
  const entries = times(c);
  if (!entries || entries.length > (c.orders ?? 0)) return false;
  if (c.orders !== null && !count(c.orders)) return false;
  if (c.buyers !== null && (!count(c.buyers) || c.orders === null || c.buyers > c.orders ||
    (c.orders > 0 && c.buyers === 0))) return false;
  if (c.activated !== null && (!count(c.activated) || c.buyers === null || c.activated > c.buyers)) return false;
  return !c.checked || c.orders !== null;
}

// Structural validation is separate from live availability. A withdrawn offer must
// never make the rest of a private backup inaccessible or silently erase history.
export function parseCreatorPilot(value: unknown): CreatorPilot {
  const fail = (): never => { throw new Error("Invalid cohort file."); };
  const p = value as CreatorPilot;
  const template = emptyCreatorPilot();
  if (!p || p.version !== 1 || !(p.start === "" || isDay(p.start)) ||
    !Array.isArray(p.creators) || p.creators.length !== template.creators.length) return fail();
  const creators = p.creators.map((c, i) => {
    if (!c || c.id !== template.creators[i].id ||
      ![c.consent, c.verified, c.issue].every(v => typeof v === "boolean") ||
      ![c.invited, c.launched, c.promoted, c.checked].every(v => v === "" || isDay(v)) ||
      !(c.slug === "" && c.service === "" || isSlug(c.slug) && typeof c.service === "string" &&
        /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(c.service)) ||
      typeof c.minutes !== "string" || !/^[\d, ]*$/.test(c.minutes) || !validTotals(c)) return fail();
    // Project only the known fields, including for files made by hand.
    return { id: c.id, invited: c.invited, consent: c.consent, slug: c.slug, service: c.service,
      verified: c.verified, launched: c.launched, promoted: c.promoted, checked: c.checked,
      orders: c.orders, buyers: c.buyers, activated: c.activated, minutes: c.minutes, issue: c.issue };
  });
  return { version: 1, start: p.start, creators };
}

export function creatorStatus(p: CreatorPilot, c: Creator, offers: Offer[], today: string) {
  const end = plusDays(p.start, 29);
  const cutoff = today < end ? today : end;
  const invited = isDay(c.invited) && isDay(p.start) && c.invited >= p.start && c.invited <= cutoff;
  const duplicate = c.slug && p.creators.some(o => o !== c && (o.slug === c.slug || o.service === c.service));
  const offer = offers.find(o => o.slug === c.slug && o.service === c.service && isSlug(o.slug));
  const launched = invited && c.consent && c.verified && Boolean(offer) && !duplicate &&
    isDay(c.launched) && c.launched >= c.invited && c.launched <= cutoff;
  const promoted = launched && isDay(c.promoted) && c.promoted >= c.launched && c.promoted <= cutoff;
  const checked = launched && validTotals(c) && isDay(c.checked) && c.checked >= c.launched && c.checked <= today;
  const problems: string[] = [];
  if (duplicate) problems.push("Each creator needs a distinct storefront.");
  if (c.slug && !offer) problems.push("This offer is no longer available. Check its status before continuing.");
  if (c.invited && !invited) problems.push("Check the invitation date against the cohort window.");
  if (c.launched && !launched) problems.push("Confirm eligibility, offer, payouts and launch date.");
  if (c.promoted && !promoted) problems.push("Promotion must fall between launch and the cohort cutoff.");
  if (!launched && (c.orders !== null || c.buyers !== null || c.activated !== null || c.minutes)) {
    problems.push("Verify the launch before recording sales or support.");
  }
  if (c.checked && !checked) problems.push("Check the reconciliation date and enter a verified order count.");
  if (!validTotals(c)) problems.push("Check order and buyer counts, activations and coordination minutes.");
  if (c.issue) problems.push("Resolve the delivery, privacy or fraud issue before continuing.");

  let link: string | null = null;
  if (launched && today <= end && !problems.length) {
    const url = new URL("/coaching/with/" + c.slug, "https://anystride.com");
    url.searchParams.set("utm_source", "creator");
    url.searchParams.set("utm_medium", "referral");
    url.searchParams.set("utm_campaign", "founding_creator_pilot");
    link = url.href;
  }
  const daysToLaunch = launched ? (Date.parse(c.launched) - Date.parse(c.invited)) / 86_400_000 : null;
  return { creator: c, offer, invited, launched, daysToLaunch, promoted, checked, problems, link };
}

export function creatorReport(p: CreatorPilot, offers: Offer[], today: string) {
  const rows = p.creators.map(c => creatorStatus(p, c, offers, today));
  const end = plusDays(p.start, 29);
  const mature = Boolean(end && today > end); // Day 30 must have fully elapsed.
  const invited = rows.filter(r => r.invited).length;
  const launched = rows.filter(r => r.launched);
  const promoted = launched.filter(r => r.promoted).length;
  // Promotion and earning are separate outcomes. Count each seller only once.
  const checked = launched.filter(r => r.checked).map(r => r.creator);
  const unknown = launched.length - checked.filter(c => !mature || c.checked > end).length;
  const selling = checked.filter(c => (c.orders ?? 0) > 0);
  const orders = selling.reduce((n, c) => n + (c.orders ?? 0), 0);
  const support = selling.flatMap(c => times(c) ?? []).sort((a, b) => a - b);
  const mid = Math.floor(support.length / 2);
  const median = !unknown && orders && orders === support.length
    ? (support[mid] + support[Math.floor((support.length - 1) / 2)]) / 2 : null;
  const buyers = selling.reduce((n, c) => n + (c.buyers ?? 0), 0);
  // Allow seven more days for the last buyer's first action.
  const activationKnown = !unknown && orders > 0 && selling.every(c => c.activated !== null &&
    c.buyers !== null && c.checked > plusDays(end, 7));
  const activated = activationKnown ? selling.reduce((n, c) => n + (c.activated ?? 0), 0) : null;
  const blocked = rows.some(r => r.problems.length > 0);
  const decision = blocked ? "Review" : !mature || unknown || (orders && median === null) ? "Collecting"
    : invited === 10 && promoted >= 3 && selling.length >= 3 && median !== null && median < 10 ? "Repeat" : "Revise";
  const stretch = decision === "Repeat" && orders >= 30 && activated !== null && activated / buyers >= 0.7;
  return { rows, end, mature, invited, launched: launched.length, promoted, selling: selling.length,
    orders, activated, buyers, median, unknown, blocked, decision, stretch };
}
