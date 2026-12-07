// The gutter ad cards (owner, 2026-12-06): fixed beside the page from 1600px, eBay on both sides (Figure has no Amazon data),
// every link sponsored, a tiny "Ad" line, the click tag reads "side-ebay", never in the phone dock.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p: string) => fs.readFileSync(p, "utf8");

test("side rails: fixed in the gutters from 1600px, eBay only, sponsored", () => {
  const src = read("src/components/SideRails.tsx");
  assert.match(src, /^"use client";/);
  assert.match(src, /min-\[1600px\]:block/);
  assert.match(src, /fixed top-32/);
  assert.match(src, /rel="sponsored nofollow noopener"/);
  assert.match(src, /Ad · eBay/);
  const code = src.replace(/^\/\/.*$/gm, "");
  assert.doesNotMatch(code, /Sponsored/, "no Sponsored label");
  assert.doesNotMatch(code, /amazon/i, "no Amazon");
  assert.match(read("src/lib/side-rails.ts"), /side-ebay/);
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /<SideRails \/>/);
  assert.doesNotMatch(read("src/components/PhoneEbayDock.tsx"), /SideRails/, "never in the phone dock");
});
