import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { load } from "./support/load-module.mjs";

const TEST_DB_URL = "postgresql://localhost/enquiry-fixture";
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const formEnv = { process: { env: { POSTGRES_URL: TEST_DB_URL } } };
const sample = {
  id: "3bcdd2c8-e9c7-4110-914d-44cc452e9f91", kind: "coach_match",
  name: "Test Runner", email: "runner@example.com", goal: "marathon",
  format: "online", location: "", consent: true, companyFax: "",
};
const partner = {
  ...sample, kind: "partnership", organisation: "Test Running Club",
  interest: "race", message: "Discuss our community race.",
};

function issue(now = Date.now() - 4_000) {
  const issued = load("src/lib/enquiry-form-token.ts", {}, formEnv).issueEnquiryFormToken(now);
  if ("error" in issued) throw new Error("expected a signed token");
  return issued.token;
}

function post(body) {
  return new Request("http://localhost/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost", "User-Agent": BROWSER_UA },
    body: JSON.stringify(body),
  });
}

function botid(checkBotId) {
  return load("src/lib/enquiry-botid.ts", { "botid/server": { checkBotId } });
}

function routes({ checkBotId, save = async () => "created" } = {}) {
  const enquiryBotid = botid(checkBotId);
  const mocks = {
    "@/lib/interest-store": { isDbConfigured: () => true },
    "@/lib/enquiry-store": {
      saveEnquiry: save,
      listEnquiries: async () => [],
      ENQUIRY_EXPORT_PAGE_SIZE: 100,
      encodeEnquiryCursor: () => "cursor",
      parseEnquiryCursor: () => null,
    },
    "@/lib/enquiry-form-token": load("src/lib/enquiry-form-token.ts", {}, formEnv),
    "@/lib/enquiry-botid": enquiryBotid,
  };
  return {
    enquiryBotid,
    POST: load("src/app/api/enquiries/route.ts", mocks, formEnv).POST,
    GET_TOKEN: load("src/app/api/enquiries/token/route.ts", {
      "@/lib/enquiry-form-token": mocks["@/lib/enquiry-form-token"],
      "@/lib/enquiry-botid": enquiryBotid,
    }, formEnv).GET,
  };
}

test("BotID is wired for Basic checks on the enquiry write and token routes", () => {
  const client = readFileSync(new URL("../src/instrumentation-client.ts", import.meta.url), "utf8");
  const helper = readFileSync(new URL("../src/lib/enquiry-botid.ts", import.meta.url), "utf8");
  const postRoute = readFileSync(new URL("../src/app/api/enquiries/route.ts", import.meta.url), "utf8");
  const tokenRoute = readFileSync(new URL("../src/app/api/enquiries/token/route.ts", import.meta.url), "utf8");
  const form = readFileSync(new URL("../src/components/EnquiryForm.tsx", import.meta.url), "utf8");
  const privacy = readFileSync(new URL("../src/app/privacy/page.tsx", import.meta.url), "utf8");
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const nextConfig = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");

  assert.equal(pkg.dependencies.botid, "1.5.17");
  assert.match(client, /initBotId/);
  assert.match(client, /path: "\/api\/enquiries"/);
  assert.match(client, /method: "POST"/);
  assert.match(client, /path: "\/api\/enquiries\/token"/);
  assert.match(client, /method: "GET"/);
  assert.match(client, /checkLevel: "basic"/);
  assert.doesNotMatch(client, /deepAnalysis/);
  assert.match(helper, /checkLevel: "basic"/);
  assert.doesNotMatch(helper, /deepAnalysis/);
  assert.match(postRoute, /enquiryClassifiedAsBot/);
  assert.match(postRoute, /verifyEnquiryFormToken/);
  assert.ok(postRoute.indexOf("await enquiryClassifiedAsBot()") < postRoute.indexOf("verifyEnquiryFormToken(formToken)"));
  assert.match(tokenRoute, /enquiryClassifiedAsBot/);
  assert.match(form, /if \(result.created\) trackProductEvent/);
  assert.match(privacy, /Enquiry forms use Vercel BotID, a bot-detection script that checks whether a submission comes from an automated browser, to prevent spam\./);
  assert.doesNotMatch(nextConfig, /withBotId/);
});

