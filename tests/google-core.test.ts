import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import sitemap from "../src/app/sitemap";
import { GOOGLE_FIGURES, hubRobots, NOT_FOR_GOOGLE } from "../src/lib/index-tiers";

// The owner, 31 December 2026: "lets cut down on stuff to make our SEO better - less is more".

test("Google's list is short: the first figures of the kept core, and no series or character page", () => {
  const paths = sitemap().map((e) => new URL(e.url).pathname);
  assert.ok(paths.filter((p) => p.startsWith("/figure/")).length <= GOOGLE_FIGURES);
  assert.ok(!paths.some((p) => /^\/(series|character)\/./.test(p)));
  assert.ok(paths.includes("/series") && paths.includes("/characters"), "their two index pages stay");
  assert.ok(paths.length < 220, `${paths.length} addresses`);
});

test("what is kept from Google stays open to every other engine, and IndexNow still sends it", () => {
  assert.deepEqual(NOT_FOR_GOOGLE, { index: true, follow: true, googleBot: "none" });
  assert.deepEqual(hubRobots(), { robots: NOT_FOR_GOOGLE });
  for (const k of ["series", "character"]) assert.match(readFileSync(`src/app/${k}/[slug]/page.tsx`, "utf8"), /\.\.\.hubRobots\(\)/, k);
  assert.match(readFileSync("scripts/indexnow-submit.ts", "utf8"), /liveSeries\(\)[\s\S]*liveCharacters\(\)/);
});

test("the Google-only tag never spells out noindex: Brave (Claude's search) drops a page whose <head> holds the word", () => {
  const files = ["src/lib/index-tiers.ts"];
  for (const f of files) {
    const code = readFileSync(f, "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    assert.match(code, /googleBot: "none"/, f);
    assert.doesNotMatch(code, /googleBot: \{ index: false|name="googlebot" content="noindex/, f);
  }
});
