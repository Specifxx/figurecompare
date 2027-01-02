import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PriceRows, type RowData } from "../src/components/PriceRows";
import { buyButtonClass, checkButtonLabel, DEAL_LABEL } from "../src/lib/buy-button";

// tsx compiles the components with the classic JSX transform (tsconfig "preserve"): give them React.
(globalThis as unknown as { React: typeof React }).React = React;

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Owner, 2 January 2027: "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN ... EVEN IF THERE ISNT A PRICE
// - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"".
// This site has no TCGplayer, so eBay and then Amazon open the rows.
test("two green buttons, every other store grey, and the no-price words", () => {
  for (const s of ["ebay", "amazon"]) assert.equal(buyButtonClass(s), "btn-deal");
  assert.equal(buyButtonClass("some-store"), "btn-store");
  assert.equal(DEAL_LABEL, "View deal");
  assert.deepEqual(["ebay", "amazon"].map(checkButtonLabel), ["Check on eBay", "Check on Amazon"]);
  const css = read("src/app/globals.css");
  assert.match(css, /\.btn-deal[^{]*\{[^}]*#15803d/);
  assert.match(css, /\.btn-store[^{]*\{/);
});

test("eBay, then Amazon, then the stores, even when a store is the cheapest or Amazon is", () => {
  const row = (source: string, over: Partial<RowData>): RowData => ({
    name: source, sub: null, price: "$10.00", status: "in", href: `https://example.com/${source}`, paid: true, event: { source, region: "US", placement: "table" }, ...over,
  });
  const ebay = row("ebay", { name: "eBay", pin: "ebay", price: null, status: null });
  for (const amazon of [row("amazon", { name: "Amazon", pin: "amazon", price: null, status: null }), row("amazon", { name: "Amazon", pin: "amazon", highlight: true })]) {
    const out = renderToStaticMarkup(createElement(PriceRows, { pinned: [ebay, amazon], stores: [row("shop", { name: "Shop", paid: false, highlight: !amazon.highlight })] }));
    const at = ["ebay", "amazon", "shop"].map((s) => out.indexOf(`https://example.com/${s}`));
    assert.ok(at.every((n, i) => n > 0 && (i === 0 || n > at[i - 1])), at.join());
    assert.match(out, /btn-deal[^>]*>Check on eBay /);
    assert.match(out, amazon.price ? /btn-deal[^>]*>View deal / : /btn-deal[^>]*>Check on Amazon /);
    assert.match(out, /btn-store[^>]*>View deal /);
  }
});
