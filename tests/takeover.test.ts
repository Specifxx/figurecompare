// The takeover pop-up (owner, 2026-12-16 "All sites should have popups"; here 2026-12-18 with the move to the Dex engine's look):
// Funko Pop and Pop Mart first, eBay searches only (no eBay keyset since 9 Dec), never Amazon, tiles from a static JSON per region,
// and stale eBay picks no longer shown.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { BOX_SLOTS, takeoverOrder } from "../src/lib/takeover-tiles";
import { EBAY_PICK_MAX_DAYS, ebayPickFresh } from "../src/lib/data";

const read = (p: string) => fs.readFileSync(p, "utf8");

test("takeover order: up to BOX_SLOTS Funko Pop / Pop Mart first, then the other lines, then the remaining boxed ones", () => {
  const f = (line: string, n: number) => ({ line, n });
  const ranked = [f("nendoroid", 1), f("funko-pop", 2), f("figma", 3), f("pop-mart", 4), f("funko-pop", 5), f("pop-mart", 6), f("funko-pop", 7), f("funko-pop", 8), f("pop-up-parade", 9)];
  const out = takeoverOrder(ranked).map((x) => x.n);
  assert.equal(BOX_SLOTS, 5);
  assert.deepEqual(out, [2, 4, 5, 6, 7, 1, 3, 9, 8]);
});

test("takeover: eBay only, tagged takeover-ebay, never Amazon, a static per-region JSON, mounted once in the layout", () => {
  const tiles = read("src/lib/takeover-tiles.ts").replace(/^\s*\/\/.*$/gm, "");
  assert.match(tiles, /ebaySearchUrl\(/);
  assert.match(tiles, /"takeover-ebay"/);
  assert.doesNotMatch(tiles, /amazon/i);
  const route = read("src/app/takeover/[region]/route.ts");
  assert.match(route, /dynamic = "force-static"/);
  assert.match(route, /dynamicParams = false/);
  const site = read("src/components/SiteTakeover.tsx");
  assert.match(site, /stores: \["ebay"\]/);
  assert.doesNotMatch(site.replace(/^\s*\/\/.*$/gm, ""), /@\/lib\/affiliate|@\/lib\/data/, "no server modules in the browser bundle");
  assert.match(read("src/app/layout.tsx"), /<SiteTakeover \/>/);
});

test("eBay picks older than EBAY_PICK_MAX_DAYS, or undated, are not shown", () => {
  const now = Date.parse("2026-12-18T00:00:00Z");
  assert.equal(EBAY_PICK_MAX_DAYS, 14);
  assert.equal(ebayPickFresh({ at: "2026-12-07" }, now), true);
  assert.equal(ebayPickFresh({ at: "2026-12-03" }, now), false);
  assert.equal(ebayPickFresh({}, now), false);
});

test("the import spends no eBay calls unless FIGURE_EBAY is on, and runs daily with [deploy]", () => {
  const wf = read(".github/workflows/import.yml");
  assert.match(wf, /if: vars\.FIGURE_EBAY == 'on'/);
  assert.match(wf, /cron: "23 5 \* \* \*"/);
  assert.match(wf, /data: daily prices \$\(date -u \+%F\) \[deploy\]/);
});
