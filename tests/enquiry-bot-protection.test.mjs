import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { load } from "./support/load-module.mjs";

const SECRET = "test-only-enquiry-secret";
const TEST_DB_URL = "postgresql://localhost/enquiry-fixture";
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const env = { process: { env: { POSTGRES_URL: TEST_DB_URL, ADMIN_EXPORT_TOKEN: SECRET } } };
const formOnlyEnv = { process: { env: { POSTGRES_URL: TEST_DB_URL } } };
const sample = {
  id: "3bcdd2c8-e9c7-4110-914d-44cc452e9f91", kind: "coach_match",
  name: "Test Runner", email: "runner@example.com", goal: "marathon",
  format: "online", location: "", consent: true, companyFax: "",
};
const partner = {
  ...sample, kind: "partnership", organisation: "Test Running Club",
  interest: "race", message: "Discuss our community race.",
};

function tokens(globals = formOnlyEnv) {
  return load("src/lib/enquiry-form-token.ts", {}, globals);
}

function issue(now = Date.now(), globals = formOnlyEnv) {
  const issued = tokens(globals).issueEnquiryFormToken(now);
  if ("error" in issued) throw new Error("expected a signed token");
  return issued;
}

function post(body, headers = {}) {
  return new Request("http://localhost/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost", "User-Agent": BROWSER_UA, ...headers },
    body: JSON.stringify(body),
  });
}

function route({ save = async () => "created", globals = env } = {}) {
  return load("src/app/api/enquiries/route.ts", {
    "@/lib/interest-store": { isDbConfigured: () => true },
    "@/lib/enquiry-store": {
      saveEnquiry: save,
      listEnquiries: async () => [],
      ENQUIRY_EXPORT_PAGE_SIZE: 100,
      encodeEnquiryCursor: () => "cursor",
      parseEnquiryCursor: () => null,
    },
    "@/lib/enquiry-form-token": load("src/lib/enquiry-form-token.ts", {}, globals),
  }, globals);
}

test("missing, tampered, expired and too-fast tokens are rejected before save", async () => {
  let writes = 0;
  const { POST } = route({ save: async () => { writes++; return "created"; } });
  const now = Date.now();
  const fresh = issue(now).token;
  const aged = issue(now - 4_000).token;
  const expired = issue(now - 3 * 60 * 60 * 1000).token;
  const tampered = `${aged.split(".")[0]}.${"a".repeat(aged.split(".")[1].length)}`;

  const missing = await POST(post(sample));
  assert.equal(missing.status, 400);
  assert.equal((await missing.json()).code, "token_missing");

  const tooFast = await POST(post({ ...sample, formToken: fresh }));
  assert.equal(tooFast.status, 400);
  assert.equal((await tooFast.json()).code, "token_too_fast");

  const bad = await POST(post({ ...sample, formToken: tampered }));
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).code, "token_tampered");

  const stale = await POST(post({ ...sample, formToken: expired }));
  assert.equal(stale.status, 400);
  assert.equal((await stale.json()).code, "token_expired");

  assert.equal(writes, 0);

  const accepted = await POST(post({ ...sample, formToken: aged }));
  assert.equal(accepted.status, 201);
  assert.equal(writes, 1);
});

test("token issue and submission work when ADMIN_EXPORT_TOKEN is unset and the database is configured", async () => {
  const unsetExport = { process: { env: { POSTGRES_URL: TEST_DB_URL } } };
  assert.equal(unsetExport.process.env.ADMIN_EXPORT_TOKEN, undefined);
  const { GET } = load("src/app/api/enquiries/token/route.ts", {
    "@/lib/enquiry-form-token": load("src/lib/enquiry-form-token.ts", {}, unsetExport),
  }, unsetExport);
  const issuedResponse = await GET();
  assert.equal(issuedResponse.status, 200);
  const issued = await issuedResponse.json();
  assert.equal(typeof issued.token, "string");
  assert.equal(JSON.stringify(issued).includes(TEST_DB_URL), false);
  assert.equal(JSON.stringify(issued).includes("postgresql://"), false);

  let writes = 0;
  const { POST } = route({
    globals: unsetExport,
    save: async () => { writes++; return "created"; },
  });
  const aged = issue(Date.now() - 4_000, unsetExport).token;
  const accepted = await POST(post({ ...sample, formToken: aged }));
  assert.equal(accepted.status, 201);
  assert.equal(writes, 1);

  const partnerAccepted = await POST(post({ ...partner, formToken: issue(Date.now() - 4_000, unsetExport).token }));
  assert.equal(partnerAccepted.status, 201);
  assert.equal(writes, 2);
});

