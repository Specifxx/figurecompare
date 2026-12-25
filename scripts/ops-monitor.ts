// Runs in GitHub Actions every three hours (ops-monitor.yml), so it works when
// the site or the deploy is what broke. A failing check fails the run, and
// GitHub emails the owner. Add a check here for every new scheduled job, API
// or limit (family rule: the owner is not watching).
import fs from "node:fs";
import path from "node:path";
import { STORES } from "@/content/stores";
import type { Meta } from "@/lib/types";
import { readAsinStatus, type AsinStatus } from "@/lib/amazon-asins";
import { HYPE_SEEDS } from "@/content/hype-seed";
import { seedLive, HYPE_LIST_DAYS, type HypeFile, type HypeSeed } from "@/lib/hype-score";
import type { RegionCode } from "@/site";

type Status = "ok" | "warn" | "fail";
type Result = { name: string; status: Status; detail: string };
const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const DATA = path.join(process.cwd(), "data/public");

/** What is hot now (lib/hype-score.ts): the shops' best-seller lists the weekly import reads, and the dated seed. Amber at worst:
 *  without either the home page loses its "Hot right now" shelf and the line hubs fall back to their stocking order. */
export function judgeHype(file: HypeFile | null, seeds: readonly Pick<HypeSeed, "seen">[], day: string): Omit<Result, "name"> {
  const fresh = Object.values(file?.lists ?? {}).filter((l) => {
    const d = (Date.parse(day) - Date.parse(l.at)) / 86_400_000;
    return d >= -1 && d <= HYPE_LIST_DAYS;
  }).length;
  const live = seeds.filter((s) => seedLive(s, day)).length;
  const detail = `${fresh} stores' best-seller lists in use, ${live} live seeds`;
  if (fresh) return { status: "ok", detail };
  if (live) return { status: "warn", detail: `${detail}: the import read no best-seller list (its log lines start "hype:"); the seed alone decides what is hot` };
  return { status: "warn", detail: "no best-seller list and no live seed: nothing is marked hot. Refresh src/content/hype-seed.ts and read the import's hype lines" };
}

async function check(name: string, fn: () => Promise<Omit<Result, "name">> | Omit<Result, "name">): Promise<Result> {
  try {
    return { name, ...(await fn()) };
  } catch (e) {
    return { name, status: "fail", detail: (e as Error).message };
  }
}

async function get(p: string) {
  const r = await fetch(`${site}${p}`, { signal: AbortSignal.timeout(20000), headers: { "User-Agent": "FigureCompare ops monitor" } });
  return r;
}

/** The import runs daily again since 2026-12-18 (owner: FigureCompare unpaused for a 4-week trial on the Dex look), so every
 *  age check allows a day and six hours before amber and two days and six hours before red. */
const IDLE_OK_H = 30;
const IDLE_RED_H = 54;

/** The Gold and Diamond tools' files (lib/gold-file.ts, 2026-12-25): people pay for them, so files that stopped being written are red. */
export function judgeGold(us: { through: string; rows: unknown[] } | null, now = Date.now()): Omit<Result, "name"> {
  if (!us) return { status: "fail", detail: "No US file: the Premium tool files step of import.yml is failing." };
  const days = (now - Date.parse(us.through)) / 86_400_000;
  return { status: days > 4 ? "fail" : days > 2.5 ? "warn" : "ok", detail: `${us.rows.length} US rows, ${us.through}.` };
}

export function judgeFreshness(updatedAt: string, now = Date.now()): Omit<Result, "name"> {
  const h = (now - Date.parse(updatedAt)) / 3_600_000;
  if (h < IDLE_OK_H) return { status: "ok", detail: `${h.toFixed(1)}h old` };
  return { status: h < IDLE_RED_H ? "warn" : "fail", detail: `prices are ${h.toFixed(0)}h old: check the Import prices workflow (daily)` };
}

/** The fewest products a healthy read of these stores sees. */
export const MIN_SEEN: Record<string, number> = { hlj: 1000 };

