import type { Guide, GuideSection } from "@/data/guides";
import type { TrainingPlan } from "@/data/types";
import { forCoachesContentRevision, homeContentRevision, pfitzHansonsRevision, planAnswersRevision } from "@/lib/content-revisions";
import { alternativesIndexChecked, alternativeBuyerAnswers, coachingCompetitors, comparisonChecked, vdotVersusFinalSurgeAnswer } from "@/lib/coaching-comparisons";
import { homeFaqs } from "@/lib/home-content";
import { planPageCopy, type TextPart } from "@/lib/plan-page-intent";
import { getAllPlans } from "@/lib/plans";
import { pricingText, productUpdated } from "@/lib/public-product";
import { getAllGuides } from "@/lib/guides";
import { BASE } from "@/lib/site-urls";

function document(h1: string, path: string, updated: string, body: string): string {
  const canonical = path === "/" ? `${BASE}/` : `${BASE}${path}`;
  return `# ${h1}\n\nCanonical: ${canonical}\n\nUpdated: ${updated}\n\n${body.trim()}\n`;
}

function absoluteHref(href: string): string {
  if (href.startsWith("/")) return `${BASE}${href}`;
  return href;
}

function partsToMarkdown(parts: TextPart[]): string {
  return parts.map((part) => (typeof part === "string" ? part : `[${part.label}](${absoluteHref(part.href)})`)).join("");
}

function absoluteMarkdown(text: string): string {
  return text.replace(/\]\((\/[^)\s]*)\)/g, (_match, href: string) => `](${BASE}${href})`);
}

function guideSection(section: GuideSection): string {
  const blocks = [`## ${section.heading}`];
  for (const paragraph of section.body) blocks.push(absoluteMarkdown(paragraph));
  if (section.table) {
    const header = `| ${section.table.columns.join(" | ")} |`;
    const rule = `| ${section.table.columns.map(() => "---").join(" | ")} |`;
    const rows = section.table.rows.map((row) => `| ${row.join(" | ")} |`);
    blocks.push([header, rule, ...rows].join("\n"));
  }
  if (section.bullets?.length) {
    const marker = section.ordered ? (index: number) => `${index + 1}. ` : () => "- ";
    blocks.push(section.bullets.map((bullet, index) => `${marker(index)}${absoluteMarkdown(bullet)}`).join("\n"));
  }
  for (const paragraph of section.closing ?? []) blocks.push(absoluteMarkdown(paragraph));
  return blocks.filter(Boolean).join("\n\n");
}

function guideMarkdown(guide: Guide): string {
  const blocks = [
    ...guide.intro.map(absoluteMarkdown),
    ...guide.sections.map(guideSection),
    "## Frequently asked questions",
    ...guide.faq.map((faq) => `### ${faq.q}\n\n${absoluteMarkdown(faq.a)}`),
  ];
  if (guide.sources?.length) {
    blocks.push("## Sources", ...guide.sources.map((source) => `- [${source.label}](${source.url})`));
  }
  return document(guide.heading ?? guide.title, `/guides/${guide.slug}`, guide.updated, blocks.join("\n\n"));
}

function planMarkdown(plan: TrainingPlan): string {
  const copy = planPageCopy(plan);
  const blocks = [copy.lede, partsToMarkdown(copy.affiliation)];
  if (copy.crossLink) blocks.push(partsToMarkdown(copy.crossLink));
  for (const section of copy.sections) {
    blocks.push(`## ${section.heading}`, partsToMarkdown(section.answer));
    if (section.id === "who") blocks.push(plan.bestFor.map((item) => `- ${item}`).join("\n"));
    for (const detail of section.details ?? []) {
      blocks.push(`### ${detail.heading}`, partsToMarkdown(detail.answer));
    }
    if (section.sources) blocks.push(partsToMarkdown(section.sources));
  }
  if (copy.structure) blocks.push(`## ${copy.structure.heading}`, partsToMarkdown(copy.structure.answer));
  if (copy.schedule) blocks.push(`## ${copy.schedule.heading}`, copy.schedule.intro);
  if (plan.outline?.length) blocks.push(plan.outline.map((line) => `- ${line}`).join("\n"));
  blocks.push("## Frequently asked questions", ...copy.faqs.map((faq) => `### ${faq.question}\n\n${partsToMarkdown(faq.answer)}`));
  blocks.push("## Source", `[${plan.source.name}](${plan.source.url})`);
  return document(
    copy.heading,
    `/plans/${plan.slug}`,
    plan.pageOverrides?.updated ?? planAnswersRevision,
    blocks.join("\n\n"),
  );
}

