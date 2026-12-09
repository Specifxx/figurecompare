// What is hot now (lib/hype-score.ts; owner 2026-12-07, here 2026-12-09) and FigureCompare's Amazon share (lib/amazon-share.ts).
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { HYPE_SEEDS } from "../src/content/hype-seed";
import { handleOf, hotCollections, hypeScores, isHotScore, listFromHandles, listScores, mergeHype, placePoints, seeded, HYPE_TOP, type HypeFile } from "../src/lib/hype-score";
import { judgeHype } from "../scripts/ops-monitor";
import { AMAZON_LINES, BUILD_CALLS, SEARCH_CALLS, share } from "../src/lib/amazon-share";

const today = "2026-12-09";

test("a shop's best-seller lists are picked; a maker's, a game's or a sale's never (real handles, 9 Dec)", () => {
  assert.deepEqual(
    hotCollections([
      { handle: "best-sellers-figures", products_count: 40 },
      { handle: "best-sellers-board-games", products_count: 40 },
      { handle: "best-selling-trading-card-games", products_count: 40 },
      { handle: "hot-toys", products_count: 120 },
      { handle: "whats-hot-vehicles", products_count: 30 },
      { handle: "boxing-week-best-sellers", products_count: 30 },
      { handle: "our-best-sellers", products_count: 60 },
    ]),
    ["our-best-sellers", "best-sellers-figures"],
  );
  assert.deepEqual(hotCollections([{ handle: "funko-pop" }, { handle: "sale" }, { handle: "best" }]), []);
});

test("a list is the shop's own order, through the barcodes the import matched", () => {
  const by = new Map([["rumi-pop", ["0889698123456"]], ["labubu-box", ["6941848212345"]]]);
  assert.deepEqual(listFromHandles(["labubu-box", "board-game", "Rumi-Pop", "labubu-box"], by), [["6941848212345"], ["0889698123456"]]);
  assert.equal(handleOf("https://shop.example/products/Rumi-Pop?variant=1"), "rumi-pop");
});

test("points fall with the place, lists age out, and two shops beat one", () => {
  assert.equal(placePoints(0), 1);
  assert.equal(placePoints(HYPE_TOP), 0);
  const file: HypeFile = {
    at: today,
    lists: {
      a: { at: today, from: ["best-sellers"], eans: [["1"], ["2"]] },
      b: { at: "2026-12-07", from: ["best-sellers"], eans: [["2"]] },
      old: { at: "2026-11-20", from: ["best-sellers"], eans: [["9"]] },
    },
  };
  const s = listScores(file, today);
  assert.equal(s.get("2")!.stores, 2);
  assert.ok(s.get("2")!.points > s.get("1")!.points);
  assert.equal(s.has("9"), false);
  assert.equal(isHotScore(s.get("1")), true);
  assert.equal(isHotScore({ stores: 1, points: placePoints(30), seed: false }), false);
});

test("a seed names the figure and lapses after 60 days; every seed says where it came from", () => {
  const rumi = { jan: "1", name: "Funko Pop! Animation - K - Demon Hunters - Rumi" };
  const zoey = { jan: "2", name: "Funko Pop! KPop Demon Hunters - Zoey (What It Sounds Like) - Vinyl" };
  const other = { jan: "3", name: "Funko Pop! Marvel - Spider-Man - Vinyl" };
  assert.equal(seeded(rumi, HYPE_SEEDS, today), true);
  assert.equal(seeded(zoey, HYPE_SEEDS, today), true);
  assert.equal(seeded(other, HYPE_SEEDS, today), false);
  assert.equal(seeded(rumi, HYPE_SEEDS, "2027-03-01"), false);
  const scores = hypeScores([rumi, other], null, HYPE_SEEDS, today);
  assert.equal(isHotScore(scores.get("1")), true);
  assert.equal(scores.has("3"), false);
  for (const s of HYPE_SEEDS) {
    assert.match(s.seen, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(s.source.length > 5);
  }
});

test("a store not read today keeps its list for a week, then loses it", () => {
  const prev: HypeFile = { at: "2026-12-08", lists: { a: { at: "2026-12-08", from: ["x"], eans: [["1"]] }, gone: { at: "2026-11-25", from: ["x"], eans: [["2"]] } } };
  const m = mergeHype(prev, { b: { at: today, from: ["best-sellers"], eans: [["3"]] }, empty: { at: today, from: ["x"], eans: [] } }, today);
  assert.deepEqual(Object.keys(m.lists), ["a", "b"]);
});

test("hype orders lists of figures only: no price, match or feed code reads it", () => {
  for (const f of ["src/lib/affiliate.ts", "src/lib/alert-feed.ts", "src/lib/merge.ts", "src/lib/import/shopify.ts", "src/lib/best-tag.ts", "src/lib/row-order.ts"]) {
    assert.doesNotMatch(fs.readFileSync(f, "utf8"), /hype/i, `${f} must not read hype`);
  }
  const page = fs.readFileSync("src/app/page.tsx", "utf8");
  assert.ok(page.indexOf("Hot right now") < page.indexOf("Biggest savings"), "the hot shelf leads the home page");
  assert.match(fs.readFileSync("scripts/import.ts", "utf8"), /readBestSellers\(stores, listings/);
});

test("Amazon share: Funko Pop and Pop Mart, US only, and an environment value may only lower it (owner, 2026-12-09)", () => {
  assert.deepEqual([...AMAZON_LINES].sort(), ["funko-pop", "pop-mart"]);
  assert.deepEqual(SEARCH_CALLS, { US: 450 });
  assert.deepEqual(BUILD_CALLS, { US: 30 });
  assert.equal(share(SEARCH_CALLS, "US", undefined), 450);
  assert.equal(share(SEARCH_CALLS, "US", "100"), 100);
  assert.equal(share(SEARCH_CALLS, "US", "99999"), 450, "never raised by a variable");
  assert.equal(share(SEARCH_CALLS, "UK", "500"), 0);
  assert.equal(share(BUILD_CALLS, "US", "0"), 0);
  for (const f of ["scripts/amazon-asins.ts", "scripts/fetch-amazon-prices.ts"]) {
    const s = fs.readFileSync(f, "utf8");
    assert.match(s, /AMAZON_LINES\.has/, `${f} keeps to the two lines`);
    assert.doesNotMatch(s, /Math\.min\(0,/);
  }
});

test("the ops monitor says when no best-seller list is in use (Fable review, 2026-12-09)", () => {
  const list = { at: today, from: ["best-sellers"], eans: [["1"]] };
  assert.equal(judgeHype({ at: today, lists: { a: list } }, [], today).status, "ok");
  const seedOnly = judgeHype(null, HYPE_SEEDS, today);
  assert.equal(seedOnly.status, "warn");
  assert.match(seedOnly.detail, /seed alone/);
  assert.match(judgeHype({ at: today, lists: { a: { ...list, at: "2026-11-20" } } }, HYPE_SEEDS, "2027-03-01").detail, /nothing is marked hot/);
  assert.match(fs.readFileSync("scripts/ops-monitor.ts", "utf8"), /check\("Hype lists"/);
});
