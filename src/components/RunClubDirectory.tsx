"use client";

import Link from "next/link";
import { useState } from "react";
import { searchRunClubs, type SearchCity } from "@/lib/run-club-search";

export function RunClubDirectory({ cities }: { cities: SearchCity[] }) {
  const [query, setQuery] = useState("");
  const results = searchRunClubs(cities, query);
  const searching = Boolean(query.trim());
  const count = results.reduce((sum, { matches }) => sum + matches.length, 0);

  return (
    <section className="mt-10" aria-label="Browse run clubs">
      <label htmlFor="club-search" className="block text-sm font-semibold">City, neighborhood or club name</label>
      <div className="mt-2 flex max-w-xl gap-3">
        <input id="club-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder="Try Brooklyn or Seattle Frontrunners" className="min-h-12 min-w-0 flex-1 rounded-lg border border-border bg-background px-4 text-base" />
        {query && <button type="button" onClick={() => setQuery("")} className="px-2 text-sm font-semibold text-brand">Clear</button>}
      </div>
      <h2 className="mt-9 mb-2 text-xl font-semibold tracking-tight" aria-live="polite" aria-atomic="true">
        {searching ? `${count} matching ${count === 1 ? "club" : "clubs"}` : "Browse by city"}
      </h2>
      {!count && <p className="py-4 text-muted-foreground">Try another city, neighborhood or part of the club’s name.</p>}
      <ul className={searching ? "divide-y divide-border" : "grid gap-x-10 sm:grid-cols-2"}>
        {results.map(({ city, matches }) => (
          <li key={city.slug} className="border-t border-border py-1">
            <Link href={`/run-clubs/${city.slug}`} className="group flex min-h-16 items-center justify-between gap-4 py-2">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-xl font-semibold tracking-tight group-hover:text-brand">{city.name}</span>
                {city.state !== "DC" && <span className="font-mono text-xs text-muted-foreground">{city.state}</span>}
              </span>
              <span className="flex shrink-0 items-center gap-3 text-sm text-muted-foreground">{city.clubs.length} clubs <span aria-hidden="true" className="text-brand">→</span></span>
            </Link>
            {searching && <ul className="mb-3 flex flex-wrap gap-x-5">{matches.map((club) => (
              <li key={club.slug}><Link href={`/run-clubs/${city.slug}#${club.slug}`} className="inline-flex min-h-11 items-center text-sm font-medium underline decoration-border underline-offset-4 hover:text-brand">{club.name}</Link></li>
            ))}</ul>}
          </li>
        ))}
      </ul>
    </section>
  );
}