function homeMarkdown(): string {
  const body = homeFaqs.map((faq) => `## ${faq.question}\n\n${faq.answer}`).join("\n\n");
  return document("Training plans and coaching for runners.", "/", homeContentRevision, body);
}

function pricingMarkdown(): string {
  const sections = pricingText().trim().split("\n\n").slice(2).join("\n\n");
  return document("Anystride pricing", "/pricing", productUpdated, sections);
}

function forCoachesMarkdown(): string {
  const body = [
    "Anystride’s running coach software lets approved coaches invite athletes, build 1 to 24 week plans, assign workouts and review results. You can sell coaching services through a storefront. Anystride takes a commission, and coach approval is required.",
    "## How do I manage athletes and their training?",
    "After coach approval, invite athletes by email and share the invitation link. Athletes accept before you can access their training calendars. Build plans from 1 to 24 weeks, assign workouts and review recorded results. Athletes can revoke access from their account.",
    "### One account, separate views",
    "Coach view contains your athletes, plans, profile, services and sales. Switch to runner view for your own calendar, coaches and purchases. Your choice is remembered, so you do not need separate accounts.",
    "### Strava and watch integrations",
    "Strava syncing is a limited beta with capacity for ten connected athletes across Anystride. Athletes control sharing separately for each coach; Only You activities are not shared with coaches. Manual workout recording and Strava CSV import are also available. Direct Garmin and COROS syncing and sending workouts to watches are not available.",
    `The training workspace is in early access. Subscription pricing has not been announced. [Read the pricing details](${BASE}/pricing).`,
    "## Your first coaching week",
    "1. Apply for review. Introduce your experience and approach. Athlete tools open after approval.",
    "2. Invite one athlete. Send your invitation message and wait for their consent to share a calendar.",
    "3. Assign and review training. Schedule a week, then review the results your athlete records.",
    "## What do runners see on the storefront?",
    "Describe your experience and the runners you work with. Give each service its own description, inclusions and price. Publish your storefront when it is ready, then use its link wherever runners discover your work.",
    "## What happens after I apply?",
    "An account is the start of an application. It is not automatic approval or a promise of customers. Enter your email at coach sign up, complete your coaching profile for review, then set up services after approval. Services need review, and Stripe payouts must be set up before selling.",
    "## What does an account cost?",
    "Free to create an account. Anystride takes a commission when you make a storefront sale. The training workspace is in early access. Subscription pricing has not been announced. Anystride takes a 10% commission on storefront sales, including payment processing.",
    "## Frequently asked questions",
    "### What does Anystride’s running coach software include?",
    "After coach approval, invite athletes by email and share the invitation link. Athletes accept before you can access their training calendars. Athletes can revoke access from their account. Build plans from 1 to 24 weeks, assign workouts and review recorded results. Direct Garmin and COROS syncing and sending workouts to watches are not available.",
    "### Does Anystride sync with Garmin or COROS?",
    "Direct Garmin and COROS syncing and sending workouts to watches are not available. Strava syncing is a limited beta with capacity for ten connected athletes across Anystride. Athletes control sharing separately for each coach; Only You activities are not shared with coaches.",
    "### How much does Anystride cost for coaches?",
    `Creating an account is free. The training workspace is in early access. Subscription pricing has not been announced. Anystride takes a 10% commission on storefront sales, including payment processing. [Read the pricing details](${BASE}/pricing).`,
    "### How do runners find my coaching?",
    `Anystride reviews coach applications before approved profiles appear in the [running coach directory](${BASE}/coaches). A listing or storefront does not guarantee visits, enquiries or sales.`,
    "### How does Anystride compare with Final Surge or V.O2?",
    `${coachingCompetitors["final-surge"].strength} ${coachingCompetitors["vdot-coach"].strength} Compare [Final Surge and Anystride](${BASE}/alternatives/final-surge), [V.O2 and Anystride](${BASE}/alternatives/vdot-coach), or the [comparison of all three](${BASE}/alternatives).`,
  ];
  return document("Running coach software for independent coaches", "/for-coaches", forCoachesContentRevision, body.join("\n\n"));
}

