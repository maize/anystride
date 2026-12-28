import test from "node:test";
import assert from "node:assert/strict";
import { load } from "./support/load-module.mjs";

const { getAllRacers, ageFromBorn, racesForRacer } = load("src/lib/races.ts");
const { getAllPlans } = load("src/lib/plans.ts");
const {
  COACH_DIRECTORY_HREF,
  PLAN_FINDER_HREF,
  RACER_DESCRIPTION_LIMIT,
  RACER_TITLE_LIMIT,
  birthYearFromBorn,
  bornHeaderSuffix,
  bornQuickFact,
  latestVerifiedResult,
  planLinksForEvents,
  racerAnswerSummary,
  racerFaqPageSchema,
  racerFaqs,
  racerPersonSchema,
  racerSearchMetadata,
  trainAffiliationNote,
  trainGroupsForEvents,
} = load("src/lib/racer-page.ts");

const FIVE_K = [
  "/training-plans/5k",
  "/plans/couch-to-5k",
  "/plans/base-building-4-week",
  "/plans/higdon-5k-intermediate",
];
const TEN_K = [
  "/training-plans/10k",
  "/plans/bridge-to-10k",
  "/plans/higdon-10k-intermediate",
];

const EXPECTED_LINKS = {
  Marathon: [
    "/training-plans/marathon",
    "/plans/higdon-marathon-novice-1",
    "/plans/pfitzinger-18-55",
    "/plans/hansons-marathon-method",
  ],
  "Half Marathon": [
    "/training-plans/half-marathon",
    "/plans/higdon-half-novice-1",
    "/plans/higdon-half-intermediate-1",
  ],
  "10,000m": TEN_K,
  "10K road": TEN_K,
  "10K": TEN_K,
  "Cross country": TEN_K,
  "5000m": FIVE_K,
  "1500m": FIVE_K,
  Mile: FIVE_K,
  "3000m": FIVE_K,
  "3000m Steeplechase": FIVE_K,
  "800m": FIVE_K,
  "1000m": FIVE_K,
  Track: FIVE_K,
};

const planHrefs = new Set(getAllPlans().map((plan) => `/plans/${plan.slug}`));
const distanceHrefs = new Set(getAllPlans().map((plan) => `/training-plans/${plan.distance}`));

function racer(slug) {
  const found = getAllRacers().find((item) => item.slug === slug);
  assert.ok(found, slug);
  return found;
}

test("birth year is read only from a real born field", () => {
  assert.equal(birthYearFromBorn(undefined), undefined);
  assert.equal(birthYearFromBorn(""), undefined);
  assert.equal(birthYearFromBorn("nope"), undefined);
  assert.equal(birthYearFromBorn("1996"), "1996");
  assert.equal(birthYearFromBorn("1996-12-03"), "1996");
  assert.equal(bornQuickFact(undefined, undefined), undefined);
  const fact = bornQuickFact("1993-01-11", 33);
  assert.equal(fact.label, "Age");
  assert.equal(fact.value, "33 (born 1993)");
  assert.equal(bornHeaderSuffix("1993-01-11", 33), " · Age 33 (born 1993)");
  assert.equal(bornHeaderSuffix(undefined, undefined), "");
});

