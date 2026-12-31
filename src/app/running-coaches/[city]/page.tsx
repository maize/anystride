import Link from "next/link";
import type { Metadata } from "next";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import {
  availableCities,
  availableCitiesFor,
  filterCoachCatalog,
  getAllCoachesWithDiscovered,
  getCityByLegacySlugFor,
  getCityBySlugFor,
} from "@/lib/coaches";
import { citySlug } from "@/lib/slug";
import { CoachCard } from "@/components/CoachCard";
import { JsonLd } from "@/components/JsonLd";
import { formatLongDate } from "@/lib/format-date";
import {
  SAN_FRANCISCO_COACH_TLDR,
  SAN_FRANCISCO_MARATHON_QUESTION,
  SAN_FRANCISCO_RRCA_SOURCE,
  runningCoachCityDescription,
  runningCoachCityFinderAnswer,
  runningCoachCityHeading,
  runningCoachCityPageUpdatedFor,
  runningCoachCityQuestion,
  runningCoachCityTitle,
  sanFranciscoCoachFaqs,
  sanFranciscoMarathonCoachNotes,
} from "@/lib/running-coach-city";

export const dynamic = "force-dynamic";

const loadCity = cache(async (slug: string) => {
  const catalog = await getAllCoachesWithDiscovered();
  const city = getCityBySlugFor(catalog, slug);
  if (city) return { catalog, city };
  const legacy = getCityByLegacySlugFor(catalog, slug);
  if (legacy) permanentRedirect(`/running-coaches/${citySlug(legacy)}`);
  return { catalog, city: undefined };
});

