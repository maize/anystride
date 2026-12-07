import type { Metadata } from "next";
import { RunClubDirectory } from "@/components/RunClubDirectory";
import { runClubCities } from "@/lib/run-clubs";

const title = "Run club directory by city";
const description = "Find a local running club by city, neighborhood or name. Browse club websites and get first-visit details from local organizers.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/run-clubs" },
  openGraph: { title, description, url: "/run-clubs" },
};

export default function RunClubsPage() {
  const count = runClubCities.reduce((sum, city) => sum + city.clubs.length, 0);
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
      <header className="border-l-4 border-brand pl-5 sm:pl-7">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">U.S. club directory</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">Find a run club</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Explore {count} clubs across {runClubCities.length} cities. Pick a city to find local groups and see how to join a first run.</p>
      </header>
      <RunClubDirectory cities={runClubCities.map(({ name, state, slug, clubs }) => ({
        name, state, slug, clubs: clubs.map(({ name, slug, locality }) => ({ name, slug, locality })),
      }))} />
      <aside className="mt-12 border-t border-border pt-5 text-sm text-muted-foreground">
        Know a club we missed? <a className="font-medium text-brand underline underline-offset-4" href="mailto:hello@anystride.com?subject=Run%20club%20directory">Suggest a club or correction</a> with its city and a public club link.
      </aside>
    </div>
  );
}