function alternativesIndexMarkdown(): string {
  const blocks = [
    "Final Surge is for established team tools, communication and device connections. V.O2 is for custom VDOT pacing and an established marketplace. Anystride is for inviting athletes, assigning plans and reviewing results, with no Garmin or COROS sync or watch delivery.",
    `Sources checked ${alternativesIndexChecked}.`,
  ];
  for (const [slug, entry] of Object.entries(coachingCompetitors)) {
    blocks.push(`## When is ${entry.name} the better fit?`, entry.strength, `[Read the comparison](${BASE}/alternatives/${slug})`);
  }
  return document("Anystride vs Final Surge vs V.O2: which coaching platform fits", "/alternatives", alternativesIndexChecked, blocks.join("\n\n"));
}

function alternativeMarkdown(competitor: keyof typeof coachingCompetitors): string {
  const entry = coachingCompetitors[competitor];
  const buyer = alternativeBuyerAnswers[competitor];
  const blocks = [
    `## ${buyer.question}`,
    buyer.answer,
    `${buyer.crossLink.sentence} [${buyer.crossLink.label}](${absoluteHref(buyer.crossLink.href)}).`,
    `## When ${entry.name} is the better fit`,
    entry.strength,
    "## Compare the work you need to do",
    ...entry.rows.map(([label, other, own]) => `### ${label}\n\n${entry.name}: ${other}\n\nAnystride: ${own}`),
    "## What it costs",
    `${entry.name}: ${entry.price} Listed monthly USD prices; check the source for current terms, taxes and annual options.`,
    "The training workspace is in early access. Subscription pricing has not been announced. Anystride takes a 10% commission on storefront sales, including payment processing. A storefront fee and a software subscription are different costs. We do not claim that Anystride is cheaper overall.",
    "## Check the sources",
    ...entry.sources.map((source) => `- [${source.label}](${source.url})`),
    `Competitor information checked ${comparisonChecked}.`,
  ];
  return document(`An alternative to ${entry.name}?`, `/alternatives/${competitor}`, comparisonChecked, blocks.join("\n\n"));
}

function vdotVersusFinalSurgeMarkdown(): string {
  const blocks = [
    "## Which is better for running coaches, V.O2 or Final Surge?",
    vdotVersusFinalSurgeAnswer(),
    `Published by Anystride, a competing early-access platform. Checked ${comparisonChecked} against vendor pages; not a hands-on competitor account review.`,
    "## Training approach",
    "V.O2 emphasizes VDOT-based pacing and updates from race results. Final Surge provides a structured workout builder with pace, heart-rate and power targets.",
    "## Athlete communication",
    "V.O2 offers workout commenting. Final Surge lists workout comments, a mailbox and team social walls. Test how each fits your feedback routine.",
    "## Running a business",
    "Both offer ways to sell coaching. V.O2 has a searchable coaching marketplace. Final Surge also describes intake questionnaires, waivers and recurring subscriptions.",
    "## Your devices",
    "Both list device connections. Verify the exact watch, direction of sync and workout types you need; a connection does not mean every metric transfers.",
    "## Compare the same roster size",
    "For 25 athletes, listed monthly coach subscriptions are $29.99 at V.O2 and $39 at Final Surge. For five athletes, Final Surge lists $19; V.O2’s 25-athlete tier is $29.99. These are USD software subscription prices, not a comparison of payment fees or every feature.",
    `Sources: [V.O2 features and pricing](https://vdoto2.com/vdot-coach) · [Final Surge pricing](https://www.finalsurge.com/pricing) · [Final Surge features](https://www.finalsurge.com/coaches) · [Business tools](https://www.finalsurge.com/coaching-business)`,
    "## Try the same task in each platform",
    "1. Invite a consenting athlete and confirm access.",
    "2. Create a structured workout and assign a training week.",
    "3. Record a result and find the information needed for feedback.",
    "4. Check device delivery, communication and total costs.",
    `Anystride is another option to evaluate, with fewer integrations and an early-access workspace. Read the [Final Surge alternative for running coaches](${BASE}/alternatives/final-surge).`,
  ];
  return document("V.O2 vs Final Surge", "/compare/vdot-vs-final-surge", comparisonChecked, blocks.join("\n\n"));
}

