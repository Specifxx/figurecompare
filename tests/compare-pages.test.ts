// "Compare [thing] prices" landing pages (SEO, 2026-12-02): every figure from the
// site's own data only, titles/descriptions within the snippet caps, sitemap
// entries present, and no "most-searched" claim anywhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMPARE_PAGES, compareFigures, compareMetadata, loadComparePage } from "../src/lib/compare-pages";
import { figuresOfLine, getFigures } from "../src/lib/data";
import { SITE } from "../src/site";
import sitemap from "../src/app/sitemap";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("every compare page's title (with the layout suffix) fits 60 characters and its description fits 160", () => {
  for (const p of COMPARE_PAGES) {
    const { title, description } = compareMetadata(p.slug);
    const rendered = `${title} | ${SITE.name}`;
    assert.ok(rendered.length <= 60, `${p.slug}: ${rendered} (${rendered.length})`);
    assert.ok(description.length <= 160, `${p.slug}: ${description} (${description.length})`);
    assert.ok(description.includes(p.slug === "compare-figure-prices" ? "figures" : p.h1.replace("Compare ", "").replace(" prices", "")), p.slug);
  }
});

test("the counts are the site's own data: funko-pop, pop-mart, labubu and the whole catalogue", () => {
  const funko = loadComparePage("compare-funko-pop-prices");
  assert.equal(funko.stats.total, figuresOfLine("funko-pop").length);
  assert.ok(funko.stats.total >= 100, `funko-pop figures: ${funko.stats.total}`);
  assert.ok(funko.stats.stores >= 10, `funko-pop stores: ${funko.stats.stores}`);
  const popmart = loadComparePage("compare-pop-mart-prices");
  assert.equal(popmart.stats.total, figuresOfLine("pop-mart").length);
  assert.ok(popmart.stats.total > 0, "pop-mart has figures");
  const labubu = loadComparePage("compare-labubu-prices");
  assert.ok(labubu.stats.total > 0, "labubu has figures");
  assert.ok(labubu.figures.every((f) => /labubu/i.test(f.name)), "every labubu figure names Labubu");
  assert.ok(labubu.stats.total <= popmart.stats.total, "labubu is a subset of pop-mart");
  const head = loadComparePage("compare-figure-prices");
  assert.equal(head.stats.total, getFigures().length);
  assert.ok(head.stats.stores >= funko.stats.stores, "the head page covers at least the funko-pop stores");
});

test("every section's figures are in the page's own scope, and the FAQ carries the real counts", () => {
  for (const p of COMPARE_PAGES) {
    const page = loadComparePage(p.slug);
    const inScope = new Set(page.figures.map((f) => f.jan));
    for (const s of page.sections) {
      for (const f of [...s.popular, ...s.deals, ...s.dearest]) assert.ok(inScope.has(f.jan), `${p.slug}: ${f.slug} out of scope`);
    }
    const faq = page.faq.map(([, a]) => a).join(" ");
    assert.ok(faq.includes(page.stats.total.toLocaleString("en-US")), `${p.slug}: FAQ states the figure count`);
    assert.ok(faq.includes(String(page.stats.stores)), `${p.slug}: FAQ states the store count`);
    assert.ok(page.faq.length >= 4, `${p.slug}: at least 4 FAQ entries`);
  }
});

test("the sitemap lists all four compare pages", () => {
  const urls = new Set(sitemap().map((u) => u.url));
  for (const p of COMPARE_PAGES) assert.ok(urls.has(`${SITE.url}/${p.slug}`), p.slug);
});

test("no compare page claims a search ranking", () => {
  for (const f of ["src/lib/compare-pages.ts", "src/components/CompareLanding.tsx"]) {
    assert.doesNotMatch(read(f), /most-searched|most searched/i, f);
  }
  // The pages exist and render from the shared component.
  for (const p of COMPARE_PAGES) assert.match(read(`src/app/${p.slug}/page.tsx`), /CompareLanding/, p.slug);
  assert.equal(compareFigures({ kind: "labubu" }).length, loadComparePage("compare-labubu-prices").stats.total);
});
