// The item page keeps the quick view's order (owner, 2026-12-30): photo and name left, then the alert; eBay, the price history and the
// price rows right; no best-price box. A phone follows the order-N numbers.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync("src/app/figure/[slug]/page.tsx", "utf8");
const body = page.slice(page.indexOf("<section data-item-page"));

test("the item page: head, alert and facts left; eBay, history, rows right", () => {
  const at = ["head", "actions", "facts", "ebay", "history", "rows"].map((k) => body.indexOf(`data-item="${k}"`));
  assert.ok(at.every((n, i) => n > 0 && (i === 0 || n > at[i - 1])), at.join());
  const phone = ["head", "ebay", "history", "actions", "rows", "facts"].map((k) => Number(new RegExp(`data-item="${k}"[^>]*order-(\\d)`).exec(body)?.[1]));
  assert.deepEqual(phone, [1, 2, 3, 4, 5, 6]);
});

test("the item page: no best-price box and no hero buy button", () => {
  assert.doesNotMatch(page, /placement: "hero|Lowest store price|<PaidAlt/);
});
