import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { runClubVisits } from "@/data/run-club-visits";
import { getRunClubCity, runClubCheckedOn, runClubCities, runClubSource } from "@/lib/run-clubs";

type Props = { params: Promise<{ city: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return runClubCities.map(({ slug }) => ({ city: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const city = getRunClubCity((await params).city);
  if (!city) notFound();
  const title = `Run clubs in ${city.name}`;
  const description = `Explore ${city.clubs.length} running clubs listed in ${city.name}, including ${city.clubs[0].name}. Find a group and check where its next run meets.`;
  const url = `/run-clubs/${city.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default async function RunClubCityPage({ params }: Props) {
  const city = getRunClubCity((await params).city);
  if (!city) notFound();
  const featuredClub = city.clubs.find((club) => runClubVisits[club.slug]);
  const visit = featuredClub && runClubVisits[featuredClub.slug];
  const checked = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(runClubCheckedOn));
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
      <Link href="/run-clubs" className="action-link"><span aria-hidden="true">←</span> All run clubs</Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Run clubs in {city.name}</h1>
      {visit && <section className="my-8 border-l-4 border-brand bg-muted px-5 py-5 sm:px-7">
        <p className="eyebrow">For your first visit</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">{visit.heading}</h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{visit.note}</p>
        <a href={visit.url} data-club-city={city.slug} data-club-slug={featuredClub.slug} className="action-link">See the club’s visitor details <span aria-hidden="true">↗</span></a>
      </section>}
      <h2 className="mt-9 text-xl font-semibold tracking-tight">{city.clubs.length} local clubs</h2>
      <p className="mt-2 text-sm text-muted-foreground">Locations below are as listed by the Road Runners Club of America. Check with the club for meeting points, pace groups and any fees.</p>
      <ul className="mt-5 divide-y divide-border border-y border-border">
        {city.clubs.map((club) => (
          <li id={club.slug} key={club.slug} className="scroll-mt-5 py-4 target:bg-muted sm:flex sm:items-center sm:justify-between sm:gap-8">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">{club.name}</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">{club.locality}, {city.state}
                {club.website && <> · <a href={club.source} aria-label={`RRCA profile for ${club.name}`} className="underline decoration-border underline-offset-4 hover:text-brand">RRCA profile</a></>}
              </p>
            </div>
            <a href={club.website ?? club.source} data-club-city={city.slug} data-club-slug={club.slug}
              aria-label={`${club.website ? "Club website" : "RRCA listing"} for ${club.name}`} className="action-link shrink-0 text-brand">
              {club.website ? "Club website" : "RRCA listing"} <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted-foreground">Club listings from the <a href={runClubSource} className="underline underline-offset-4 hover:text-brand">RRCA directory</a>, checked <time dateTime={runClubCheckedOn}>{checked}</time>. <a href={`mailto:hello@anystride.com?subject=${encodeURIComponent(`Run club correction in ${city.name}`)}`} className="underline underline-offset-4 hover:text-brand">Send a correction</a>.</p>
    </div>
  );
}
