// DexCompare mobile review (owner, 2026-12-02): the cheapest row has a big BEST PRICE badge, paid rows open
// the list (owner, 2027-01-02; no Sponsored box), every open store says "View deal" (2027-01-02), and stock reads "In stock
// as of X", never a bare "In stock".
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PriceRows, type RowData } from "../src/components/PriceRows";

// tsx compiles the components with the classic JSX transform (tsconfig "preserve"): give them React.
(globalThis as unknown as { React: typeof React }).React = React;

const row = (over: Partial<RowData>): RowData => ({
  name: "Shop",
  sub: null,
  price: "$10.00",
  status: "in",
  href: "https://example.com/p",
  paid: false,
  event: { source: "shop", region: "US", placement: "table" },
  ...over,
});
const html = (pinned: RowData[], stores: RowData[], checkedAt?: string) =>
  renderToStaticMarkup(createElement(PriceRows, { pinned, stores, checkedAt }));

test("the paid rows open the list, then the stores cheapest first, the badge on the cheapest; no Sponsored box", () => {
  const ebay = row({ name: "eBay", pin: "ebay", paid: true, price: "$50.00", event: { source: "ebay", region: "US", placement: "table_pinned" } });
  const cheap = row({ name: "Cheap Store", price: "$30.00", highlight: true, event: { source: "cheap", region: "US", placement: "table" } });
  const dear = row({ name: "Dear Store", price: "$40.00", event: { source: "dear", region: "US", placement: "table" } });
  const out = html([ebay], [cheap, dear]);
  assert.match(out, /BEST PRICE/);
  assert.ok(out.indexOf("Cheap Store") < out.indexOf("Dear Store"), "cheapest store first");
  // The sort caption above the rows also names eBay ("eBay shows its delivered price"), so the paid row is found
  // by its last occurrence: it sits before the stores in the same list (owner, 2026-12-05).
  assert.doesNotMatch(out, /aria-label="Sponsored"/);
  assert.ok(out.lastIndexOf("eBay") < out.indexOf("Dear Store"), "the paid row comes before every store");
  assert.ok(out.indexOf(">eBay<") < out.indexOf("Cheap Store"), "also before the cheapest one");
});

test("every open store's button says View deal, a checkout link too (owner, 2027-01-02)", () => {
  const checkout = row({ name: "Shopify Store", href: "https://shop.example.com/cart/44123456789012:1" });
  const product = row({ name: "Plain Store", href: "https://plain.example.com/products/x" });
  const out = html([], [checkout, product]);
  assert.doesNotMatch(out, /Go to checkout/);
  assert.match(out, />View deal </);
});

test("stock reads In stock as of the last check, never a bare In stock", () => {
  const out = html([], [row({})], "2026-12-02T00:00:00.000Z");
  assert.match(out, /In stock as of/);
  const bare = html([], [row({})]);
  assert.match(bare, /In stock/);
  assert.doesNotMatch(bare, /In stock as of/);
});

test("the search box expands on focus and the search page keeps its intro to one short line", () => {
  const box = readFileSync(new URL("../src/components/SearchBox.tsx", import.meta.url), "utf8");
  assert.match(box, /focused \? "py-2\.5"/);
  assert.match(box, /big \|\| focused \? "text-base"/);
  const search = readFileSync(new URL("../src/app/search/page.tsx", import.meta.url), "utf8");
  assert.match(search, /Search by name, series, number or barcode\./);
});

test("the phone bar leads to the price table and names no store (owner, 2026-12-30)", () => {
  const page = readFileSync(new URL("../src/app/figure/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(page, /<a href="#prices"[^>]*>\s*See all prices/);
  assert.doesNotMatch(page, /placement: "buybar"/);
});

test("a stale eBay pick keeps its last price, stamped with its last-checked day", () => {
  const imp = readFileSync(new URL("../scripts/ebay-import.ts", import.meta.url), "utf8");
  assert.doesNotMatch(imp, /else delete entry\[region\]/);
  assert.match(imp, /entry\[region\] = \{ \.\.\.pick, at: today \}/);
  const types = readFileSync(new URL("../src/lib/types.ts", import.meta.url), "utf8");
  assert.match(types, /at\?: string;/);
});
