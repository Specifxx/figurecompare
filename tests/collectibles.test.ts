// Funko Pop and Pop Mart (the 2026-12-01 pivot): a listing is a Funko or Pop Mart product by its title or its vendor, and is
// matched ONLY by the UPC/EAN the store prints. Every title is a real store title shape.
import { test } from "node:test";
import assert from "node:assert/strict";
import { isProductGtin, janOf } from "@/lib/jan";
import { lineOf, numberOf, readTitle, tidyName } from "@/lib/title";
import { listingFromProduct, type ShopifyProduct } from "@/lib/import/shopify";
import type { Store } from "@/content/stores";

const store: Store = { id: "t", name: "T", region: "US", base: "https://t.example", platform: "shopify" };
const product = (title: string, vendor: string, barcode: string | null, extra: Partial<ShopifyProduct> = {}): ShopifyProduct => ({
  id: 1, title, handle: "h", vendor, tags: [], variants: [{ id: 2, title: "Default Title", price: "14.99", available: true, barcode, sku: null }], ...extra,
});

test("lines: Funko, Pop Mart and the older figure lines never swallow each other", () => {
  assert.equal(lineOf("Funko Pop! Animation: Naruto Shippuden - Naruto Uzumaki #71"), "funko-pop");
  assert.equal(lineOf("Pop! Movies: Star Wars - Darth Vader #01"), "funko-pop");
  assert.equal(lineOf("POP MART Labubu The Monsters Exciting Macaron Vinyl Face Blind Box"), "pop-mart");
  assert.equal(lineOf("Skullpanda The Warmth Series Blind Box"), "pop-mart");
  assert.equal(lineOf("Good Smile Company POP UP PARADE Frieren"), "pop-up-parade");
  assert.equal(lineOf("Nendoroid Frieren"), "nendoroid");
  assert.equal(lineOf("Pop Mart Dimoo"), "pop-mart");
  assert.equal(lineOf("Baby Yoda plush"), null);
  // the vendor decides when the title carries no brand
  assert.equal(lineOf("Animation: Naruto - Naruto Uzumaki #71 Pop", "Funko"), "funko-pop");
  assert.equal(lineOf("The Monsters Big Into Energy Series", "POP MART"), "pop-mart");
  assert.equal(lineOf("Spider-Man Pop Culture Poster", ""), null);
});

test("Funko and Pop Mart refusals: what is not one figure", () => {
  const no = (t: string, why: string) => assert.deepEqual(readTitle(t), { refused: why }, t);
  no("Funko Pocket Pop! Keychain: Marvel - Iron Man", "accessory");
  no("Funko Pop! Tee: Marvel - Spider-Man (L)", "accessory");
  no("Funko Pop! Protector 4 inch Case 10 Pack", "accessory");
  no("Funko Pop Bitty Pop 4 Pack Harry Potter", "accessory");
  no("Funko Pop! Marvel Loose Spider-Man", "pre-owned");
  no("Funko Pop! Star Wars Darth Vader (Box Damage)", "damaged");
  no("Funko Pop! Marvel 3 Pack Bundle", "bundle");
  no("Labubu Whole Set of 12 Blind Boxes", "bundle");
  no("Funko Pop! Lucky Bag", "lucky-bag");
  no("POP MART Labubu Plush Pendant Blind Bag Charm", "accessory");
  no("Pop Mart 100% Assemblable Lighted Display Container", "accessory");
  // a blind box IS the Pop Mart product
  assert.ok(!("refused" in readTitle("POP MART Labubu The Monsters Exciting Macaron Vinyl Face Blind Box")));
  assert.ok(!("refused" in readTitle("Pop Mart Crybaby Sad Club Series Blind Box (Random)")));
});

test("Funko's own number and a tidy name", () => {
  assert.equal(numberOf("Funko Pop! Animation: Naruto - Naruto Uzumaki #71", "funko-pop"), "71");
  assert.equal(numberOf("Funko Pop! Disney: Mickey Mouse", "funko-pop"), null);
  assert.equal(tidyName("Funko Pop! Animation: Naruto - Naruto Uzumaki #71", "funko-pop", "71"), "Funko Pop! Animation: Naruto - Naruto Uzumaki");
  assert.equal(tidyName("POP MART Labubu The Monsters Exciting Macaron", "pop-mart", null), "Pop Mart Labubu The Monsters Exciting Macaron");
});

test("the barcode: any retail UPC/EAN for these two lines, a Japanese JAN for the figure lines", () => {
  assert.equal(janOf({ barcode: "889698000079", line: "funko-pop" }), "0889698000079"); // UPC-A padded to 13
  assert.equal(janOf({ barcode: "6941741300018", line: "pop-mart" }), "6941741300018");
  assert.equal(janOf({ sku: "6941741300018", line: "pop-mart" }), "6941741300018");
  assert.equal(janOf({ barcode: "0889698000086", line: "funko-pop" }), "0889698000086");
  assert.equal(janOf({ barcode: "0889698000078", line: "funko-pop" }), null, "a wrong check digit");
  assert.equal(janOf({ barcode: "9781234567897", line: "funko-pop" }), null, "an ISBN is no product");
  assert.equal(janOf({ barcode: "2000000123454", line: "funko-pop" }), null, "a store's own code");
  assert.equal(janOf({ barcode: "6941741300018", line: "nendoroid" }), null, "a Chinese EAN is no Nendoroid");
  assert.equal(janOf({ barcode: "4580590174528", line: "nendoroid" }), "4580590174528");
  assert.equal(isProductGtin("0889698000079"), true);
});

test("a Shopify product: Funko by title, Pop Mart by vendor; no barcode, no listing", () => {
  const a = listingFromProduct(store, product("Funko Pop! Animation: One Piece - Luffy #98", "Funko", "889698000079"));
  assert.ok("jan" in a && a.jan === "0889698000079" && a.cents === 1499);
  const b = listingFromProduct(store, product("Big Into Energy Series Vinyl Face Blind Box", "POP MART", "6941741300018"));
  assert.ok("jan" in b && b.jan === "6941741300018" && /^POP MART /.test(b.title) && !("refused" in readTitle(b.title)));
  assert.deepEqual(listingFromProduct(store, product("Funko Pop! Marvel Iron Man #01", "Funko", null)), { noJan: true });
  assert.deepEqual(listingFromProduct(store, product("Funko Pop! Marvel Iron Man #01", "Funko", "12345")), { noJan: true });
});
