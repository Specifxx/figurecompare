// The first line of the home, line, compare, deals, pre-order and sale pages (lib/answer-lines.ts): price, store, country
// and day, and only a price a second store backs up.
import { test } from "node:test";
import assert from "node:assert/strict";
import { backedBest, dealsLine, preorderLine, wantedLine } from "../src/lib/answer-lines";
import type { Figure, Offer } from "../src/lib/types";

const DAY = "2026-12-22T12:49:56.000Z";
const offer = (s: string, p: number, st: Offer["st"] = "in"): Offer => ({ s, p, st, u: `https://${s}.example/p` });
const figure = (name: string, us: Offer[]): Figure => ({ jan: "0", slug: "x", name, line: "funko-pop", img: null, offers: { US: us } }) as unknown as Figure;

test("the line says the figure, the country, the day, the price and the store", () => {
  const f = figure("Funko Pop! One Piece - Luffy Gear Five", [offer("store-b", 1399), offer("store-a", 1299)]);
  assert.equal(wantedLine([f], "US", DAY), "Cheapest Funko Pop! One Piece - Luffy Gear Five in the US on 22 December 2026: US$12.99 at store-a.");
  assert.equal(wantedLine([f], "US", undefined), null, "no day, no line");
  assert.equal(wantedLine([f], "UK", DAY), null, "not sold there");
});

test("the most wanted figure a second store backs up is the one named", () => {
  const alone = figure("One store only", [offer("a", 1000)]);
  const soldOut = figure("The second store is sold out", [offer("a", 1000), offer("b", 1100, "out")]);
  const farUnder = figure("Half of every other store's price", [offer("a", 1000), offer("b", 2100), offer("c", 2200)]);
  const preorder = figure("The cheapest store only takes pre-orders", [offer("a", 1000, "pre"), offer("b", 1100)]);
  const good = figure("Backed up", [offer("a", 1000), offer("b", 1200)]);
  for (const f of [alone, soldOut, farUnder, preorder]) assert.equal(backedBest(f, "US"), null, f.name);
  assert.match(wantedLine([alone, soldOut, farUnder, preorder, good], "US", DAY) ?? "", /^Cheapest Backed up in the US on/);
  assert.equal(wantedLine([alone, soldOut, farUnder, preorder], "US", DAY), null);
});

test("the pre-order page's line is a pre-order's, and says so", () => {
  const inStock = figure("In stock already", [offer("a", 1000), offer("b", 1100)]);
  const open = figure("Nendoroid Frieren", [offer("a", 5999, "pre"), offer("b", 6499, "pre")]);
  assert.equal(preorderLine([inStock, open], "US", DAY), "Cheapest pre-order for Nendoroid Frieren in the US on 22 December 2026: US$59.99 at a.");
  assert.equal(preorderLine([inStock], "US", DAY), null);
});

test("a sale page opens with two deals and how far each is under the dearest store", () => {
  const a = figure("figma Link", [offer("a", 7900), offer("b", 8999), offer("c", 11000)]);
  const b = figure("Nendoroid Zuko", [offer("a", 6000), offer("b", 6500), offer("c", 10000)]);
  const c = figure("A third deal", [offer("a", 5000), offer("b", 5100), offer("c", 9000)]);
  const lone = figure("Backed by nobody", [offer("a", 2000), offer("b", 9000)]);
  assert.equal(
    dealsLine([lone, a, b, c], "US", DAY),
    "Top deals in the US on 22 December 2026: figma Link, US$79.00 at a, 28% under the dearest store; Nendoroid Zuko, US$60.00 at a, 40% under the dearest store.",
  );
  assert.match(dealsLine([a], "US", DAY) ?? "", /^Top deal in the US/);
  assert.equal(dealsLine([lone], "US", DAY), null);
});