test("form signing uses the database connection string, not ADMIN_EXPORT_TOKEN", () => {
  const first = tokens({ process: { env: { POSTGRES_URL: TEST_DB_URL, ADMIN_EXPORT_TOKEN: "export-a" } } });
  const second = tokens({ process: { env: { POSTGRES_URL: TEST_DB_URL, ADMIN_EXPORT_TOKEN: "export-b" } } });
  const rotatedDb = tokens({ process: { env: { POSTGRES_URL: "postgresql://localhost/other-fixture", ADMIN_EXPORT_TOKEN: "export-a" } } });
  const sslmode = tokens({ process: { env: { POSTGRES_URL: `${TEST_DB_URL}?sslmode=require` } } });
  const fallback = tokens({ process: { env: { DATABASE_URL: TEST_DB_URL } } });
  const issued = first.issueEnquiryFormToken(Date.now() - 4_000);
  assert.ok(second.verifyEnquiryFormToken(issued.token).claims);
  assert.equal(rotatedDb.verifyEnquiryFormToken(issued.token).error, "tampered");
  assert.ok(sslmode.verifyEnquiryFormToken(issued.token).claims);
  assert.ok(fallback.verifyEnquiryFormToken(issued.token).claims);
  assert.equal(tokens({ process: { env: { ADMIN_EXPORT_TOKEN: SECRET } } }).issueEnquiryFormToken().error, "unconfigured");
});

test("a refreshed token can be submitted after the previous one expires", async () => {
  const { verifyEnquiryFormToken } = tokens();
  const first = issue(Date.now() - 3 * 60 * 60 * 1000);
  assert.equal(verifyEnquiryFormToken(first.token).error, "expired");
  const refreshed = issue(Date.now() - 4_000);
  assert.ok(verifyEnquiryFormToken(refreshed.token).claims);
  let savedToken;
  const { POST } = route({
    save: async (_enquiry, form) => {
      savedToken = form.nonce;
      return "created";
    },
  });
  const response = await POST(post({ ...sample, formToken: refreshed.token }));
  assert.equal(response.status, 201);
  assert.equal(savedToken, verifyEnquiryFormToken(refreshed.token).claims.nonce);
});

