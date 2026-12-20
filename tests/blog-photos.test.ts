import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { POSTS } from "../src/content/blog";
import { POST_LINES, postPhotos } from "../src/lib/blog-photos";

// Every guide and blog post shows a real product photo (owner, 2026-12-18), never a drawn text-only cover.

test("every post names its lines and has at least one real figure photo from today's data", () => {
  for (const p of POSTS) {
    assert.ok(POST_LINES[p.slug], `${p.slug} names no lines in lib/blog-photos.ts`);
    const photos = postPhotos(p.slug);
    assert.ok(photos.length >= 1, `${p.slug} has no photo`);
    for (const ph of photos) assert.match(ph.src, /^https:\/\//);
  }
});

test("the home page, /blog and the post page draw PostThumb, never the drawn cover", () => {
  for (const f of ["src/app/page.tsx", "src/app/blog/page.tsx", "src/app/blog/[slug]/page.tsx"]) {
    const src = fs.readFileSync(f, "utf8");
    assert.match(src, /PostThumb/, `${f} does not draw PostThumb`);
    assert.doesNotMatch(src, /p\.image\.src/, `${f} still shows the drawn cover`);
  }
  assert.match(fs.readFileSync("src/app/blog/[slug]/page.tsx", "utf8"), /images: postPhotos\(p\.slug, 1\)/);
});

test("the home guides row sits right after the figure shelves and shows on phones (owner, 2026-12-20)", () => {
  const src = fs.readFileSync("src/app/page.tsx", "utf8");
  const guides = src.indexOf('<Section title="Guides"');
  assert.ok(guides > src.indexOf("Stocked by the most stores"), "guides before the shelves");
  assert.ok(guides < src.indexOf("<EbayStrip"), "guides after the eBay strip");
  const before = src.slice(Math.max(0, guides - 600), guides);
  assert.doesNotMatch(before, /<div className="hidden sm:block">\s*$/, "guides hidden on phones");
});
