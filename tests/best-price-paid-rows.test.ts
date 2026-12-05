// Owner, 2026-11-18: withdrawing "eBay and Amazon are never the best price". A priced eBay or Amazon row strictly under the cheapest in-stock
// store (and not more than 25% under it) carries the highlight. Owner, 2026-12-02 (DexCompare mobile review, BUG-02): that cheapest row
// leads the list with a big BEST PRICE badge, and the other paid rows sit at the top of the same list as ordinary rows (owner, 2026-12-05). Source guard.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/components/PriceTable.tsx", import.meta.url), "utf8");

test("a priced eBay or Amazon row under the cheapest store takes the highlight, never one far under it", () => {
  assert.match(src, /const BEST_MAX_UNDER_STORES = 0\.75;/);
  assert.match(src, /\(p\.event\?\.source === "ebay" \|\| p\.event\?\.source === "amazon"\) && p\.status === "in"/);
  assert.match(src, /p\.cart!\.priceCents < best\.p && p\.cart!\.priceCents >= best\.p \* BEST_MAX_UNDER_STORES/);
  assert.match(src, /highlight: o === best && !winner && !plainRow,/, "only one row is highlighted");
});

test("the cheapest row leads the list and the paid rows sit at the top of the same list, with no Sponsored box", () => {
  assert.match(src, /\.\.\.orderRows\(pinned, stores\)/);
  const rows = readFileSync(new URL("../src/components/PriceRows.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(rows, /aria-label="Sponsored"/);
  assert.match(rows, /paidRows\.map/);
  assert.match(rows, /pinned\.find\(\(r\) => r\.highlight\)/);
  assert.match(rows, /BEST PRICE/);
});