export function generateStaticParams() {
  return availableCities().map((city) => ({ city: citySlug(city) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/running-coaches/[city]">): Promise<Metadata> {
  const { city: slug } = await params;
  const { city } = await loadCity(slug);
  if (!city) return { title: "Coaches not found" };
  return {
    title: runningCoachCityTitle(city),
    description: runningCoachCityDescription(city),
    alternates: { canonical: `/running-coaches/${citySlug(city)}` },
  };
}

export default async function CityCoachesPage({
  params,
}: PageProps<"/running-coaches/[city]">) {
  const { city: slug } = await params;
  const { catalog, city } = await loadCity(slug);
  if (!city) notFound();

  const isOnline = city === "Online";
  const isSanFrancisco = city === "San Francisco";
  const coaches = isOnline ? catalog.filter(coach => coach.format === "online" || coach.format === "hybrid") : filterCoachCatalog(catalog, { city });
  const where = isOnline ? "online" : `in ${city}`;
  const heading = runningCoachCityHeading(city);
  const [finderCount, finderDisclaimer] = runningCoachCityFinderAnswer(city, coaches);
  const url = `https://anystride.com/running-coaches/${citySlug(city)}`;
  const updated = runningCoachCityPageUpdatedFor(city);
  const faqs = isSanFrancisco ? sanFranciscoCoachFaqs() : [];
  const marathonNotes = isSanFrancisco ? sanFranciscoMarathonCoachNotes(coaches) : [];

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: heading,
          url,
          ...(isSanFrancisco ? { dateModified: updated } : {}),
          about: coaches.map((c) => {
            const email = c.link.startsWith("mailto:")
              ? c.link.slice("mailto:".length).split("?")[0]
              : undefined;
            return {
              "@type": "Person",
              name: c.name,
              jobTitle: "Running coach",
              ...(email ? { email } : { url: c.link }),
            };
          }),
        }}
      />
      {faqs.length > 0 ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
              "@type": "Question",
              name: faq.q,
              acceptedAnswer: { "@type": "Answer", text: faq.a },
            })),
          }}
        />
      ) : null}

      <Link
        href="/coaching"
        className="text-sm font-medium text-muted-foreground hover:text-brand"
      >
        ← All coaches
      </Link>

      <h1 className="text-hero-gradient mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        {heading}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">Updated <time dateTime={updated}>{formatLongDate(updated)}</time></p>
      {isSanFrancisco ? (
        <aside className="mt-6 max-w-2xl rounded-xl border border-border bg-muted px-4 py-3" aria-label="TL;DR">
          <p className="text-xs font-semibold tracking-wide">TL;DR</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{SAN_FRANCISCO_COACH_TLDR}</p>
        </aside>
      ) : null}
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        {isOnline
          ? "Online running coaches who work with runners anywhere — from your first 5K to a marathon PR. Browse profiles and connect directly."
          : isSanFrancisco
            ? "Looking for a running coach in San Francisco or the Bay Area? Browse the unclaimed listings below by focus and format, then connect with the coach directly. Each profile links to the coach's own site."
            : `Looking for a running coach ${where}? Browse coaches below by focus and format, then connect with them directly. Each profile links to the coach's own site.`}
      </p>

      <section className="mt-8" aria-labelledby="find-a-coach">
        <h2 id="find-a-coach" className="text-xl font-semibold">{runningCoachCityQuestion(city)}</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">{finderCount} {finderDisclaimer}</p>
        {!isOnline && (
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Runners who are just starting can also compare{" "}
            <Link href="/coaching/focus/beginners" className="font-medium text-brand underline underline-offset-2">running coaches for beginners</Link>.
          </p>
        )}
      </section>

      {isOnline && <section className="mt-8 rounded-xl bg-muted p-6" aria-labelledby="online-fit"><h2 id="online-fit" className="text-xl font-semibold">Compare the support, not just the location</h2><p className="mt-3 text-sm text-muted-foreground">These profiles list online or hybrid coaching, including coaches based in a city. Confirm whether they can work with you in your country and time zone. Directory listings do not establish current availability.</p><ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground"><li>Ask how often your coach reviews training and how you contact them.</li><li>Confirm the full price, minimum commitment and cancellation terms.</li><li>Check the required training app, equipment and feedback channels.</li></ul><div className="mt-4 flex flex-wrap gap-6"><Link href="/coaching/focus/beginners" className="action-link">New to running →</Link><Link href="/coaching/focus/half-marathon" className="action-link">Half marathon coaching →</Link><Link href="/coaching/focus/marathon" className="action-link">Marathon coaching →</Link><Link href="/#account-preview" className="action-link">Explore the account preview →</Link></div></section>}

      {isSanFrancisco && (
        <div className="mt-6 max-w-2xl space-y-3 text-sm text-muted-foreground">
          <p>
            These listings cover different parts of the Bay Area: San Francisco,
            Marin, the East Bay and the Tri-Valley. Some coaches also work online.
            Check each profile for its training focus and follow its source link
            to confirm current service area, format and availability.
          </p>
          <p>
            If you are weighing a local coach against remote coaching, start
            with the kind of feedback and meeting schedule you want. You can also{" "}
            <Link href="/coaching/match" className="font-medium text-brand underline underline-offset-2">
              ask for help finding a coach
            </Link>{" "}
            whose format fits your needs.
          </p>
        </div>
      )}

      {isSanFrancisco ? (
        <section className="mt-8" aria-labelledby="sf-marathon-coach">
          <h2 id="sf-marathon-coach" className="text-xl font-semibold">{SAN_FRANCISCO_MARATHON_QUESTION}</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Start with the listings on this page whose recorded focus includes marathon, then contact each coach directly. The{" "}
            <a
              href={SAN_FRANCISCO_RRCA_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand underline underline-offset-2"
            >
              Road Runners Club of America
            </a>{" "}
            says outlining your goals in advance helps you find a coach that fits.
          </p>
          {marathonNotes.length > 0 ? (
            <ul className="mt-3 max-w-2xl list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              {marathonNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : null}
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Compare{" "}
            <Link href="/coaching/focus/marathon" className="font-medium text-brand underline underline-offset-2">
              marathon running coaches
            </Link>
            ,{" "}
            <Link href="/running-coaches/online" className="font-medium text-brand underline underline-offset-2">
              online running coaches
            </Link>
            , and{" "}
            <Link href="/training-plans/marathon" className="font-medium text-brand underline underline-offset-2">
              marathon training plans
            </Link>
            . If you want group runs while you train, see{" "}
            <Link href="/run-clubs/san-francisco" className="font-medium text-brand underline underline-offset-2">
              run clubs in San Francisco
            </Link>
            .
          </p>
        </section>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coaches.map((coach) => (
          <CoachCard key={coach.slug} coach={coach} href={`/coaching/${coach.slug}`} />
        ))}
      </div>

      {faqs.length > 0 ? (
        <section className="mt-10" aria-labelledby="sf-coach-faq">
          <h2 id="sf-coach-faq" className="text-xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-4 max-w-2xl space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q}>
                <h3 className="font-semibold">{faq.q}</h3>
                <p className="mt-1 text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Cross-links to other cities */}
      <div className="mt-12 border-t border-border pt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Coaches in other cities
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {availableCitiesFor(catalog)
            .filter((c) => c !== city)
            .map((c) => (
              <Link
                key={c}
                href={`/running-coaches/${citySlug(c)}`}
                className="rounded-full border border-border px-4 py-1.5 text-sm font-medium hover:border-brand hover:text-brand"
              >
                {c}
              </Link>
            ))}
        </div>
      </div>

      {/* Coach CTA */}
      <section className="mt-10 flex flex-col gap-3 rounded-2xl bg-muted p-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Coaching {where}?
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            List your coaching on anystride and reach runners searching for a coach
            {isOnline ? " online" : ` ${where}`}.
          </p>
        </div>
        <Link
          href="/coaching/apply"
          className="shrink-0 rounded-full bg-brand px-6 py-2.5 font-medium text-brand-foreground hover:opacity-90"
        >
          Apply to be listed
        </Link>
      </section>
    </div>
  );
}