test("token endpoint is uncached and the match page does not embed a token", async () => {
  const { GET } = load("src/app/api/enquiries/token/route.ts", {
    "@/lib/enquiry-form-token": load("src/lib/enquiry-form-token.ts", {}, formOnlyEnv),
  }, formOnlyEnv);
  const response = await GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  const body = await response.json();
  assert.equal(typeof body.token, "string");
  assert.equal(body.minFillMs, 3000);
  const page = readFileSync(new URL("../src/app/coaching/match/page.tsx", import.meta.url), "utf8");
  const form = readFileSync(new URL("../src/components/EnquiryForm.tsx", import.meta.url), "utf8");
  const partners = readFileSync(new URL("../src/app/partners/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(page, /formToken|issueEnquiryFormToken/);
  assert.match(form, /\/api\/enquiries\/token/);
  assert.match(form, /cache: "no-store"/);
  assert.match(form, /if \(result.created\) trackProductEvent/);
  assert.match(form, /result\.code === "token_expired"/);
  assert.doesNotMatch(form, /\/expired\|still on this page\|still here\/i/);
  assert.match(page, /Not sure which coach to choose\?/);
  assert.match(page, /Ask about finding a running coach/);
  assert.match(partners, /EnquiryForm kind="partnership"/);
});

test("automated browsers are rejected before save and do not look like a successful enquiry", async () => {
  let writes = 0;
  const { POST } = route({ save: async () => { writes++; return "created"; } });
  const aged = issue(Date.now() - 4_000).token;
  for (const ua of [
    "",
    "curl/8.5.0",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
  ]) {
    const response = await POST(post({ ...sample, formToken: aged }, { "User-Agent": ua }));
    const body = await response.json();
    assert.equal(response.status, 403);
    assert.equal(body.code, "automated_browser");
    assert.match(body.error, /hello@anystride.com/);
    assert.equal(body.ok, undefined);
  }
  assert.equal(writes, 0);
});

test("global burst control rejects the ninth save in five minutes without dropping the error", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const pool = {
    query: (sql, args) => db.query(sql, args),
    connect: async () => ({ query: (sql, args) => db.query(sql, args), release() {} }),
  };
  const store = load("src/lib/enquiry-store.ts", { "./interest-store": { getPool: () => pool } });
  const claim = (n) => ({ nonce: `burst-nonce-${n}`, expiresAt: new Date(Date.now() + 3_600_000) });
  for (let i = 0; i < 8; i++) {
    const enquiry = {
      id: `3bcdd2c8-e9c7-4110-914d-44cc452e9f${i.toString(16).padStart(2, "0")}`,
      kind: "coach_match", name: "Burst fixture", email: `burst-${i}@example.invalid`,
      details: { goal: "general", format: "online", location: "" }, consentVersion: "test-only",
    };
    assert.equal(await store.saveEnquiry(enquiry, claim(i)), "created");
  }
  const ninth = {
    id: "3bcdd2c8-e9c7-4110-914d-44cc452e9f99",
    kind: "coach_match", name: "Burst fixture", email: "burst-9@example.invalid",
    details: { goal: "general", format: "online", location: "" }, consentVersion: "test-only",
  };
  assert.equal(await store.saveEnquiry(ninth, claim(9)), "burst");
  assert.equal((await db.query("SELECT count(*)::int AS n FROM commercial_enquiries")).rows[0].n, 8);
});

test("admin export paginates past the first 100 rows and still requires bearer auth", async () => {
  const rows = Array.from({ length: 101 }, (_, index) => ({
    id: `3bcdd2c8-e9c7-4110-914d-44cc452e9f${index.toString(16).padStart(2, "0")}`,
    created_at: new Date(Date.UTC(2026, 11, 29, 12, 0, 101 - index)).toISOString(),
  }));
  const { GET } = load("src/app/api/enquiries/route.ts", {
    "@/lib/interest-store": { isDbConfigured: () => true },
    "@/lib/enquiry-store": {
      saveEnquiry: async () => "created",
      ENQUIRY_EXPORT_PAGE_SIZE: 100,
      encodeEnquiryCursor: (row) => Buffer.from(`${row.created_at}|${row.id}`).toString("base64url"),
      parseEnquiryCursor: (value) => {
        const decoded = Buffer.from(value, "base64url").toString("utf8");
        const split = decoded.lastIndexOf("|");
        return { createdAt: decoded.slice(0, split), id: decoded.slice(split + 1) };
      },
      listEnquiries: async ({ limit, cursor }) => {
        const start = cursor ? rows.findIndex((row) => row.id === cursor.id) + 1 : 0;
        return rows.slice(start, start + limit);
      },
    },
    "@/lib/enquiry-form-token": load("src/lib/enquiry-form-token.ts", {}, env),
  }, env);

  assert.equal((await GET(new Request("http://localhost/api/enquiries"))).status, 401);
  const first = await GET(new Request("http://localhost/api/enquiries", { headers: { Authorization: `Bearer ${SECRET}` } }));
  const firstBody = await first.json();
  assert.equal(first.status, 200);
  assert.equal(firstBody.count, 100);
  assert.equal(firstBody.enquiries.length, 100);
  assert.equal(typeof firstBody.nextCursor, "string");
  const second = await GET(new Request(`http://localhost/api/enquiries?cursor=${firstBody.nextCursor}`, { headers: { Authorization: `Bearer ${SECRET}` } }));
  const secondBody = await second.json();
  assert.equal(secondBody.count, 1);
  assert.equal(secondBody.enquiries[0].id, rows[100].id);
  assert.equal(secondBody.nextCursor, null);
});
