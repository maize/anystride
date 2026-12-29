import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { marathonHubRevision } from "@/lib/content-revisions";
import { getAllPlans, filterPlans } from "@/lib/plans";
import { getAllGuides } from "@/lib/guides";
import { PlanCard } from "@/components/PlanCard";
import { JsonLd } from "@/components/JsonLd";
import {
  DISTANCE_LABELS,
  DISTANCE_ORDER,
  LEVEL_LABELS,
  type Distance,
} from "@/data/types";

function distancesWithPlans(): Distance[] {
  const present = new Set(getAllPlans().map((p) => p.distance));
  return DISTANCE_ORDER.filter((d) => present.has(d));
}

export function generateStaticParams() {
  return distancesWithPlans().map((distance) => ({ distance }));
}

function isDistance(v: string): v is Distance {
  return (DISTANCE_ORDER as string[]).includes(v);
}

const FIVE_K_GUIDE_ORDER = [
  "couch-to-5k-guide",
  "run-walk-method",
  "how-long-to-train-for-a-race",
  "base-building-for-runners",
  "rest-days-for-runners",
  "strength-training-for-runners",
];

const MARATHON_TITLE = "Free marathon training plans and programs";
const MARATHON_DESCRIPTION =
  "Compare free marathon training plans and programs from Hal Higdon, Hansons and Pfitzinger. These are method overviews that link to official sources, not hosted full schedules.";
const MARATHON_UPDATED = marathonHubRevision;
const HIGDON_MARATHON_URL =
  "https://www.halhigdon.com/training-programs/marathon-training/novice-1-marathon/";
const HANSONS_BEGINNER_URL =
  "https://s3.us-central-1.wasabisys.com/hansons/Beginner_Marathon_-_new.pdf";
const HANSONS_ADVANCED_URL =
  "https://s3.us-central-1.wasabisys.com/hansons/Advanced_Marathon_-_new.pdf";
const PFITZ_BOOK_URL =
  "https://us.humankinetics.com/products/advanced-marathoning-4th-edition";

const MARATHON_FAQS = [
  {
    q: "What is the best free marathon training plan?",
    a: "There is no single best free marathon training plan for every runner. Match the plan to your experience and the days you can run. Hal Higdon Marathon Novice 1 is listed here as beginner, 18 weeks and 4 days a week. Hansons Marathon Method is listed as intermediate, 18 weeks and 6 days a week, with a 16-mile long run cap. Pfitzinger 18/55 is listed as advanced, 18 weeks and 5 days a week, peaking at 55 miles. These Anystride pages are method overviews that link to the official sources.",
  },
  {
    q: "Are full marathon training schedules hosted on Anystride?",
    a: "No. The three marathon entries on this page are method overviews. Each overview explains the plan and links to the official source. Full week-by-week marathon schedules are not hosted here.",
  },
] as const;

export async function generateMetadata({
  params,
}: PageProps<"/training-plans/[distance]">): Promise<Metadata> {
  const { distance } = await params;
  if (!isDistance(distance)) return { title: "Plans not found" };
  const label = DISTANCE_LABELS[distance];
  return {
    title: distance === "5k"
      ? "Free 5K training plans: Couch to 5K and more"
      : distance === "marathon"
        ? MARATHON_TITLE
        : `Free ${label} training plans`,
    description: distance === "5k"
      ? "Compare a 9-week Couch to 5K schedule, a 4-week base-building plan and a Hal Higdon 5K overview. Choose by experience and weekly commitment."
      : distance === "marathon"
        ? MARATHON_DESCRIPTION
        : `Compare ${label} training schedules and method overviews by experience, plan length and training days. See which plans you can follow here and find official sources.`,
    alternates: { canonical: `/training-plans/${distance}` },
  };
}

