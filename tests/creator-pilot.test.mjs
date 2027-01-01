import test from "node:test";
import assert from "node:assert/strict";
import { creatorReport, emptyCreatorPilot, isDay, parseCreatorPilot } from "../src/lib/creator-pilot.ts";

const offers = ["coach-one", "coach-two", "coach-three"].map((slug, i) => ({
  slug, service: "eeeeeeee-aaaa-4bbb-8ccc-00000000000" + i, title: "Pilot package",
  amount: 1000, currency: "usd", name: "Example coach " + i,
}));
function filled() {
  const p = emptyCreatorPilot();
  p.start = "2027-01-01";
  p.creators.forEach(c => { c.invited = "2027-01-01"; });
  offers.forEach(({ slug, service }, i) => Object.assign(p.creators[i], {
    slug, service, consent: true, verified: true, launched: "2027-01-03",
    promoted: "2027-01-04", checked: "2027-02-07", orders: 10, buyers: 10,
    activated: 7, minutes: Array(10).fill(5).join(", "),
  }));
  return p;
}
const report = p => creatorReport(p, offers, "2027-02-08");

test("the empty cohort has no synthetic pilot activity", () => {
  const r = report(emptyCreatorPilot());
  assert.equal(r.invited, 0);
  assert.equal(r.selling, 0);
  assert.equal(r.decision, "Collecting");
  assert.equal(r.activated, null);
  assert.equal(r.median, null);
});

test("promotion uses one real storefront and no private invitation or buyer data", () => {
  const p = filled();
  const c = p.creators[0];
  c.checked = "";
  const current = () => creatorReport(p, offers, "2027-01-05").rows[0].link;
  const url = new URL(current());
  assert.equal(url.origin, "https://anystride.com");
  assert.equal(url.pathname, "/coaching/with/coach-one");
  assert.deepEqual([...url.searchParams.keys()], ["utm_source", "utm_medium", "utm_campaign"]);
  assert.equal(url.searchParams.get("utm_campaign"), "founding_creator_pilot");
  assert.equal(creatorReport(p, [], "2027-01-05").rows[0].link, null);
  assert.equal(report(p).rows[0].link, null);
  c.verified = false;
  assert.equal(current(), null);
  c.verified = true;
  c.slug = "../hidden";
  assert.equal(current(), null);
});

test("all 30 UTC days must pass, with a final post-window reconciliation", () => {
  const p = filled();
  p.creators.slice(0, 3).forEach(c => { c.checked = "2027-01-30"; });
  assert.equal(creatorReport(p, offers, "2027-01-30").decision, "Collecting");
  assert.equal(creatorReport(p, offers, "2027-01-31").unknown, 3);
  p.creators.slice(0, 3).forEach(c => { c.checked = "2027-01-31"; });
  const r = creatorReport(p, offers, "2027-01-31");
  assert.equal(r.decision, "Repeat");
  assert.equal(r.stretch, false);
  assert.equal(r.activated, null);
  assert.equal(r.invited, 10);
  assert.equal(r.launched, 3);
  assert.equal(r.selling, 3);
  assert.equal(r.orders, 30);
  assert.equal(r.median, 5);
});

test("time to launch uses valid invitation and launch dates only", () => {
  const p = filled();
  assert.equal(report(p).rows[0].daysToLaunch, 2);
  p.creators[0].invited = p.creators[0].launched;
  assert.equal(report(p).rows[0].daysToLaunch, 0);
  p.creators[0].consent = false;
  assert.equal(report(p).rows[0].daysToLaunch, null);
  assert.equal(report(p).rows[9].daysToLaunch, null);
});

test("seller earnings and voluntary promotion count independently", () => {
  const p = filled();
  p.creators[0].promoted = "";
  assert.equal(report(p).selling, 3);
  assert.equal(report(p).promoted, 2);
  assert.equal(report(p).decision, "Revise");
  p.creators[0].checked = "";
  assert.equal(report(p).selling, 2);
  assert.equal(report(p).unknown, 1);
  assert.equal(report(p).decision, "Collecting");
});

test("duplicate sellers, unavailable offers and missing authorization cannot create a win", () => {
  const p = filled();
  p.creators[1].slug = p.creators[0].slug;
  assert.equal(report(p).decision, "Review");
  assert.equal(report(p).selling, 1);
  const restored = parseCreatorPilot(filled());
  assert.equal(creatorReport(restored, [], "2027-02-08").decision, "Review");
  restored.creators[1].consent = false;
  assert.equal(report(restored).selling, 2);
  restored.creators[1].consent = true;
  restored.creators[1].issue = true;
  assert.equal(report(restored).decision, "Review");
  assert.equal(report(restored).stretch, false);
});

test("disallowed timing, future observations and incorrect order counts cannot pass", () => {
  for (const fields of [{ invited: "2027-01-31" }, { launched: "2026-12-31" },
    { promoted: "2027-01-02" }, { checked: "2027-03-31" }, { orders: -1 }, { activated: 11 }]) {
    const p = filled();
    Object.assign(p.creators[0], fields);
    assert.equal(report(p).decision, "Review");
  }
});

test("buyer activation has its own denominator and a seven-day follow-up window", () => {
  const p = filled();
  assert.equal(report(p).stretch, true);
  p.creators[0].buyers = 5;
  p.creators[0].activated = 4;
  assert.equal(report(p).buyers, 25);
  assert.equal(report(p).activated, 18);
  assert.equal(report(p).stretch, true);
  p.creators[0].activated = null;
  assert.equal(report(p).stretch, false);
  p.creators[1].minutes = "";
  assert.equal(report(p).median, null);
  assert.equal(report(p).decision, "Collecting");
});

test("one order per support sample and a strict ten-minute cap", () => {
  const p = filled();
  p.creators.slice(0, 3).forEach(c => { c.minutes = Array(10).fill(10).join(","); });
  assert.equal(report(p).decision, "Revise");
  p.creators[1].minutes = "xx";
  assert.equal(report(p).decision, "Review");
  assert.throws(() => parseCreatorPilot(p));
});

test("allowlisted round-trip strips extras, rejects invalid numbers, dates and paths", () => {
  const p = filled();
  p.creators[0].email = "private@example.test";
  assert.deepEqual(parseCreatorPilot(JSON.parse(JSON.stringify(p))), filled());
  for (const fields of [{ slug: "../bad" }, { service: "invalid" }, { buyers: -1 },
    { activated: 11 }, { orders: 1.5 }, { minutes: "1, -8" }, { invited: "2027-02-30" }]) {
    const other = filled();
    Object.assign(other.creators[0], fields);
    assert.throws(() => parseCreatorPilot(other));
  }
  assert.equal(isDay("2027-02-30"), false);
  assert.equal(isDay("2028-02-29"), true);
});
