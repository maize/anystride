import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import vm from "node:vm";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = resolve(import.meta.dirname, "..");
const localRequire = createRequire(import.meta.url);
const modules = new Map();

// Render the actual React page modules without a listening web server or provider access.
// Only Next's navigation/image primitives and browser analytics are substituted.
const Anchor = ({ children, ...props }) => React.createElement("a", props, children);
const Image = ({ src, alt, className }) => React.createElement("img", { src, alt, className });
const mocks = {
  "next/link": { __esModule: true, default: Anchor },
  "next/image": { __esModule: true, default: Image },
  "@/lib/analytics": { trackProductEvent() {} },
};
function loadPage(file) {
  const absolute = resolve(root, file);
  if (modules.has(absolute)) return modules.get(absolute).exports;
  const compiled = { exports: {} };
  modules.set(absolute, compiled);
  const output = ts.transpileModule(readFileSync(absolute, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  function require(name) {
    if (name in mocks) return mocks[name];
    if (name.startsWith(".") || name.startsWith("@/")) {
      const path = name.startsWith("@/") ? resolve(root, "src", name.slice(2)) : resolve(dirname(absolute), name);
      const matching = [path + ".ts", path + ".tsx"].find(existsSync);
      assert.ok(matching, name);
      return loadPage(matching);
    }
    return localRequire(name);
  }
  vm.runInNewContext(output, { module: compiled, exports: compiled.exports, require, console }, { filename: absolute });
  return compiled.exports;
}

test("creator landing renders the dedicated private enquiry and a genuine link to the example", () => {
  const { default: Page, metadata } = loadPage("src/app/for-creators/page.tsx");
  const html = renderToStaticMarkup(React.createElement(Page));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.equal(metadata.alternates.canonical, "/for-creators");
  assert.match(html, /href="#apply"/);
  assert.match(html, /id="apply"/);
  assert.match(html, /href="\/for-creators\/example"/);
  assert.match(html, /action="\/api\/enquiries"/);
  assert.match(html, /name="interest"[^>]*value="creator_storefront"/);
  assert.match(html, /name="consent"/);
  assert.match(html, /10% commission on storefront sales, including payment processing/);
  const faq = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map(([, data]) => JSON.parse(data)).find((data) => data["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, 8);
  for (const item of faq.mainEntity) {
    assert.ok(html.includes(item.name));
    assert.ok(html.includes(item.acceptedAnswer.text.replaceAll("&", "&amp;")));
  }
});

test("creator storefront is non-indexable and never links to checkout, even for an available offer", () => {
  const { default: Page, metadata } = loadPage("src/app/for-creators/example/page.tsx");
  const html = renderToStaticMarkup(React.createElement(Page));
  assert.equal(metadata.robots.index, false);
  assert.match(html, /Fictional creator, illustrative offers and prices/);
  assert.equal((html.match(/<button[^>]*disabled[^>]*>Not available to buy<\/button>/g) || []).length, 3);
  assert.doesNotMatch(html, /href="\/account\/checkout\//);
  assert.match(html, /href="\/for-creators#apply"/);

  const { creatorExample } = loadPage("src/lib/creator-example.ts");
  const { CreatorExampleStorefront } = loadPage("src/components/CreatorExampleStorefront.tsx");
  const { servicePrice } = loadPage("src/components/CoachStorefront.tsx");
  const hypotheticalPublished = {
    profile: { ...creatorExample.profile, published: true },
    offers: creatorExample.offers.map(offer => ({ ...offer, status: "approved", available: true })),
  };
  const forcedDemo = renderToStaticMarkup(React.createElement(CreatorExampleStorefront, { storefront: hypotheticalPublished, formatPrice: servicePrice }));
  assert.equal((forcedDemo.match(/<button[^>]*disabled[^>]*>Not available to buy<\/button>/g) || []).length, 3);
  assert.doesNotMatch(forcedDemo, /href="\/account\/checkout\//);
});
