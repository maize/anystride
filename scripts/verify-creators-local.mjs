import assert from "node:assert/strict";

// Read-only checks against the local app; no browser, test payments, or sales.
const origin = "http://127.0.0.1:3010";
const request = async (path) => {
  const result = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(60000) });
  assert.equal(result.status, 200, path);
  return result.text();
};
const landing = await request("/for-creators");
const demo = await request("/for-creators/example");

for (const html of [landing, demo]) {
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  for (const [, fragment] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes(`id="${fragment}"`), `Missing anchor ${fragment}`);
  }
}
assert.match(landing, /<link[^>]*rel="canonical"[^>]*href="https:\/\/anystride\.com\/for-creators"/);
assert.match(landing, /<meta[^>]*property="og:image"/);
assert.ok(!/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(landing));
assert.match(landing, /href="\/for-creators\/example"/);
assert.match(landing, /name="interest"[^>]*value="creator_storefront"/);
assert.match(landing, /10% commission on storefront sales, including payment processing/);
const faq = [...landing.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
  .map(([, data]) => JSON.parse(data)).find((data) => data["@type"] === "FAQPage");
assert.equal(faq.mainEntity.length, 8);
for (const item of faq.mainEntity) {
  assert.ok(landing.includes(item.name));
  assert.ok(landing.includes(item.acceptedAnswer.text.replaceAll("&", "&amp;")));
}
assert.match(demo, /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/);
assert.match(demo, /Fictional creator, illustrative offers and prices/);
assert.match(demo, /Emma Runs/);
assert.equal((demo.match(/<button[^>]*disabled[^>]*>Not available to buy<\/button>/g) || []).length, 3);
assert.ok(!/href="\/account\/checkout\//.test(demo));
assert.match(demo, /href="\/for-creators#apply"/);
assert.match(demo, /Automatic paid plan delivery is not available yet/);
const sitemap = await request("/sitemap.xml");
assert.match(sitemap, /<loc>https:\/\/anystride\.com\/for-creators<\/loc>/);
assert.ok(!sitemap.includes("https://anystride.com/for-creators/example"));
for (const file of ["/runner.webp", "/coaching.webp"]) {
  const response = await fetch(origin + file, { method: "HEAD" });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /^image\//);
}
console.log("PASS: creator landing and example routes, consent form, metadata, FAQ, asset availability, disabled purchase controls and sitemap exclusion. No browser or live payment used.");
