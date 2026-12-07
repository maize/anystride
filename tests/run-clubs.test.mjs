import assert from "node:assert/strict";
import test from "node:test";
import { load } from "./support/load-module.mjs";

const { runClubCities, getRunClubCity } = load("src/lib/run-clubs.ts");
const { searchRunClubs } = load("src/lib/run-club-search.ts");
const { runClubVisits } = load("src/data/run-club-visits.ts");
const { getAllSitePaths } = load("src/lib/site-urls.ts");

test("imported clubs resolve to unique city anchors with public source profiles", () => {
  const paths = getAllSitePaths();
  const slugs = new Set();
  for (const city of runClubCities) {
    assert.ok(paths.includes(`/run-clubs/${city.slug}`));
    assert.equal(getRunClubCity(city.slug), city);
    assert.ok(city.clubs.length > 0);
    for (const club of city.clubs) {
      assert.ok(!slugs.has(club.slug));
      slugs.add(club.slug);
      assert.equal(club.source, `https://www.rrca.org/club/${club.slug}/`);
      if (club.website) assert.match(new URL(club.website).protocol, /^https?:$/);
    }
  }
  for (const slug of Object.keys(runClubVisits)) assert.ok(slugs.has(slug), `Review first-visit note for ${slug}`);
  assert.equal(getRunClubCity("made-up-city"), undefined);
});

test("directory searches city aliases, neighborhoods and club names together", () => {
  const nyc = getRunClubCity("new-york");
  for (const query of ["NYC", "New York City", " New York, NY "]) {
    assert.equal(searchRunClubs(runClubCities, query)[0].matches.length, nyc.clubs.length);
  }
  assert.equal(searchRunClubs(runClubCities, "nyc brooklyn prospect")[0].matches[0].slug, "prospect-park-track-club");
  assert.deepEqual(Array.from(searchRunClubs(runClubCities, "LA"), ({ city }) => city.slug), ["los-angeles"]);
  assert.equal(searchRunClubs(runClubCities, "no-such-running-club").length, 0);
  assert.equal(searchRunClubs(runClubCities, " ").length, runClubCities.length);
});