function pfitzMarkdown(): string {
  const blocks = [
    "Pick Hansons if you would rather run six days a week, cap the long run at 16 miles and practice goal marathon pace every Thursday. Pick Pfitz 18/55 if you can handle 20-mile long runs and midweek medium-long runs on five running days.",
    "Anystride is independent. Anystride is not affiliated with or endorsed by Pete Pfitzinger, Scott Douglas, Human Kinetics, Luke Humphrey, Keith and Kevin Hanson, or Hansons Coaching Services.",
    "Facts checked Nov 22, 2026 against the sources below.",
    "## How do Pfitz 18/55 and Hansons compare at a glance?",
    "Pfitz 18/55 is 18 weeks, peaks at 55 miles, and takes the long run to 20 miles on five running days. Hansons is also 18 weeks. The free Beginner plan peaks at 57.5 miles and the Advanced plan at 61.5, with the long run capped at 16 miles.",
    "Pfitz 18/55: 18 weeks, 5 running days in peak weeks, week 1 is 33 miles, peak 55 miles in week 11, longest run 20 miles. Sources: [Advanced Marathoning, 4th ed.](https://us.humankinetics.com/products/advanced-marathoning-4th-edition) and [Calendar Hack](https://defy.org/hacks/calendarhack/?p=pfitz_18_55&u=mi).",
    "Hansons Beginner: 18 weeks, 6 days a week from week 6, week 1 is 12 miles, peak 57.5 miles in week 15, longest run 16 miles. Source: [Beginner plan PDF](https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf).",
    "Hansons Advanced: 18 weeks, 6 days every week, week 1 is 38 miles, peak 61.5 miles in week 15, longest run 16 miles. Source: [Advanced plan PDF](https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf).",
    "## Which plan has the longer long run?",
    "Pfitz 18/55 has the longer long run, at 20 miles. Both Hansons plans cap the long run at 16 miles, in weeks 11, 13, and 15. The [book preview](https://lukehumphreyrunning.com/wp-content/uploads/2015/11/preview_HMM2.pdf) describes the Hansons long run on already-tired legs as simulating \"the last 16 miles of the marathon, not the first 16 miles.\"",
    "## Which plan needs more weekly mileage?",
    "Hansons has the higher peak week. The Beginner plan peaks at 57.5 miles in week 15, and the Advanced plan peaks at 61.5 miles in week 15. Pfitz 18/55 peaks at 55 miles in week 11. Pfitz 18/55 starts at 33 miles. The Beginner plan starts at 12 miles. The Advanced plan starts at 38 miles.",
    "## What are the hard workouts in each plan?",
    "Pfitz 18/55 uses lactate-threshold runs, medium-long runs, and a marathon-pace long run. Hansons uses three SOS days: Tuesday speed or strength, a Thursday tempo, and a Sunday long run.",
    "## Where is Hansons the better choice?",
    "Hansons is the better choice when you want six running days, a 16-mile long-run cap, and Thursday practice at goal marathon pace.",
    "## Where is Pfitz 18/55 the better choice?",
    "Pfitz 18/55 is the better choice when you can handle a 20-mile long run and midweek medium-long runs on five running days.",
    "## What if neither plan fits?",
    `A first marathon, or a week that should stay lower than these plans, points somewhere else. Read the [Hal Higdon Marathon Novice 1 overview](${BASE}/plans/higdon-marathon-novice-1). This page does not promise a race result from hiring a coach.`,
    "## Frequently asked questions",
    "### Is Hansons easier than Pfitzinger?",
    "Neither source rates one plan as easier. Hansons caps the long run at 16 miles and schedules six running days. Pfitz 18/55 schedules a 20-mile long run, five running days in peak weeks, and a first week of 33 miles.",
    "### Why does Hansons stop the long run at 16 miles?",
    "Both free Hansons plans set the longest run at 16 miles, in weeks 11, 13, and 15. The book preview names the reason cumulative fatigue.",
    "### Can I switch from Hansons to Pfitz mid-cycle?",
    "Neither the free Hansons plans nor Advanced Marathoning describes a mid-cycle switch. Do not switch mid-block without a coach.",
    "### How many miles a week before starting Pfitz 18/55?",
    "Week 1 of Pfitz 18/55 is 33 miles. These sources do not give a separate mileage rule for the weeks before week 1.",
    "### Which plan is better for a Boston qualifier?",
    "Neither source makes a Boston qualifier claim. Compare the structure instead.",
    "## Sources checked Nov 22, 2026",
    "- [Pfitzinger and Douglas, Advanced Marathoning, 4th ed. (Human Kinetics)](https://us.humankinetics.com/products/advanced-marathoning-4th-edition)",
    "- [Calendar Hack: the book's Pfitz 18/55 schedule in miles](https://defy.org/hacks/calendarhack/?p=pfitz_18_55&u=mi)",
    "- [Hansons Coaching Services free Beginner marathon plan (PDF)](https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf)",
    "- [Hansons Coaching Services free Advanced marathon plan (PDF)](https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf)",
    "- [Hansons Marathon Method, 2nd ed., book preview](https://lukehumphreyrunning.com/wp-content/uploads/2015/11/preview_HMM2.pdf)",
  ];
  return document("Pfitz 18/55 vs Hansons Marathon Method", "/compare/pfitz-18-55-vs-hansons", pfitzHansonsRevision, blocks.join("\n\n"));
}

