import assert from "node:assert/strict";
import test from "node:test";

import { load } from "./support/load-module.mjs";

const { linkRacerNames } = load("src/lib/link-racer-names.ts");

const racers = [
  { name: "Haven Hailu", slug: "haven-hailu" },
  { name: "Freweyni Hailu", slug: "freweyni-hailu" },
  { name: "Agnes Jebet Ngetich", slug: "agnes-jebet-ngetich" },
  { name: "Jebet Ngetich", slug: "jebet-ngetich" },
  { name: "Cole Hocker", slug: "cole-hocker" },
  { name: "Faith Kipyegon", slug: "faith-kipyegon" },
];

function textOf(segments) {
  return segments.map((segment) => (typeof segment === "string" ? segment : segment.name)).join("");
}

function linksOf(segments) {
  return JSON.parse(JSON.stringify(segments.filter((segment) => typeof segment !== "string")));
}

test("links the first exact full name and leaves every other character unchanged", () => {
  const text = "Cole Hocker led, then Cole Hocker kicked past Faith Kipyegon.";
  const segments = linkRacerNames(text, racers);
  assert.deepEqual(linksOf(segments), [
    { name: "Cole Hocker", slug: "cole-hocker" },
    { name: "Faith Kipyegon", slug: "faith-kipyegon" },
  ]);
  assert.equal(textOf(segments), text);
});

test("matches full names only, longest first, and ignores similar or shorter names", () => {
  const hailu = "Freweyni Hailu led the race, while Haven Hailu closed.";
  assert.deepEqual(linksOf(linkRacerNames(hailu, racers)), [
    { name: "Freweyni Hailu", slug: "freweyni-hailu" },
    { name: "Haven Hailu", slug: "haven-hailu" },
  ]);

  const onlyFreweyni = "Freweyni Hailu led an Ethiopian sweep.";
  assert.deepEqual(linksOf(linkRacerNames(onlyFreweyni, racers)), [
    { name: "Freweyni Hailu", slug: "freweyni-hailu" },
  ]);

  const agnes = "Agnes Jebet Ngetich won, and Jebet Ngetich was second.";
  assert.deepEqual(linksOf(linkRacerNames(agnes, racers)), [
    { name: "Agnes Jebet Ngetich", slug: "agnes-jebet-ngetich" },
    { name: "Jebet Ngetich", slug: "jebet-ngetich" },
  ]);

  assert.deepEqual(linksOf(linkRacerNames("Agnes Ngetich posted 8:08.95.", racers)), []);
  assert.deepEqual(linksOf(linkRacerNames("cole hocker finished second.", racers)), []);
  assert.deepEqual(
    linksOf(linkRacerNames("Faith Kipyegon's 14:05.20 win stood.", racers)),
    [{ name: "Faith Kipyegon", slug: "faith-kipyegon" }],
  );
});

test("every published race summary round-trips with at most one link per racer", () => {
  const { getAllRaces, getAllRacers } = load("src/lib/races.ts");
  const published = getAllRacers();
  for (const race of getAllRaces()) {
    const segments = linkRacerNames(race.why, published);
    assert.equal(textOf(segments), race.why);
    const slugs = linksOf(segments).map((segment) => segment.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const segment of linksOf(segments)) {
      const racer = published.find((entry) => entry.slug === segment.slug);
      assert.equal(segment.name, racer.name);
    }
  }
});