export default async function DistanceHubPage({
  params,
}: PageProps<"/training-plans/[distance]">) {
  const { distance } = await params;
  if (!isDistance(distance)) notFound();

  const plans = filterPlans({ distance });
  if (plans.length === 0) notFound();

  const label = DISTANCE_LABELS[distance];
  const planSlugs = new Set(plans.map((p) => p.slug));
  const guides = getAllGuides().filter((g) =>
    (g.relatedPlans ?? []).some((s) => planSlugs.has(s)),
  );
  const relevantGuides = distance === "5k"
    ? FIVE_K_GUIDE_ORDER.flatMap((slug) => guides.filter((guide) => guide.slug === slug))
    : guides;
  const url = `https://anystride.com/training-plans/${distance}`;
  const isMarathon = distance === "marathon";

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: isMarathon ? MARATHON_TITLE : `Free ${label} training plans`,
          url,
          ...(isMarathon ? { dateModified: MARATHON_UPDATED } : {}),
        }}
      />
      {isMarathon && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: MARATHON_FAQS.map((faq) => ({
              "@type": "Question",
              name: faq.q,
              acceptedAnswer: { "@type": "Answer", text: faq.a },
            })),
          }}
        />
      )}

      <h1 className="text-hero-gradient text-3xl font-bold tracking-tight sm:text-4xl">
        {isMarathon ? MARATHON_TITLE : `Free ${label} training plans`}
      </h1>
      {isMarathon ? (
        <>
          <p className="mt-2 text-xs text-muted-foreground">
            Updated December 29, 2026
          </p>
          <aside className="mt-6 rounded-xl border border-border bg-muted px-4 py-3" aria-label="TL;DR">
            <p className="text-xs font-semibold tracking-wide">TL;DR</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              These free marathon training plans are method overviews of Hal Higdon Marathon Novice 1, Hansons Marathon Method and Pfitzinger 18/55. Start with Higdon Novice 1 if this is a first marathon and you can run four days a week. Hansons and Pfitzinger ask for more weekly running. Full schedules stay on the official sources.
            </p>
          </aside>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Free marathon training plans and programs on this page are method overviews, not hosted week-by-week schedules. Compare the three listed programs by experience, plan length and training days, then use the official source for the full schedule.
          </p>
        </>
      ) : (
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
          Compare {label} plans by your starting point, the number of weeks and
          the days you can train. Complete schedules are free to follow here.
          Method overviews explain a plan and link to its official source.
        </p>
      )}
      {distance === "10k" && (
        <p className="mt-4 max-w-2xl text-muted-foreground">
          If the opening week is more running than you do now, a{" "}
          <Link href="/plans/base-building-4-week" className="font-medium text-brand underline underline-offset-4">4-week base building plan</Link>
          {" "}builds an easy aerobic routine before a 10K schedule.
        </p>
      )}
      {isMarathon && (
        <p className="mt-4 max-w-2xl text-muted-foreground">
          <Link
            href="/compare/pfitz-18-55-vs-hansons"
            className="font-medium text-brand underline underline-offset-4"
          >
            Compare marathon plans
          </Link>
          : Pfitz 18/55 and the Hansons Marathon Method, on long runs, peak weeks, and running days.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/compare"
          className="rounded-full border border-border px-5 py-2 text-sm font-medium transition-all duration-300 ease-stride hover:border-brand active:scale-[0.98]"
        >
          Compare plans
        </Link>
        <Link
          href="/calculator"
          className="rounded-full border border-border px-5 py-2 text-sm font-medium transition-all duration-300 ease-stride hover:border-brand active:scale-[0.98]"
        >
          Find my paces
        </Link>
      </div>

      {distance === "5k" && <section aria-labelledby="choose-5k-plan" className="mt-10 border-t border-border pt-8">
        <h2 id="choose-5k-plan" className="text-xl font-semibold">Which 5K plan fits your starting point?</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-muted-foreground">
          <p><Link href="/plans/couch-to-5k" className="font-medium text-brand underline underline-offset-4">Couch to 5K</Link> has a complete nine-week run/walk schedule with three sessions a week. It starts with short running intervals and builds toward 30 minutes of continuous running; the distance you cover depends on your pace.</p>
          <p><Link href="/plans/base-building-4-week" className="font-medium text-brand underline underline-offset-4">Base Building</Link> is a four-week block for runners who can already jog for 20–30 minutes. It focuses on a regular easy-running routine before a race-specific plan.</p>
          <p><Link href="/plans/higdon-5k-intermediate" className="font-medium text-brand underline underline-offset-4">Hal Higdon’s 5K Intermediate overview</Link> describes an eight-week, five-day-a-week option for runners who can already finish a 5K. Read the method here, then use the linked official source for the full schedule.</p>
        </div>
      </section>}

      {distance === "5k" && <section aria-labelledby="5k-plan-questions" className="mt-8 max-w-3xl space-y-4">
        <h2 id="5k-plan-questions" className="text-xl font-semibold">Before choosing a free 5K training plan</h2>
        <details>
          <summary className="cursor-pointer font-medium">Which plan can I follow without an account?</summary>
          <p className="mt-2 text-muted-foreground">The complete Couch to 5K and Base Building schedules are free to read here. Choose a plan card marked “Complete schedule” to see its sessions. Method overviews link to the original provider for the full schedule.</p>
        </details>
        <details>
          <summary className="cursor-pointer font-medium">Does Couch to 5K guarantee a 5K in 30 minutes?</summary>
          <p className="mt-2 text-muted-foreground">No. The nine-week schedule builds toward 30 minutes of continuous running. The distance covered in that time depends on your pace.</p>
        </details>
      </section>}

      {isMarathon && (
        <>
          <section aria-labelledby="which-marathon-plan" className="mt-10 border-t border-border pt-8">
            <h2 id="which-marathon-plan" className="text-xl font-semibold">Which marathon training plan should I start with?</h2>
            <div className="mt-4 max-w-3xl space-y-4 text-muted-foreground">
              <p>
                Start with the plan that matches your current running and the days you can train.{" "}
                <Link href="/plans/higdon-marathon-novice-1" className="font-medium text-brand underline underline-offset-4">Hal Higdon Marathon Novice 1</Link>
                {" "}is listed here as a beginner plan: 18 weeks and 4 days a week.{" "}
                <a href={HIGDON_MARATHON_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-4">
                  Hal Higdon Novice 1
                </a>
                {" "}lists the same 18 weeks, 4 runs a week and beginner level.
              </p>
              <p>
                <Link href="/plans/hansons-marathon-method" className="font-medium text-brand underline underline-offset-4">Hansons Marathon Method</Link>
                {" "}is listed here as intermediate: 18 weeks, 6 days a week and a 16-mile long run cap. The free{" "}
                <a href={HANSONS_BEGINNER_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-4">
                  Hansons Beginner marathon PDF
                </a>
                {" "}uses six running days from week 6, and the{" "}
                <a href={HANSONS_ADVANCED_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-4">
                  Hansons Advanced marathon PDF
                </a>
                {" "}uses six running days from week 1. Both cap the long run at 16 miles.
              </p>
              <p>
                <Link href="/plans/pfitzinger-18-55" className="font-medium text-brand underline underline-offset-4">Pfitzinger 18/55</Link>
                {" "}is listed here as advanced: 18 weeks, 5 days a week, peaking at 55 miles.{" "}
                <a href={PFITZ_BOOK_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-4">
                  Advanced Marathoning
                </a>
                {" "}from Human Kinetics lists 18-week schedules on up to 55 miles a week.
              </p>
            </div>
          </section>

          <section aria-labelledby="hal-higdon-marathon-plan" className="mt-10">
            <h2 id="hal-higdon-marathon-plan" className="text-xl font-semibold">Where can I find a Hal Higdon marathon training plan?</h2>
            <p className="mt-4 max-w-3xl text-muted-foreground">
              Hal Higdon publishes the Novice 1 marathon program on his official site as an 18-week beginner plan with 4 runs a week and a 20-mile longest run. Read the{" "}
              <Link href="/plans/higdon-marathon-novice-1" className="font-medium text-brand underline underline-offset-4">Hal Higdon marathon training overview</Link>
              {" "}here, then use the{" "}
              <a href={HIGDON_MARATHON_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-4">
                official Hal Higdon Novice 1 marathon plan
              </a>
              {" "}for the full schedule. Anystride does not host that week-by-week schedule.
            </p>
          </section>

          <section aria-labelledby="marathon-plan-comparison" className="mt-10">
            <h2 id="marathon-plan-comparison" className="text-xl font-semibold">How do these marathon training programs compare?</h2>
            <p className="mt-4 max-w-3xl text-muted-foreground">
              The table uses the plan listings on Anystride. It compares level, length, training days and the peak session. It does not reprint copyrighted schedules.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table
                className="w-full min-w-[640px] border-collapse text-left text-sm"
                aria-labelledby="marathon-plan-comparison"
              >
                <caption className="sr-only">
                  Comparison of free marathon training plan overviews by level, weeks, days a week and peak session
                </caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-4 font-semibold">Plan</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Level</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Length</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Days a week</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Peak session</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((plan) => (
                    <tr key={plan.slug} className="border-b border-border align-top">
                      <th scope="row" className="py-2 pr-4 font-medium">
                        <Link href={`/plans/${plan.slug}`} className="text-brand underline underline-offset-4">
                          {plan.name}
                        </Link>
                      </th>
                      <td className="py-2 pr-4 text-muted-foreground">{LEVEL_LABELS[plan.level]}</td>
                      <td className="py-2 pr-4 text-muted-foreground">{plan.durationWeeks} weeks</td>
                      <td className="py-2 pr-4 text-muted-foreground">{plan.daysPerWeek}</td>
                      <td className="py-2 pr-4 text-muted-foreground">{plan.peakWorkout}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
              Hansons Beginner uses six running days from week 6. On long marathon runs, see{" "}
              <Link href="/guides/how-to-breathe-while-running" className="font-medium text-brand underline underline-offset-4">
                how to breathe while running
              </Link>
              .
            </p>
          </section>
        </>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <PlanCard key={plan.slug} plan={plan} />
        ))}
      </div>

      {isMarathon && (
        <section aria-labelledby="marathon-plan-faqs" className="mt-12 border-t border-border pt-8">
          <h2 id="marathon-plan-faqs" className="text-xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-4 max-w-3xl space-y-4">
            {MARATHON_FAQS.map((faq) => (
              <div key={faq.q}>
                <h3 className="font-semibold">{faq.q}</h3>
                <p className="mt-1 text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {relevantGuides.length > 0 && (
        <section className="mt-12 border-t border-border pt-8">
          <h2 className="text-xl font-semibold tracking-tight">
            {label} training guides
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {relevantGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group rounded-xl border border-border p-5 transition-all duration-300 ease-stride hover:-translate-y-0.5 hover:border-brand"
              >
                <h3 className="font-semibold transition-colors duration-300 ease-stride group-hover:text-brand">
                  {guide.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {guide.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