export function judgeStores(meta: Meta, total: number): Omit<Result, "name"> {
  const bad = Object.entries(meta.stores).filter(([, s]) => !s.ok);
  // A store whose figure collections came back empty: its collection moved or
  // was renamed. (A store reading products but none of our lines is normal.)
  const empty = Object.entries(meta.stores).filter(([, s]) => s.ok && s.listings === 0);
  // A store that should see thousands of products and saw a handful: its paging broke (HobbyLink Japan read the
  // same first page for a week until 2026-11-13, and nothing noticed).
  const thin = Object.entries(meta.stores).filter(([k, s]) => s.ok && s.listings > 0 && s.listings < (MIN_SEEN[k] ?? 0));
  if (!bad.length && !empty.length && !thin.length) return { status: "ok", detail: `${total} stores read` };
  const detail = [
    ...bad.map(([k, s]) => `${k}: ${s.error}`),
    ...empty.map(([k]) => `${k}: figure collection empty`),
    ...thin.map(([k, s]) => `${k}: only ${s.listings} products seen (expected ${MIN_SEEN[k]}+): its paging may have changed`),
  ].join("; ");
  return { status: bad.length > total / 3 ? "fail" : "warn", detail };
}

/** Amazon's ASIN finder (scripts/amazon-asins.ts) per store. Never red: without access the rows keep their
 *  tagged search links. "refused" is Amazon's 10-sales gate and is expected for weeks, so it stays green with
 *  its reason; only a finder that stopped reporting for two days is amber. */
export function judgeAmazon(statuses: Partial<Record<RegionCode, AsinStatus | null>>, now = Date.now()): Omit<Result, "name"> {
  const rows = Object.entries(statuses) as [RegionCode, AsinStatus | null][];
  const seen = rows.filter(([, s]) => s);
  if (!seen.length) return { status: "ok", detail: "no Amazon ASIN run recorded yet: the Amazon rows are tagged searches" };
  const stale = seen.filter(([, s]) => (now - Date.parse(s!.at)) / 3_600_000 > 54).map(([r]) => r);
  const parts = seen.map(([r, s]) =>
    s!.state === "ok" ? `${r} ${s!.known ?? 0} ASINs (${s!.waiting ?? 0} waiting)` : s!.state === "refused" ? `${r} waiting for Amazon API access` : `${r} no credential`,
  );
  if (stale.length) return { status: "warn", detail: `Amazon ASIN finder last ran over two days ago for ${stale.join(", ")}: check the Import prices workflow. ${parts.join("; ")}` };
  return { status: "ok", detail: parts.join("; ") };
}

