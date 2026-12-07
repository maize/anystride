import directory from "@/data/run-clubs.generated.json";

export type RunClub = {
  name: string;
  slug: string;
  locality: string;
  source: string;
  website?: string;
};

export type RunClubCity = {
  name: string;
  state: string;
  slug: string;
  clubs: RunClub[];
};

export const runClubCities: RunClubCity[] = directory.cities;
export const runClubSource = directory.source;
export const runClubCheckedOn = directory.checkedOn;

export function getRunClubCity(slug: string) {
  return runClubCities.find((city) => city.slug === slug);
}