const STATIC_MARKDOWN: Record<string, () => string> = {
  "/": homeMarkdown,
  "/pricing": pricingMarkdown,
  "/for-coaches": forCoachesMarkdown,
  "/alternatives": alternativesIndexMarkdown,
  "/alternatives/final-surge": () => alternativeMarkdown("final-surge"),
  "/alternatives/vdot-coach": () => alternativeMarkdown("vdot-coach"),
  "/compare/vdot-vs-final-surge": vdotVersusFinalSurgeMarkdown,
  "/compare/pfitz-18-55-vs-hansons": pfitzMarkdown,
};

/** Public paths that have a markdown mirror, in llms-full order. */
export function markdownPaths(): string[] {
  const plans = getAllPlans().map((plan) => `/plans/${plan.slug}`).sort();
  const guides = getAllGuides().map((guide) => `/guides/${guide.slug}`).sort((a, b) => a.localeCompare(b));
  return [
    "/",
    "/pricing",
    "/for-coaches",
    ...plans,
    ...guides,
    "/compare/pfitz-18-55-vs-hansons",
    "/compare/vdot-vs-final-surge",
    "/alternatives",
    "/alternatives/final-surge",
    "/alternatives/vdot-coach",
  ];
}

export function hasMarkdownMirror(path: string): boolean {
  return markdownPaths().includes(path);
}

/** `key` is the rewrite path without `.md`. `index` is the homepage. */
export function pageMarkdown(key: string): string | null {
  if (!key || key.includes("..")) return null;
  const path = key === "index" ? "/" : `/${key}`;
  if (!hasMarkdownMirror(path)) return null;
  const fixed = STATIC_MARKDOWN[path];
  if (fixed) return fixed();
  if (path.startsWith("/plans/")) {
    const plan = getAllPlans().find((item) => item.slug === path.slice("/plans/".length));
    return plan ? planMarkdown(plan) : null;
  }
  if (path.startsWith("/guides/")) {
    const guide = getAllGuides().find((item) => item.slug === path.slice("/guides/".length));
    return guide ? guideMarkdown(guide) : null;
  }
  return null;
}

export function llmsFullText(): string {
  return markdownPaths().map((path) => pageMarkdown(path === "/" ? "index" : path.slice(1)) ?? "").join("\n");
}