async function main() {
  if (!fs.existsSync(path.join(DATA, "meta.json"))) {
    // Before the first import there is nothing to judge; a setup step, not an incident.
    console.log("WARN Daily price import: no import has run yet (data/public/meta.json not set)");
    return;
  }
  const meta = JSON.parse(fs.readFileSync(path.join(DATA, "meta.json"), "utf8")) as Meta;
  const size = fs.statSync(path.join(DATA, "figures.json")).size;
  const results = await Promise.all([
    check("Live site", async () => {
      if (!site) return { status: "warn", detail: "SITE_URL repository variable not set: live checks skipped" };
      const r = await get("/");
      return r.ok ? { status: "ok", detail: `HTTP ${r.status}` } : { status: "fail", detail: `HTTP ${r.status}` };
    }),
    check("Search index", async () => {
      if (!site) return { status: "warn", detail: "SITE_URL not set" };
      const r = await get("/search-index.json");
      if (!r.ok) return { status: "fail", detail: `HTTP ${r.status}` };
      const n = ((await r.json()) as unknown[]).length;
      return n >= meta.figures * 0.5 ? { status: "ok", detail: `${n} figures live` } : { status: "warn", detail: `live site has ${n} figures, data has ${meta.figures}: is the daily release deploying?` };
    }),
    check("Daily price import", () => judgeFreshness(meta.updatedAt)),
    check("Store imports", () => judgeStores(meta, STORES.length)),
    check("Catalogue", () => (meta.figures > 0 ? { status: "ok", detail: `${meta.figures} figures` } : { status: "fail", detail: "no figures in data/public/figures.json" })),
    check("Data size", () =>
      size < 12e6 ? { status: "ok", detail: `${(size / 1e6).toFixed(1)} MB` } : { status: "warn", detail: `figures.json is ${(size / 1e6).toFixed(1)} MB: builds slow down; raise minStoresPerRegion or trim` },
    ),
    // The Compare Empire family feed (DECISIONS.md "Sites that grow each other"): only ever amber, the sisters just show less.
    check("Family feed (sister sites)", () => {
      const f = path.join(process.cwd(), "data/family/family-feed.json");
      if (!fs.existsSync(f)) return { status: "warn", detail: "data/family/family-feed.json not written yet" };
      const age = (Date.now() - Date.parse((JSON.parse(fs.readFileSync(f, "utf8")) as { generatedAt: string }).generatedAt)) / 3_600_000;
      return age > IDLE_OK_H ? { status: "warn", detail: `written ${age.toFixed(0)}h ago: read the Family feed step of import.yml` } : { status: "ok", detail: `${age.toFixed(1)}h old` };
    }),
    // Yen rates for the Japan table (lib/fx.ts): stale rates only drop the conversion, so amber at worst.
    check("Yen exchange rates", () => {
      const f = path.join(DATA, "fx.json");
      if (!fs.existsSync(f)) return { status: "warn", detail: "data/public/fx.json not written yet: Japan prices show in yen only" };
      const fx = JSON.parse(fs.readFileSync(f, "utf8")) as { at: string; date: string };
      const age = (Date.now() - Date.parse(fx.at)) / 86_400_000;
      return age > 8 ? { status: "warn", detail: `rates fetched ${age.toFixed(1)} days ago (ECB ${fx.date}); after 7 the Japan table falls back to yen` } : { status: "ok", detail: `ECB ${fx.date}` };
    }),
    check("Hype lists", () => {
      const f = path.join(DATA, "hype.json");
      return judgeHype(fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as HypeFile) : null, HYPE_SEEDS, new Date().toISOString().slice(0, 10));
    }),
    check("Premium tool files", () => {
      const f = path.join(process.cwd(), "data/gold/gold-US.json");
      return judgeGold(fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null);
    }),
    check("Amazon ASINs", () => judgeAmazon(Object.fromEntries((["US", "UK", "CA", "EU", "AU"] as RegionCode[]).map((r) => [r, readAsinStatus(r)])))),
    check("eBay listings", () => {
      // Off on purpose since 2026-12-09: this site's keyset (API4) now serves TCG Prices and WargameCompare; the import skips eBay
      // unless the repository variable FIGURE_EBAY is "on", which needs the owner (a share of that keyset).
      if (process.env.FIGURE_EBAY !== "on") return { status: "ok", detail: "off: the keyset's calls are TCG Prices' and WargameCompare's (FIGURE_EBAY not on)" };
      if (!process.env.EBAY_CLIENT_ID) return { status: "warn", detail: "EBAY_CLIENT_ID not set in GitHub secrets: no eBay listings yet" };
      if (!meta.ebay) return { status: "warn", detail: "no eBay run recorded yet" };
      const age = (Date.now() - Date.parse(meta.ebay.at)) / 3_600_000;
      if (age > IDLE_OK_H) return { status: "warn", detail: `last eBay run ${age.toFixed(0)}h ago` };
      return { status: "ok", detail: `${meta.ebay.calls}/${meta.ebay.budget} calls on ${meta.ebay.day}` };
    }),
  ]);
  for (const r of results) console.log(`${r.status.toUpperCase().padEnd(4)} ${r.name}: ${r.detail}`);
  // Empire HQ's copy (riftcompare.com/admin/hq and the one Monday report; owner, 2026-11-02): the
  // workflow publishes it on the public `ops-status` branch. Status and our own sentences only.
  const overall = results.some((r) => r.status === "fail") ? "fail" : results.some((r) => r.status === "warn") ? "warn" : "ok";
  fs.writeFileSync(process.env.OPS_STATUS_FILE || "ops-status.json", JSON.stringify({ v: 1, site: "figurecompare.com", at: new Date().toISOString(), overall, checks: results }, null, 1) + "\n");
  // Only red fails the run (GitHub's failed-run email is the alert); amber waits for HQ and Monday.
  const bad = results.filter((r) => r.status === "fail");
  if (bad.length) {
    console.error(`\n${bad.length} check(s) failed: ${bad.map((r) => r.name).join(", ")}`);
    process.exit(1);
  }
}

if (process.argv[1]?.endsWith("ops-monitor.ts")) main();