test("a normal enquiry is accepted when BotID classifies the request as human", async () => {
  let writes = 0;
  const seen = [];
  const { POST, GET_TOKEN } = routes({
    checkBotId: async (options) => {
      seen.push(options);
      return { isBot: false, isHuman: true };
    },
    save: async () => { writes++; return "created"; },
  });

  const tokenResponse = await GET_TOKEN();
  assert.equal(tokenResponse.status, 200);
  const issued = await tokenResponse.json();
  assert.equal(typeof issued.token, "string");

  const accepted = await POST(post({ ...sample, formToken: issue() }));
  assert.equal(accepted.status, 201);
  assert.deepEqual(await accepted.json(), { ok: true, created: true });

  const partnerAccepted = await POST(post({ ...partner, formToken: issue() }));
  assert.equal(partnerAccepted.status, 201);
  assert.equal(writes, 2);
  assert.ok(seen.length >= 3);
  for (const options of seen) {
    assert.equal(options.advancedOptions.checkLevel, "basic");
  }
});

test("a bot-classified enquiry is rejected with bot_detected and is not saved", async () => {
  let writes = 0;
  const { POST, GET_TOKEN } = routes({
    checkBotId: async () => ({ isBot: true, isHuman: false }),
    save: async () => { writes++; return "created"; },
  });

  const tokenResponse = await GET_TOKEN();
  const tokenBody = await tokenResponse.json();
  assert.equal(tokenResponse.status, 403);
  assert.equal(tokenBody.code, "bot_detected");
  assert.match(tokenBody.error, /hello@anystride.com/);
  assert.equal(tokenBody.token, undefined);

  const rejected = await POST(post({ ...sample, formToken: issue() }));
  const body = await rejected.json();
  assert.equal(rejected.status, 403);
  assert.equal(body.code, "bot_detected");
  assert.match(body.error, /hello@anystride.com/);
  assert.equal(body.ok, undefined);
  assert.equal(body.created, undefined);

  const partnerRejected = await POST(post({ ...partner, formToken: issue() }));
  assert.equal(partnerRejected.status, 403);
  assert.equal((await partnerRejected.json()).code, "bot_detected");
  assert.equal(writes, 0);
});

test("a checkBotId error falls through to the existing enquiry checks", async () => {
  let writes = 0;
  const { POST, GET_TOKEN } = routes({
    checkBotId: async () => { throw new Error("BotID unavailable"); },
    save: async () => { writes++; return "created"; },
  });

  const tokenResponse = await GET_TOKEN();
  assert.equal(tokenResponse.status, 200);
  assert.equal(typeof (await tokenResponse.json()).token, "string");

  const missing = await POST(post(sample));
  assert.equal(missing.status, 400);
  assert.equal((await missing.json()).code, "token_missing");
  assert.equal(writes, 0);

  const accepted = await POST(post({ ...sample, formToken: issue() }));
  assert.equal(accepted.status, 201);
  assert.deepEqual(await accepted.json(), { ok: true, created: true });
  assert.equal(writes, 1);
});

test("enquiryClassifiedAsBot treats only an explicit bot verdict as a bot", async () => {
  const human = botid(async () => ({ isBot: false }));
  const bot = botid(async () => ({ isBot: true }));
  const broken = botid(async () => { throw new Error("network"); });
  const empty = botid(async () => null);
  assert.equal(await human.enquiryClassifiedAsBot(), false);
  assert.equal(await bot.enquiryClassifiedAsBot(), true);
  assert.equal(await broken.enquiryClassifiedAsBot(), false);
  assert.equal(await empty.enquiryClassifiedAsBot(), false);
});
