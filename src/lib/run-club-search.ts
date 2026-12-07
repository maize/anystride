import type { RunClub, RunClubCity } from "./run-clubs";

export type SearchCity = Omit<RunClubCity, "clubs"> & { clubs: Pick<RunClub, "slug" | "name" | "locality">[] };

const aliases: Record<string, string> = { nyc: "new-york", la: "los-angeles", sf: "san-francisco", dc: "washington-dc" };

function normalize(value: string) {
  return value.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

export function searchRunClubs(cities: SearchCity[], query: string) {
  const words = normalize(query).split(" ").filter(Boolean);
  return cities.flatMap((city) => {
    const cityText = `${city.name} ${city.state} ${city.slug === "new-york" ? "New York City" : ""}`;
    const matches = words.length ? city.clubs.filter((club) => {
      const text = normalize(`${cityText} ${club.name} ${club.locality}`);
      return words.every((word) => Object.hasOwn(aliases, word) ? city.slug === aliases[word] : text.includes(word));
    }) : city.clubs;
    return matches.length ? [{ city, matches }] : [];
  });
}
