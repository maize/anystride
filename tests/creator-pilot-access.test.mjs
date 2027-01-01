import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { load } from "./support/load-module.mjs";

const path = "src/app/account/(workspace)/review/creator-pilot/page.tsx";

function fixture({ flag, env = "production", admin = true, mode = "live", db } = {}) {
  const calls = [];
  const page = load(path, {
    "server-only": {},
    "next/navigation": { notFound() { throw Error("404"); } },
    "next/link": { default: "a" },
    "@/lib/account-data": { accountActor: async () => {
      calls.push("account");
      if (admin === null) throw Error("sign-in");
      return { admin };
    } },
    "@/components/AccountUI": { AccountHeading: "h1" },
    "@/components/CreatorPilot": { CreatorPilot: "pilot" },
    "@/lib/storefront-payments": { storefrontPaymentMode: () => mode },
    "@/lib/marketplace-store": { marketplaceTransaction: async callback => {
      calls.push("read");
      if (!db) throw Error("offline");
      return callback(db);
    } },
  }, { process: { env: { VERCEL_ENV: env, ANYSTRIDE_CREATOR_PILOT: flag } } });
  return { calls, render: page.default, metadata: page.metadata };
}

function pilot(element) {
  if (!element || typeof element !== "object") return;
  if (element.type === "pilot") return element.props;
  for (const child of [element.props?.children].flat()) {
    const found = pilot(child);
    if (found) return found;
  }
}

test("admin pilot gates storefront reads by feature flag, sign-in and role", async () => {
  for (const options of [{ flag: "0" }, { flag: "" }, { flag: "true" }, { env: "preview" },
    { env: "development" }, { env: "" }, { admin: false }, { admin: null }, { flag: "1", admin: false }]) {
    const f = fixture(options);
    assert.equal(f.metadata?.title, undefined, "keep the parent account title on denied requests");
    await assert.rejects(f.render(), options.admin === null ? /sign-in/ : /404/);
    assert.ok(!f.calls.includes("read"));
  }
});

test("the creator workspace defaults on only in production and honors explicit settings", async () => {
  for (const options of [{}, { flag: "1" }, { env: "preview", flag: "1" }]) {
    const f = fixture({ ...options, mode: "off" });
    assert.equal(pilot(await f.render()).offers.length, 0);
    assert.deepEqual(f.calls, ["account"]);
  }
});

test("no live offers are exposed in test mode, when payments are off, or after read failure", async () => {
  for (const mode of ["test", "off", "live"]) {
    const f = fixture({ mode });
    const screen = await f.render();
    assert.equal(pilot(screen)?.offers?.length ?? 0, 0);
    assert.equal(f.calls.includes("read"), mode === "live");
  }
});

test("approved public offers only, with zero contact, payment or buyer details", async t => {
  const db = new PGlite();
  t.after(() => db.close());
  for (const file of ["002_marketplace.sql", "016_service_deletion.sql", "006_coach_storefronts.sql"]) {
    await db.exec(readFileSync(new URL("../db/migrations/" + file, import.meta.url), "utf8"));
  }
  await db.exec(`
    INSERT INTO marketplace_coaches (user_id,name,bio,credentials,status)
      VALUES ('c1','Demo Coach',repeat('b',50),repeat('c',15),'approved');
    INSERT INTO marketplace_storefronts (coach_id,slug,headline,location,approach,published)
      VALUES ('c1','sample-run','Demo','Online','Individual sessions',true);
    INSERT INTO marketplace_services (id,coach_id,title,description,amount,currency,duration_weeks,status)
      VALUES ('610fe563-a8c5-44e1-b380-5efcb84b17a0','c1','Race prep',repeat('d',50),5900,'usd',4,'approved');
    INSERT INTO marketplace_storefront_offers (service_id, kind, inclusions, delivery, next_steps, cancellation, contact_email, available)
      SELECT id, 'package', '[]', 'Online', 'Private instructions', 'Fixture', 'private@example.test', true FROM marketplace_services;
  `);
  const get = async () => pilot(await fixture({ db }).render())?.offers;
  const rows = await get();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].slug, "sample-run");
  assert.deepEqual(Object.keys(rows[0]).sort(), ["amount", "currency", "name", "service", "slug", "title"]);
  for (const [table, hide, restore] of [
    ["marketplace_storefronts", "published=false", "published=true"],
    ["marketplace_services", "deleted_at=now()", "deleted_at=NULL"],
    ["marketplace_services", "status='pending'", "status='approved'"],
    ["marketplace_coaches", "status='suspended'", "status='approved'"],
    ["marketplace_storefront_offers", "available=false", "available=true"],
  ]) {
    await db.exec("UPDATE " + table + " SET " + hide);
    assert.equal((await get()).length, 0, table + " " + hide);
    await db.exec("UPDATE " + table + " SET " + restore);
  }
});
