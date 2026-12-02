// Owner, 2026-12-02 (DexCompare mobile review, BUG-02): the Amazon row uses the same button as every other row —
// no amber button of its own. The quick view carries a real "See full page" button.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("the Amazon row uses the same button style as the other rows, never its own amber", () => {
  const rows = read("src/components/PriceRows.tsx");
  assert.doesNotMatch(rows, /btn-amazon/);
  assert.match(rows, /highlight \? "bg-buy text-white" : "border border-line bg-card/);
});

test("the quick view's full-page link is a 44px button naming price history and details", () => {
  const qv = read("src/components/QuickView.tsx");
  const m = /<Link[^>]*data-qv-full-page[^>]*>([\s\S]*?)<\/Link>/.exec(qv);
  assert.ok(m, "the See full page button exists");
  assert.match(m[0], /min-h-\[44px\]/);
  assert.match(m[1], /See full page: price history and details/);
});
