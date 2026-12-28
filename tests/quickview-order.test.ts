// The quick view's order (owner, 2026-12-28: the listings "should be at the very, very top of the quick view").
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const qv = readFileSync("src/components/QuickView.tsx", "utf8");

test("the quick view: cheapest price by the name, then eBay, the price history, the price rows, then Share", () => {
  const at = ["<CheapestLine", "<EbayBlock", "<PriceHistory", "<PriceRows {...rows}", "<ShareButton"].map((x) => qv.indexOf(x));
  assert.ok(at.every((n, i) => n > 0 && (i === 0 || n > at[i - 1])), at.join());
});

test("the eBay block is a labelled paid link, prices only a stored listing, and never shows Amazon", () => {
  const b = qv.slice(qv.indexOf("function EbayBlock"), qv.indexOf("function Skeleton"));
  assert.match(b, /Ad · live listing/);
  assert.equal((b.match(/<OutLink /g) ?? []).length, (b.match(/ paid event=\{event\}/g) ?? []).length);
  assert.match(b, /\{tile && \([\s\S]*money\(tile\.p, region\)/);
  assert.doesNotMatch(b, /amazon/i);
});