test("racer snippets answer with on-page facts and stay within snippet limits", () => {
  for (const athlete of getAllRacers()) {
    const meta = racerSearchMetadata(athlete);
    const year = birthYearFromBorn(athlete.born);
    const summary = racerAnswerSummary(athlete);
    const blob = `${meta.title} ${meta.description}`;
    assert.ok(
      meta.title.length <= RACER_TITLE_LIMIT,
      `${athlete.slug} title ${meta.title.length}: ${meta.title}`,
    );
    assert.ok(
      meta.description.length <= RACER_DESCRIPTION_LIMIT,
      `${athlete.slug} description ${meta.description.length}: ${meta.description}`,
    );
    assert.equal(meta.title.includes(athlete.name), true);
    assert.doesNotMatch(meta.title, /anystride|·/);
    assert.doesNotMatch(blob, /train like|endorsed by/i);
    assert.match(meta.description, /from /);
    assert.match(summary, new RegExp(`^${athlete.name} is an? .+ from ${athlete.country}`));

    const pr = athlete.prs[0];
    if (pr) {
      assert.equal(
        blob.includes(pr.time) || summary.includes(pr.time),
        true,
        athlete.slug,
      );
    } else {
      assert.doesNotMatch(meta.description, /\bPB\b/);
      assert.doesNotMatch(meta.description, /personal bests/i);
    }

    const result = latestVerifiedResult(athlete.slug);
    if (result) {
      assert.match(blob, /Won |1st |2nd |3rd |\d+th /);
    }

    if (year) {
      assert.match(summary, new RegExp(`\\b${year}\\b`));
      const fact = bornQuickFact(athlete.born, ageFromBorn(athlete.born));
      assert.equal(fact?.value.includes(year), true);
    } else {
      assert.doesNotMatch(summary, /\b(born|age)\b/i);
      assert.equal(bornQuickFact(athlete.born, ageFromBorn(athlete.born)), undefined);
    }

    const faqs = racerFaqs(athlete);
    assert.ok(faqs.length >= 1, athlete.slug);
    for (const faq of faqs) {
      assert.equal(faq.question.includes(athlete.name), true);
      assert.ok(faq.answer.length > 0);
    }
    assert.ok(racerFaqPageSchema(faqs));

    const person = racerPersonSchema(athlete, `https://anystride.com/racers/${athlete.slug}`);
    assert.equal(person["@type"], "Person");
    assert.equal(person.name, athlete.name);
    assert.equal(person["@id"], `https://anystride.com/racers/${athlete.slug}#person`);
    assert.equal(person.description, summary);

    if (racesForRacer(athlete.slug).length === 0) {
      assert.doesNotMatch(meta.description, /Races on anystride/);
    }

    for (const link of planLinksForEvents(athlete.events)) {
      assert.match(link.href, /^\/plans\//);
      assert.equal(planHrefs.has(link.href), true, link.href);
    }
  }
});

test("example racers lead with recent results when race data exists", () => {
  const tebello = racerSearchMetadata(racer("tebello-ramakongoana"));
  assert.equal(tebello.title, "Tebello Ramakongoana: 3rd at Sydney Marathon 2026");
  assert.match(tebello.description, /3rd at Sydney Marathon 2026 in 2:04:57/);
  assert.match(tebello.description, /Marathon PB 2:04:57/);
  assert.equal(racer("tebello-ramakongoana").born, "1996-10-13");

  const korir = racerSearchMetadata(racer("john-korir"));
  assert.equal(korir.title, "John Korir: Won Boston Marathon 2026");
  assert.match(korir.description, /Won Boston Marathon 2026 in 2:01:52/);
  assert.match(korir.description, /Marathon PB 2:02:24/);
});

test("Mutiso and Lemma pages use the corrected personal best, birth date, and highlights", () => {
  const mutiso = racer("alexander-mutiso");
  assert.equal(mutiso.born, "1996-09-10");
  assert.equal(mutiso.prs[0].event, "Marathon");
  assert.equal(mutiso.prs[0].time, "2:03:11");
  assert.deepEqual([...mutiso.honors], ["Tokyo Marathon 3rd place (2026)"]);
  assert.equal(
    mutiso.links?.worldAthletics,
    "https://worldathletics.org/athletes/kenya/alexander-mutiso-munyao-14590685",
  );
  const mutisoMeta = racerSearchMetadata(mutiso);
  assert.equal(mutisoMeta.title, "Alexander Mutiso: 3rd at Tokyo Marathon 2026");
  assert.match(mutisoMeta.description, /is an? .+ from /);
  assert.match(mutisoMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(mutiso.prs.map((pr) => pr.time).join(" "), /2:03:38/);
  assert.match(mutisoMeta.description, /Marathon PB 2:03:11/);

  const lemma = racer("sisay-lemma");
  assert.equal(lemma.born, "1990-12-12");
  assert.equal(lemma.prs[0].event, "Marathon");
  assert.equal(lemma.prs[0].time, "2:01:48");
  assert.deepEqual([...lemma.honors], [
    "London Marathon champion (2021)",
    "Boston Marathon champion (2024, 2:06:17)",
  ]);
  assert.equal(
    lemma.links?.worldAthletics,
    "https://worldathletics.org/athletes/ethiopia/sisay-lemma-14547527",
  );
  const lemmaMeta = racerSearchMetadata(lemma);
  assert.equal(lemmaMeta.title, "Sisay Lemma: London Marathon champion 2021");
  assert.match(lemmaMeta.description, /is an? .+ from /);
  assert.match(lemmaMeta.description, /Results, PBs, and race history\./);
});

test("Josh Kerr page answers bio queries and uses the World Athletics 1500m best", () => {
  const kerr = racer("josh-kerr");
  assert.equal(kerr.born, "1997-10-08");
  assert.equal(kerr.hometown, "Edinburgh, Scotland");
  assert.equal(kerr.trainingBase, "Seattle, Washington (Brooks Beasts)");
  assert.equal(kerr.height, "6 ft 2 in (187 cm)");
  assert.equal(kerr.weight, undefined);
  assert.deepEqual(
    Array.from(kerr.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Mile 3:42.66",
      "1500m 3:27.62",
      "5000m 13:23.78",
      "2 Miles (short track) 8:00.67",
    ],
  );
  assert.deepEqual([...kerr.honors], [
    "Mile world record — 3:42.66 (London 2026), first man under 3:43",
    "World Ultimate Championship 1500m gold (Budapest 2026, 3:29.35)",
    "Olympic 1500m silver medalist (Paris 2024, 3:27.79)",
    "Olympic 1500m bronze medalist (Tokyo 2020)",
    "World 1500m champion (Budapest 2023)",
    "Two-time World Indoor 3000m champion (Glasgow 2024, Toruń 2026)",
    "World indoor 2-mile best holder (8:00.67, 2024)",
  ]);
  assert.equal(
    kerr.links?.worldAthletics,
    "https://worldathletics.org/athletes/great-britain-ni/josh-kerr-14533464",
  );

  const fact = bornQuickFact(kerr.born, ageFromBorn(kerr.born));
  assert.equal(fact?.label, "Age");
  assert.match(fact?.value ?? "", /^\d+ \(born 1997\)$/);

  const meta = racerSearchMetadata(kerr);
  assert.equal(meta.title, "Josh Kerr: Won Ultimate Championship 2026");
  assert.match(meta.description, /is an? .+ from /);
  assert.match(meta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(kerr.prs.map((pr) => pr.time).join(" "), /3:29\.35/);
  assert.match(`${meta.title} ${meta.description}`, /Ultimate Championship/);

  for (const athlete of getAllRacers()) {
    if (athlete.slug === "josh-kerr") continue;
    assert.equal(athlete.height, undefined, athlete.slug);
    assert.equal(athlete.trainingBase, undefined, athlete.slug);
  }
});

test("Tebello Ramakongoana and Addisu Gobena pages use the verified bio facts, personal bests, and honors", () => {
  const tebello = racer("tebello-ramakongoana");
  assert.equal(tebello.born, "1996-10-13");
  assert.equal(tebello.hometown, "Mohlapiso, Qacha's Nek, Lesotho");
  assert.deepEqual([...tebello.events], ["Marathon", "Half Marathon"]);
  assert.deepEqual(
    Array.from(tebello.prs, (pr) => `${pr.event} ${pr.time}`),
    ["Marathon 2:04:57", "Half Marathon 1:00:17"],
  );
  assert.deepEqual([...tebello.honors], [
    "Sydney Marathon 3rd place (2025, 2:06:47; 2026, 2:04:57 NR)",
    "Olympic marathon 7th place (Paris 2024, 2:07:58)",
    "World Championships marathon 4th place (Budapest 2023, 2:09:57)",
    "Boston Marathon 6th place (2026, 2:04:18)",
    "Lesotho national record holder in the marathon (2:04:57) and half marathon (1:00:17)",
  ]);

  const tebelloFact = bornQuickFact(tebello.born, ageFromBorn(tebello.born));
  assert.equal(tebelloFact?.label, "Age");
  assert.match(tebelloFact?.value ?? "", /^\d+ \(born 1996\)$/);

  const tebelloMeta = racerSearchMetadata(tebello);
  assert.equal(tebelloMeta.title, "Tebello Ramakongoana: 3rd at Sydney Marathon 2026");
  assert.match(tebelloMeta.description, /is an? .+ from /);
  assert.match(tebelloMeta.description, /Results, PBs, and race history\./);

  const addisu = racer("addisu-gobena");
  assert.equal(addisu.born, "2004-10-20");
  assert.equal(addisu.hometown, undefined);
  assert.deepEqual([...addisu.events], ["Marathon", "Half Marathon"]);
  assert.deepEqual(
    Array.from(addisu.prs, (pr) => `${pr.event} ${pr.time}`),
    ["Marathon 2:04:42", "Half Marathon 59:17"],
  );
  assert.deepEqual([...addisu.honors], [
    "Sydney Marathon champion (2026, course record 2:04:42) and runner-up (2025, 2:06:16)",
    "Dubai Marathon champion on marathon debut (2024, 2:05:01)",
    "Aramco Houston Half Marathon champion (2025, 59:17)",
  ]);

  const addisuFact = bornQuickFact(addisu.born, ageFromBorn(addisu.born));
  assert.equal(addisuFact?.label, "Age");
  assert.match(addisuFact?.value ?? "", /^\d+ \(born 2004\)$/);

  const addisuMeta = racerSearchMetadata(addisu);
  assert.equal(addisuMeta.title, "Addisu Gobena: Won Sydney Marathon 2026");
  assert.match(addisuMeta.description, /is an? .+ from /);
  assert.match(addisuMeta.description, /Results, PBs, and race history\./);
});

test("Timothy Cheruiyot and Yomif Kejelcha pages use the verified bio facts, personal bests, and honors", () => {
  const cheruiyot = racer("timothy-cheruiyot");
  assert.equal(cheruiyot.born, "1995-11-20");
  assert.equal(cheruiyot.hometown, "Singorwet, Bomet County, Kenya");
  assert.deepEqual([...cheruiyot.events], ["1500m", "Mile"]);
  assert.deepEqual(
    Array.from(cheruiyot.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "1500m 3:28.28",
      "Mile 3:47.39",
      "800m 1:43.11",
      "3000m 7:27.24",
      "5000m 13:16.41",
    ],
  );
  assert.deepEqual([...cheruiyot.honors], [
    "Olympic 1500m silver medalist (Tokyo 2020)",
    "World 1500m champion (Doha 2019) and silver medalist (London 2017)",
    "4x Diamond League 1500m champion (2017, 2018, 2019, 2021)",
    "Commonwealth Games 1500m silver medalist (2018, 2022) and mile bronze medalist (2026)",
  ]);
  assert.doesNotMatch(cheruiyot.prs.map((pr) => pr.time).join(" "), /3:28\.77/);

  const cheruiyotFact = bornQuickFact(cheruiyot.born, ageFromBorn(cheruiyot.born));
  assert.equal(cheruiyotFact?.label, "Age");
  assert.match(cheruiyotFact?.value ?? "", /^\d+ \(born 1995\)$/);

  const cheruiyotMeta = racerSearchMetadata(cheruiyot);
  assert.equal(cheruiyotMeta.title, "Timothy Cheruiyot: 3rd at Commonwealth Games 2026");
  assert.match(cheruiyotMeta.description, /is an? .+ from /);
  assert.match(cheruiyotMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(`${cheruiyotMeta.title} ${cheruiyotMeta.description}`, /3:28\.77/);

  const kejelcha = racer("yomif-kejelcha");
  assert.equal(kejelcha.born, "1997-08-01");
  assert.equal(kejelcha.hometown, "Showa, Oromia, Ethiopia");
  assert.deepEqual([...kejelcha.events], ["Marathon", "Half Marathon", "Track"]);
  assert.deepEqual(
    Array.from(kejelcha.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Marathon 1:59:41",
      "Half Marathon 56:51",
      "10K 26:31",
      "10,000m 26:31.01",
      "5000m 12:38.95",
      "3000m 7:23.64",
      "Mile (indoor) 3:47.01",
    ],
  );
  assert.deepEqual([...kejelcha.honors], [
    "London Marathon runner-up on debut — 1:59:41 Ethiopian record (2026)",
    "Half marathon world record holder (56:51, Buenos Aires 2026) and 10 km road world record holder (26:31, Castellón 2025)",
    "World Championships 10,000m silver medalist (Doha 2019, Tokyo 2025)",
    "2x World Indoor 3000m champion (Portland 2016, Birmingham 2018)",
    "Former indoor one-mile world record holder (3:47.01, Boston 2019)",
  ]);
  assert.doesNotMatch(kejelcha.prs.map((pr) => pr.time).join(" "), /57:30/);

  const kejelchaFact = bornQuickFact(kejelcha.born, ageFromBorn(kejelcha.born));
  assert.equal(kejelchaFact?.label, "Age");
  assert.match(kejelchaFact?.value ?? "", /^\d+ \(born 1997\)$/);

  const kejelchaMeta = racerSearchMetadata(kejelcha);
  assert.equal(kejelchaMeta.title, "Yomif Kejelcha: 2nd at London Marathon 2026");
  assert.match(kejelchaMeta.description, /is an? .+ from /);
  assert.match(kejelchaMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(`${kejelchaMeta.title} ${kejelchaMeta.description}`, /57:30/);
});

test("Hellen Obiri and Geoffrey Toroitich pages use the verified bio facts, personal bests, and honors", () => {
  const obiri = racer("hellen-obiri");
  assert.equal(obiri.country, "Kenya");
  assert.equal(obiri.born, "1989-12-13");
  assert.equal(obiri.hometown, "Kisii, Kenya");
  assert.deepEqual([...obiri.events], ["Marathon", "5000m", "Cross country"]);
  assert.deepEqual(
    Array.from(obiri.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Marathon 2:15:53",
      "Half Marathon 1:04:22",
      "10,000m 30:10.02",
      "5000m 14:18.37",
      "3000m 8:20.68",
      "1500m 3:57.05",
    ],
  );
  assert.deepEqual([...obiri.honors], [
    "Olympic marathon bronze medalist (Paris 2024)",
    "Two-time Olympic 5000m silver medalist (Rio 2016, Tokyo 2020)",
    "Two-time World 5000m champion (London 2017, Doha 2019)",
    "World Cross Country champion (Aarhus 2019) and World Indoor 3000m champion (Istanbul 2012)",
    "Two-time Boston Marathon champion (2023, 2024) and two-time New York City Marathon champion (2023, 2025)",
  ]);
  assert.equal(
    obiri.links?.worldAthletics,
    "https://worldathletics.org/athletes/kenya/hellen-obiri-14424921",
  );

  const obiriFact = bornQuickFact(obiri.born, ageFromBorn(obiri.born));
  assert.equal(obiriFact?.label, "Age");
  assert.match(obiriFact?.value ?? "", /^\d+ \(born 1989\)$/);

  const obiriMeta = racerSearchMetadata(obiri);
  assert.equal(obiriMeta.title, "Hellen Obiri: 2nd at London Marathon 2026");
  assert.match(obiriMeta.description, /is an? .+ from /);
  assert.match(obiriMeta.description, /Results, PBs, and race history\./);

  const toroitich = racer("geoffrey-toroitich");
  assert.equal(toroitich.country, "Kenya");
  assert.equal(toroitich.born, "2000-02-01");
  assert.equal(toroitich.hometown, undefined);
  assert.deepEqual([...toroitich.events], ["Marathon", "Half Marathon"]);
  assert.deepEqual(
    Array.from(toroitich.prs, (pr) => `${pr.event} ${pr.time}`),
    ["Marathon 2:03:30", "Half Marathon 59:13", "10 Miles 45:17"],
  );
  assert.deepEqual([...toroitich.honors], [
    "Amsterdam Marathon champion and course record holder (2025, 2:03:30)",
    "Tokyo Marathon runner-up (2026, 2:03:37)",
    "Two-time Malaga Half Marathon champion (2023, 2024)",
  ]);
  assert.equal(
    toroitich.links?.worldAthletics,
    "https://worldathletics.org/athletes/-/14855730",
  );
  assert.doesNotMatch(toroitich.prs.map((pr) => pr.time).join(" "), /2:03:37/);
  assert.doesNotMatch(toroitich.country, /Uganda/);

  const toroitichFact = bornQuickFact(toroitich.born, ageFromBorn(toroitich.born));
  assert.equal(toroitichFact?.label, "Age");
  assert.match(toroitichFact?.value ?? "", /^\d+ \(born 2000\)$/);

  const toroitichMeta = racerSearchMetadata(toroitich);
  assert.equal(toroitichMeta.title, "Geoffrey Toroitich: 2nd at Tokyo Marathon 2026");
  assert.match(toroitichMeta.description, /is an? .+ from /);
  assert.match(toroitichMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(toroitich.country, /Uganda/);
  assert.match(toroitichMeta.description, /Marathon PB 2:03:30/);
});

test("Jake Heyward and Bertukan Welde pages use the verified bio facts, personal bests, and honors", () => {
  const heyward = racer("jake-hayward");
  assert.equal(heyward.name, "Jake Heyward");
  assert.equal(heyward.slug, "jake-hayward");
  assert.equal(heyward.country, "Great Britain");
  assert.equal(heyward.born, "1999-04-26");
  assert.equal(heyward.hometown, "Cardiff, Wales");
  assert.deepEqual([...heyward.events], ["Mile", "1500m", "800m"]);
  assert.deepEqual(
    Array.from(heyward.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Mile 3:46.73",
      "1500m 3:31.08",
      "1000m 2:18.55",
      "800m 1:46.47",
      "3000m (indoor) 7:48.83",
    ],
  );
  assert.deepEqual([...heyward.honors], [
    "European Championships 1500m silver medalist (Munich 2022)",
    "Olympic Games 1500m finalist (Tokyo 2020, 9th)",
    "London Diamond League mile 3rd place (2026, 3:46.73)",
    "European U20 (2017) and U18 (2016) 1500m champion",
  ]);
  assert.equal(
    heyward.links?.worldAthletics,
    "https://worldathletics.org/athletes/-/14597392",
  );
  assert.doesNotMatch(heyward.prs.map((pr) => pr.time).join(" "), /8:00\.93/);

  const heywardFact = bornQuickFact(heyward.born, ageFromBorn(heyward.born));
  assert.equal(heywardFact?.label, "Age");
  assert.match(heywardFact?.value ?? "", /^\d+ \(born 1999\)$/);

  const heywardMeta = racerSearchMetadata(heyward);
  assert.equal(heywardMeta.title, "Jake Heyward: 3rd at London Diamond League 2026");
  assert.match(heywardMeta.description, /is an? .+ from /);
  assert.match(heywardMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(`${heywardMeta.title} ${heywardMeta.description}`, /8:00\.93/);

  const welde = racer("bertukan-welde");
  assert.equal(welde.name, "Bertukan Welde");
  assert.equal(welde.slug, "bertukan-welde");
  assert.equal(welde.country, "Ethiopia");
  assert.equal(welde.born, "2004-05-10");
  assert.equal(welde.hometown, undefined);
  assert.deepEqual([...welde.events], ["Marathon", "Half Marathon", "10,000m", "5000m"]);
  assert.deepEqual(
    Array.from(welde.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Marathon 2:16:36",
      "Half Marathon 1:07:15",
      "10K 30:53",
      "10,000m 31:24.38",
      "5000m 15:16.93",
      "3000m 8:59.10",
    ],
  );
  assert.deepEqual([...welde.honors], [
    "Tokyo Marathon runner-up (2026, 2:16:36)",
    "Prague Marathon champion (2025, 2:20:55)",
    "World Cross Country Championships senior women's team silver medalist (Belgrade 2024, 8th individual)",
    "Riyadh Half Marathon champion (2024, 1:10:24)",
  ]);
  assert.equal(
    welde.links?.worldAthletics,
    "https://worldathletics.org/athletes/ethiopia/bertukan-welde-14975265",
  );
  assert.doesNotMatch(welde.prs.map((pr) => pr.time).join(" "), /1:07:44|1:07\.44/);

  const weldeFact = bornQuickFact(welde.born, ageFromBorn(welde.born));
  assert.equal(weldeFact?.label, "Age");
  assert.match(weldeFact?.value ?? "", /^\d+ \(born 2004\)$/);

  const weldeMeta = racerSearchMetadata(welde);
  assert.equal(weldeMeta.title, "Bertukan Welde: 2nd at Tokyo Marathon 2026");
  assert.match(weldeMeta.description, /is an? .+ from /);
  assert.match(weldeMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(`${weldeMeta.title} ${weldeMeta.description}`, /1:07:44|1:07\.44/);
});

test("Tigst Assefa and Aynalem Desta pages use the verified bio facts, personal bests, and honors", () => {
  const assefa = racer("tigst-assefa");
  assert.equal(assefa.name, "Tigst Assefa");
  assert.equal(assefa.slug, "tigst-assefa");
  assert.equal(assefa.country, "Ethiopia");
  assert.equal(assefa.born, "1996-12-03");
  assert.equal(assefa.hometown, "Holeta, Oromia, Ethiopia");
  assert.deepEqual([...assefa.events], ["Marathon", "Half Marathon", "10K", "800m"]);
  assert.deepEqual(
    Array.from(assefa.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Marathon 2:11:04",
      "Half Marathon 1:07:28",
      "10K 30:52",
      "800m 1:59.24",
      "400m 54.05",
    ],
  );
  assert.deepEqual([...assefa.honors], [
    "Berlin Marathon champion (2022, 2023, 2026; course record 2:11:04 in 2026)",
    "London Marathon champion (2025, 2026; women-only world record 2:15:41 in 2026)",
    "Former outright marathon world record holder (2:11:53, Berlin 2023)",
    "Olympic marathon silver medalist (Paris 2024)",
    "World Championships marathon silver medalist (Tokyo 2025)",
  ]);
  assert.equal(
    assefa.links?.worldAthletics,
    "https://worldathletics.org/athletes/-/14388506",
  );
  assert.doesNotMatch(assefa.honors.join(" "), /—/);

  const assefaFact = bornQuickFact(assefa.born, ageFromBorn(assefa.born));
  assert.equal(assefaFact?.label, "Age");
  assert.match(assefaFact?.value ?? "", /^\d+ \(born 1996\)$/);

  const assefaMeta = racerSearchMetadata(assefa);
  assert.equal(assefaMeta.title, "Tigst Assefa: Won Berlin Marathon 2026");
  assert.match(assefaMeta.description, /is an? .+ from /);
  assert.match(assefaMeta.description, /Results, PBs, and race history\./);

  const desta = racer("aynalem-desta");
  assert.equal(desta.name, "Aynalem Desta");
  assert.equal(desta.slug, "aynalem-desta");
  assert.equal(desta.country, "Ethiopia");
  assert.equal(desta.born, "2004-01-21");
  assert.equal(desta.hometown, undefined);
  assert.deepEqual(
    [...desta.events],
    ["Marathon", "Half Marathon", "10K", "3000m Steeplechase", "5000m"],
  );
  assert.deepEqual(
    Array.from(desta.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Marathon 2:17:06",
      "Half Marathon 1:12:19",
      "10K 31:27",
      "3000m Steeplechase 9:48.79",
      "5000m 16:04.7h",
    ],
  );
  assert.deepEqual([...desta.honors], [
    "Amsterdam Marathon champion (2025, 2:17:37) and runner-up (2026, 2:17:06)",
    "Nagoya Women's Marathon 3rd place (2026)",
    "Bogota Half Marathon champion (2025, 1:12:19) and 3rd place (2026, 1:12:32)",
    "Malaga Marathon champion (2024, 2:25:10)",
  ]);
  assert.equal(
    desta.links?.worldAthletics,
    "https://worldathletics.org/athletes/ethiopia/aynalem-desta-15009589",
  );
  assert.doesNotMatch(desta.honors.join(" "), /—/);

  const destaFact = bornQuickFact(desta.born, ageFromBorn(desta.born));
  assert.equal(destaFact?.label, "Age");
  assert.match(destaFact?.value ?? "", /^\d+ \(born 2004\)$/);

  const destaMeta = racerSearchMetadata(desta);
  assert.equal(destaMeta.title, "Aynalem Desta: 2nd at Amsterdam Marathon 2026");
  assert.match(destaMeta.description, /is an? .+ from /);
  assert.match(destaMeta.description, /Results, PBs, and race history\./);
});

test("Amos Kipruto and Emmanuel Wanyonyi pages use the verified bio facts, personal bests, and honors", () => {
  const kipruto = racer("amos-kipruto");
  assert.equal(kipruto.name, "Amos Kipruto");
  assert.equal(kipruto.slug, "amos-kipruto");
  assert.equal(kipruto.country, "Kenya");
  assert.equal(kipruto.born, "1992-09-16");
  assert.equal(kipruto.hometown, undefined);
  assert.deepEqual([...kipruto.events], ["Marathon", "Half Marathon", "10K"]);
  assert.deepEqual(
    Array.from(kipruto.prs, (pr) => `${pr.event} ${pr.time}`),
    ["Marathon 2:01:09", "Half Marathon 1:00:24", "10K 28:37"],
  );
  assert.deepEqual([...kipruto.honors], [
    "Chicago Marathon champion (2026, 2:01:09 PB)",
    "London Marathon champion (2022, 2:04:39)",
    "World Athletics Championships marathon bronze medalist (Doha 2019)",
    "World Marathon Majors runner-up: Berlin (2018), Tokyo (2022), Chicago (2025)",
    "World Marathon Majors third place: Tokyo (2018), Chicago (2024)",
  ]);
  assert.equal(
    kipruto.links?.worldAthletics,
    "https://worldathletics.org/athletes/kenya/amos-kipruto-14694013",
  );
  assert.doesNotMatch(kipruto.honors.join(" "), /—/);

  const kiprutoFact = bornQuickFact(kipruto.born, ageFromBorn(kipruto.born));
  assert.equal(kiprutoFact?.label, "Age");
  assert.match(kiprutoFact?.value ?? "", /^\d+ \(born 1992\)$/);

  const kiprutoMeta = racerSearchMetadata(kipruto);
  assert.equal(kiprutoMeta.title, "Amos Kipruto: Won Chicago Marathon 2026");
  assert.match(kiprutoMeta.description, /is an? .+ from /);
  assert.match(kiprutoMeta.description, /Results, PBs, and race history\./);

  const wanyonyi = racer("emmanuel-wanyonyi");
  assert.equal(wanyonyi.name, "Emmanuel Wanyonyi");
  assert.equal(wanyonyi.slug, "emmanuel-wanyonyi");
  assert.equal(wanyonyi.country, "Kenya");
  assert.equal(wanyonyi.born, "2004-08-01");
  assert.equal(wanyonyi.hometown, "Kapretwa, Trans-Nzoia County, Kenya");
  assert.deepEqual([...wanyonyi.events], ["800m", "1000m", "1500m", "Mile"]);
  assert.deepEqual(
    Array.from(wanyonyi.prs, (pr) => `${pr.event} ${pr.time}`),
    ["800m 1:41.11", "1000m 2:11.83", "1500m 3:34.11", "Mile 3:52.45"],
  );
  assert.deepEqual([...wanyonyi.honors], [
    "Olympic 800m champion (Paris 2024)",
    "World Athletics Championships 800m champion (Tokyo 2025) and silver medalist (Budapest 2023)",
    "1000m world record: 2:11.83 (Monaco 2026)",
    "Four-time Diamond League 800m Final champion (2023, 2024, 2025, 2026)",
  ]);
  assert.equal(
    wanyonyi.links?.worldAthletics,
    "https://worldathletics.org/athletes/kenya/emmanuel-wanyonyi-14974928",
  );
  assert.doesNotMatch(wanyonyi.honors.join(" "), /—/);
  assert.equal(wanyonyi.prs[0].event, "800m");
  assert.equal(wanyonyi.prs[0].time, "1:41.11");

  const wanyonyiFact = bornQuickFact(wanyonyi.born, ageFromBorn(wanyonyi.born));
  assert.equal(wanyonyiFact?.label, "Age");
  assert.match(wanyonyiFact?.value ?? "", /^\d+ \(born 2004\)$/);

  const wanyonyiMeta = racerSearchMetadata(wanyonyi);
  assert.equal(wanyonyiMeta.title, "Emmanuel Wanyonyi: Won Monaco Diamond League 2026");
  assert.match(wanyonyiMeta.description, /is an? .+ from /);
  assert.match(wanyonyiMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(`${wanyonyiMeta.title} ${wanyonyiMeta.description}`, /1000m PB 2:11\.83/);
});

test("Gabriel Geay, Sabastian Sawe, and Jirata Dinki pages use the verified bio facts, personal bests, and honors", () => {
  const geay = racer("gabriel-geay");
  assert.equal(geay.born, "1996-09-10");
  assert.equal(geay.hometown, undefined);
  assert.deepEqual([...geay.events], ["Marathon", "Half Marathon", "10K", "5000m"]);
  assert.deepEqual(
    Array.from(geay.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Marathon 2:03:00",
      "Half Marathon 59:18",
      "10K 27:49",
      "10,000m 28:04.98",
      "5000m 13:20.35",
    ],
  );
  assert.deepEqual([...geay.honors], [
    "Valencia Marathon runner-up (2022, 2:03:00 NR)",
    "Boston Marathon runner-up (2023, 2:06:04)",
    "Berlin Marathon 3rd place (2026, 2:03:59)",
  ]);
  assert.equal(
    geay.links?.worldAthletics,
    "https://worldathletics.org/athletes/tanzania/gabriel-gerald-geay-14677692",
  );
  assert.doesNotMatch(geay.prs.map((pr) => pr.time).join(" "), /2:03:59|27:43/);
  assert.doesNotMatch(geay.honors.join(" "), /—|PB/);

  const geayFact = bornQuickFact(geay.born, ageFromBorn(geay.born));
  assert.equal(geayFact?.label, "Age");
  assert.match(geayFact?.value ?? "", /^\d+ \(born 1996\)$/);

  const geayMeta = racerSearchMetadata(geay);
  assert.equal(geayMeta.title, "Gabriel Geay: 3rd at Berlin Marathon 2026");
  assert.match(geayMeta.description, /is an? .+ from /);
  assert.match(geayMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(geay.prs.map((pr) => pr.time).join(" "), /2:03:59/);
  assert.match(geayMeta.description, /3rd at Berlin Marathon 2026 in 2:03:59/);

  const sawe = racer("sabastian-sawe");
  assert.equal(sawe.born, "1995-03-16");
  assert.equal(sawe.hometown, "Barsombe, Uasin Gishu County, Kenya");
  assert.deepEqual([...sawe.events], ["Marathon", "Half Marathon", "10K"]);
  assert.deepEqual(
    Array.from(sawe.prs, (pr) => `${pr.event} ${pr.time}`),
    [
      "Marathon 1:59:30",
      "Half Marathon 58:05",
      "10K 26:49",
      "10,000m 27:09.46",
      "5000m 13:42.28",
    ],
  );
  assert.deepEqual([...sawe.honors], [
    "Marathon world record: 1:59:30 (London 2026)",
    "First man to run a marathon under two hours in a record-eligible race",
    "London Marathon champion (2025, 2:02:27; 2026, 1:59:30)",
    "Berlin Marathon champion (2025, 2:02:16)",
    "Valencia Marathon champion on debut (2024, 2:02:05)",
    "World Athletics Road Running Championships half marathon champion (Riga 2023, 59:10)",
  ]);
  assert.equal(
    sawe.links?.worldAthletics,
    "https://worldathletics.org/athletes/kenya/sabastian-kimaru-sawe-14833335",
  );
  assert.doesNotMatch(sawe.prs.map((pr) => pr.time).join(" "), /58:02|58:24/);
  assert.doesNotMatch(sawe.honors.join(" "), /—/);

  const saweFact = bornQuickFact(sawe.born, ageFromBorn(sawe.born));
  assert.equal(saweFact?.label, "Age");
  assert.match(saweFact?.value ?? "", /^\d+ \(born 1995\)$/);

  const saweMeta = racerSearchMetadata(sawe);
  assert.equal(saweMeta.title, "Sabastian Sawe: Won London Marathon 2026");
  assert.match(saweMeta.description, /is an? .+ from /);
  assert.match(saweMeta.description, /Results, PBs, and race history\./);

  const dinki = racer("jirata-dinki");
  assert.equal(dinki.born, "2002");
  assert.equal(dinki.hometown, undefined);
  assert.deepEqual([...dinki.events], ["Marathon", "Half Marathon", "5000m"]);
  assert.deepEqual(
    Array.from(dinki.prs, (pr) => `${pr.event} ${pr.time}`),
    ["Marathon 2:05:26", "Half Marathon 59:57", "5000m 14:21.04"],
  );
  assert.deepEqual([...dinki.honors], [
    "Frankfurt Marathon champion (2026, 2:05:26)",
  ]);
  assert.equal(
    dinki.links?.worldAthletics,
    "https://worldathletics.org/athletes/ethiopia/jirata-dinki-14843618",
  );
  assert.doesNotMatch(dinki.honors.join(" "), /—/);

  const dinkiFact = bornQuickFact(dinki.born, ageFromBorn(dinki.born));
  assert.equal(dinkiFact?.label, "Age");
  assert.match(dinkiFact?.value ?? "", /^\d+ \(born 2002\)$/);

  const dinkiMeta = racerSearchMetadata(dinki);
  assert.equal(dinkiMeta.title, "Jirata Dinki: Won Mainova Frankfurt Marathon 2026");
  assert.match(dinkiMeta.description, /is an? .+ from /);
  assert.match(dinkiMeta.description, /Results, PBs, and race history\./);
});

test("Abbie Donnelly and Nadia Battocletti pages use the verified bio facts, personal bests, and honors", () => {
  const donnelly = racer("abbie-donnelly");
  assert.equal(donnelly.name, "Abbie Donnelly");
  assert.equal(donnelly.country, "Great Britain");
  assert.equal(donnelly.born, "1996-09-02");
  assert.equal(donnelly.hometown, "Lincolnshire");
  assert.deepEqual([...donnelly.events], ["Marathon", "Half Marathon", "10,000m", "5000m"]);
  assert.deepEqual(
    Array.from(donnelly.prs, (pr) => `${pr.event} ${pr.time}`),
    ["Marathon 2:24:11", "Half Marathon 1:09:10", "10,000m 31:45.37", "5000m 15:31.02"],
  );
  assert.deepEqual([...donnelly.honors], [
    "European Athletics Championships marathon bronze medalist (Birmingham 2026, 2:27:33)",
    "First British woman to win an individual European Championship marathon medal (Birmingham 2026)",
    "European Athletics Championships marathon team gold (Birmingham 2026)",
    "European Cross Country Championships individual bronze medalist (Brussels 2023)",
    "European Athletics Championships half marathon team gold (Rome 2024)",
  ]);
  assert.equal(
    donnelly.links?.worldAthletics,
    "https://worldathletics.org/athletes/great-britain-ni/abbie-donnelly-14473973",
  );
  assert.doesNotMatch(donnelly.prs.map((pr) => pr.time).join(" "), /15:42\.65/);
  assert.doesNotMatch(donnelly.honors.join(" "), /—/);

  const donnellyFact = bornQuickFact(donnelly.born, ageFromBorn(donnelly.born));
  assert.equal(donnellyFact?.label, "Age");
  assert.match(donnellyFact?.value ?? "", /^\d+ \(born 1996\)$/);

  const donnellyMeta = racerSearchMetadata(donnelly);
  assert.equal(donnellyMeta.title, "Abbie Donnelly: Marathon 2:24:11, half 1:09:10");
  assert.match(donnellyMeta.description, /is an? .+ from /);
  assert.match(donnellyMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(`${donnellyMeta.title} ${donnellyMeta.description}`, /15:42\.65/);

  const battocletti = racer("nadia-battocletti");
  assert.equal(battocletti.name, "Nadia Battocletti");
  assert.equal(battocletti.country, "Italy");
  assert.equal(battocletti.born, "2000-04-12");
  assert.equal(battocletti.hometown, "Cles, Trentino, Italy");
  assert.deepEqual(
    [...battocletti.events],
    ["5000m", "10,000m", "1500m", "10K road", "Cross country"],
  );
  assert.deepEqual(
    Array.from(battocletti.prs, (pr) => `${pr.event} ${pr.time}`),
    ["5000m 14:23.15", "10,000m 30:38.23", "1500m 3:57.54", "10K road 30:08"],
  );
  assert.deepEqual([...battocletti.honors], [
    "Olympic 10,000m silver medalist (Paris 2024)",
    "World Championships 10,000m silver medalist and 5000m bronze medalist (Tokyo 2025)",
    "World Indoor 3000m champion (Toruń 2026)",
    "European Athletics Championships 5000m and 10,000m champion (Rome 2024, Birmingham 2026)",
    "European Cross Country Championships senior champion (Antalya 2024, Lagoa 2025, Belgrade 2026)",
  ]);
  assert.equal(
    battocletti.links?.worldAthletics,
    "https://worldathletics.org/athletes/italy/nadia-battocletti-14700830",
  );
  assert.doesNotMatch(battocletti.prs.map((pr) => pr.time).join(" "), /30:38\.25/);
  assert.doesNotMatch(battocletti.honors.join(" "), /—/);
  assert.equal(battocletti.prs[0].event, "5000m");
  assert.equal(battocletti.prs[0].time, "14:23.15");

  const battoclettiFact = bornQuickFact(battocletti.born, ageFromBorn(battocletti.born));
  assert.equal(battoclettiFact?.label, "Age");
  assert.match(battoclettiFact?.value ?? "", /^\d+ \(born 2000\)$/);

  const battoclettiMeta = racerSearchMetadata(battocletti);
  assert.equal(battoclettiMeta.title, "Nadia Battocletti: 5000m 14:23.15, 10,000m 30:38.23");
  assert.match(battoclettiMeta.description, /is an? .+ from /);
  assert.match(battoclettiMeta.description, /Results, PBs, and race history\./);
  assert.doesNotMatch(`${battoclettiMeta.title} ${battoclettiMeta.description}`, /30:38\.25/);
});

test("each racer event maps to existing plan routes only", () => {
  const seen = new Set(getAllRacers().flatMap((athlete) => athlete.events));
  assert.deepEqual([...seen].filter((event) => !(event in EXPECTED_LINKS)), []);

  for (const [event, hrefs] of Object.entries(EXPECTED_LINKS)) {
    const groups = trainGroupsForEvents([event]);
    assert.equal(groups.length, 1, event);
    assert.deepEqual(
      [...groups[0].links.map((link) => link.href)],
      hrefs,
      event,
    );
    for (const link of groups[0].links) {
      assert.equal(
        planHrefs.has(link.href) || distanceHrefs.has(link.href),
        true,
        link.href,
      );
    }
    const copy = `${groups[0].heading} ${groups[0].body}`;
    assert.doesNotMatch(copy, /train like|endorsed by|affiliated with/i);
  }

  const track = trainGroupsForEvents(["1500m", "Mile"]);
  assert.equal(track.length, 1);
  assert.equal(track[0].heading, "1500m and mile");
  assert.match(track[0].body, /no 1500m or mile plan/);
  assert.doesNotMatch(track[0].body, /same distance/);

  const cross = trainGroupsForEvents(["Cross country"]);
  assert.match(cross[0].body, /no cross country plan/);
  assert.doesNotMatch(cross[0].body, /same distance/);

  const five = trainGroupsForEvents(["5000m"]);
  assert.match(five[0].body, /your own 5K/);
  assert.match(five[0].body, /same distance/);

  const marathon = trainGroupsForEvents(["Marathon"]);
  assert.equal(marathon[0].heading, "marathon");
  assert.match(marathon[0].body, /Training for your own marathon\? Free plans for every level\./);

  const mixed = trainGroupsForEvents(["Marathon", "5000m", "Cross country"]);
  assert.deepEqual(
    [...mixed.map((group) => group.id)],
    ["marathon", "5k", "10k"],
  );

  assert.equal(trainGroupsForEvents(["Pole vault"]).length, 0);
  assert.equal(PLAN_FINDER_HREF, "/#plan-finder");
  assert.equal(COACH_DIRECTORY_HREF, "/coaches");

  const note = trainAffiliationNote("Tebello Ramakongoana");
  assert.match(note, /your own training/);
  assert.match(note, /not affiliated with Tebello Ramakongoana/);
  assert.match(note, /does not mean its author endorses/);
  assert.doesNotMatch(note, /train like/i);
});
