// The committed data under data/public, read at BUILD time only: every page is
// prerendered once per release (one [deploy] build a day), so a visit is a
// static file from Vercel's CDN, never a function and never a database read.
import fs from "node:fs";
import path from "node:path";
import { LINES, REGIONS, type LineKey, type RegionCode } from "@/site";
import { STORE_BY_ID } from "@/content/stores";
import { ebayRowShown } from "./ebay";
import { lowestOrderable } from "./history";
import type { EbayData, Figure, History, Meta, Offer } from "./types";
import type { Fx } from "./fx";
import { GOOGLE_FIGURES, asksToBeIndexed, sitemapFigures } from "./index-tiers";
import { HYPE_SEEDS } from "@/content/hype-seed";
import { hypeScores, isHotScore, type HypeFile, type HypeScore } from "./hype-score";

// FIGURE_DATA_DIR points local development and tests at a fixture; production
// always reads the committed files.
const DIR = path.resolve(process.cwd(), process.env.FIGURE_DATA_DIR || "data/public");
const memo = new Map<string, unknown>();
function load<T>(file: string, fallback: T): T {
  if (memo.has(file)) return memo.get(file) as T;
  let v: T = fallback;
  try {
    v = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")) as T;
  } catch {}
  memo.set(file, v);
  return v;
}

export const getFigures = (): Figure[] => load<{ figures: Figure[] }>("figures.json", { figures: [] }).figures.filter((f) => f.offers && Object.values(f.offers).some((o) => o?.length));
export const getMeta = (): Meta | null => load<Meta | null>("meta.json", null);
/** What the import remembers about pages (data/public/pages.json): the sitemap's core figures (JANs) and the series
 *  hubs that had a page. Absent before the first import that writes it. */
export interface PageState {
  core: string[];
  series: string[];
}
export const getPageState = (): PageState | null => load<PageState | null>("pages.json", null);
export const getHistory = (): History => load<History>("history.json", {});
export const getFx = (): Fx | null => load<Fx | null>("fx.json", null);
/** eBay picks older than this are not shown (2026-12-18): since 9 Dec this site makes no eBay calls (its keyset's calls went to TCG
 *  Prices), so a pick would otherwise keep a price from early December for ever; the row falls back to the tagged eBay search. */
export const EBAY_PICK_MAX_DAYS = 14;
export function ebayPickFresh(pick: { at?: string }, now: number): boolean {
  if (!pick.at) return false;
  const t = Date.parse(pick.at.slice(0, 10));
  return Number.isFinite(t) && now - t <= EBAY_PICK_MAX_DAYS * 86_400_000;
}
// Rows from before 2026-10-31 carry no postage (the search took any seller anywhere): not shown (lib/ebay.ts ebayRowShown).
let ebayShown: EbayData | null = null;
export const getEbay = (): EbayData => {
  if (ebayShown) return ebayShown;
  const out: EbayData = {};
  for (const [jan, by] of Object.entries(load<EbayData>("ebay.json", {}))) {
    const kept = Object.fromEntries(Object.entries(by).filter(([, pick]) => ebayRowShown(pick) && ebayPickFresh(pick, Date.now())));
    if (Object.keys(kept).length) out[jan] = kept;
  }
  return (ebayShown = out);
};

export function getFigure(slug: string): Figure | undefined {
  return getFigures().find((f) => f.slug === slug);
}

export function figuresOfLine(line: LineKey): Figure[] {
  return getFigures().filter((f) => f.line === line);
}

/** Regions where this figure has at least one offer, in REGIONS order. */
export function regionsOf(f: Figure): RegionCode[] {
  return REGIONS.map((r) => r.code).filter((c) => f.offers[c]?.length);
}

export interface Best {
  region: RegionCode;
  offer: Offer;
  stores: number;
}

export function bestIn(f: Figure, region: RegionCode): Best | null {
  const offers = f.offers[region];
  const o = lowestOrderable(offers);
  return o ? { region, offer: o, stores: offers!.length } : null;
}

/** How many distinct stores carry the figure anywhere. */
export function storeCount(f: Figure): number {
  return new Set(Object.values(f.offers).flatMap((o) => (o ?? []).map((x) => x.s))).size;
}

/** The gap between the cheapest and the dearest orderable store in a region,
 *  as a share of the dearest: "save up to 31%". Only with 2+ orderable stores. */
export function spreadIn(f: Figure, region: RegionCode): number | null {
  const orderable = (f.offers[region] ?? []).filter((o) => o.st !== "out");
  if (orderable.length < 2) return null;
  const lo = Math.min(...orderable.map((o) => o.p));
  const hi = Math.max(...orderable.map((o) => o.p));
  return hi > 0 ? (hi - lo) / hi : null;
}

export const storeName = (id: string) => STORE_BY_ID[id]?.name ?? id;

/** Figures sold in a region by enough stores, best savings first: the deals list. */
export function dealsIn(region: RegionCode, limit = 48): { f: Figure; spread: number; best: Best }[] {
  const out: { f: Figure; spread: number; best: Best }[] = [];
  for (const f of getFigures()) {
    const s = spreadIn(f, region);
    const best = bestIn(f, region);
    if (s != null && s >= 0.1 && best && best.offer.st === "in") out.push({ f, spread: s, best });
  }
  return out.sort((a, b) => b.spread - a.spread).slice(0, limit);
}

export function lineCounts(): Record<LineKey, number> {
  const c = Object.fromEntries(LINES.map((l) => [l.key, 0])) as Record<LineKey, number>;
  for (const f of getFigures()) c[f.line]++;
  return c;
}

/** Newest first-seen figures (new announcements and new stock). */
export function newest(limit = 24): Figure[] {
  return getFigures().slice().sort((a, b) => b.first.localeCompare(a.first) || a.name.localeCompare(b.name)).slice(0, limit);
}

/** Figures on pre-order somewhere. */
export function preorders(): Figure[] {
  return getFigures().filter((f) => Object.values(f.offers).some((o) => o?.some((x) => x.st === "pre")));
}

/** Most-stocked figures: a stand-in for popularity until click data exists. */
export function popular(limit = 24): Figure[] {
  return getFigures().slice().sort((a, b) => storeCount(b) - storeCount(a) || a.name.localeCompare(b.name)).slice(0, limit);
}

// What is hot now (lib/hype-score.ts; DECISIONS.md "Lead with what is hot now", 2026-12-09): the shops' own best-seller lists
// (hype.json) and the dated seed, as of the build's day (the data is weekly; a seed read after the last import still counts). It orders lists
// of figures only: never a match, a price order, the cheapest or the alert feed.
let hypeMemo: Map<string, HypeScore> | null = null;
export function hypeOf(): Map<string, HypeScore> {
  if (hypeMemo) return hypeMemo;
  const day = new Date().toISOString().slice(0, 10);
  hypeMemo = hypeScores(getFigures(), load<HypeFile | null>("hype.json", null), HYPE_SEEDS, day);
  return hypeMemo;
}
export const hypePoints = (f: Figure): number => hypeOf().get(f.jan)?.points ?? 0;
export const isHot = (f: Figure): boolean => isHotScore(hypeOf().get(f.jan));

/** The hot figures someone can order in this region, hottest first, then most stores there. */
export function hotIn(region: RegionCode, limit = 8): Figure[] {
  return orderableIn(region)
    .filter(isHot)
    .sort((a, b) => hypePoints(b) - hypePoints(a) || (b.offers[region]?.length ?? 0) - (a.offers[region]?.length ?? 0) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/** Figures someone can order in this region today. */
export function orderableIn(region: RegionCode, list: Figure[] = getFigures()): Figure[] {
  return list.filter((f) => f.offers[region]?.some((o) => o.st !== "out"));
}

/** Pre-orders in a region, most stores first. */
export function preordersIn(region: RegionCode, limit = 24): Figure[] {
  return getFigures()
    .filter((f) => f.offers[region]?.some((o) => o.st === "pre"))
    .sort((a, b) => (b.offers[region]?.length ?? 0) - (a.offers[region]?.length ?? 0) || b.first.localeCompare(a.first))
    .slice(0, limit);
}

/** Most-stocked figures in a region (a stand-in for popularity). */
export function popularIn(region: RegionCode, limit = 24): Figure[] {
  return orderableIn(region)
    .sort((a, b) => (b.offers[region]?.length ?? 0) - (a.offers[region]?.length ?? 0) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/** Newest figures orderable in a region. */
export function newestIn(region: RegionCode, limit = 24): Figure[] {
  return orderableIn(region)
    .sort((a, b) => b.first.localeCompare(a.first) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/** Stores with at least one listed figure, per region. */
export function activeStores(): Record<string, number> {
  const c: Record<string, number> = {};
  for (const f of getFigures()) for (const o of Object.values(f.offers)) for (const x of o ?? []) c[x.s] = (c[x.s] ?? 0) + 1;
  return c;
}

// Front-page featuring favours the dearer figures (owner, 2026-11-12: a bigger
// ticket pays a bigger commission). The floor is each region's MEDIAN lowest
// orderable price, so it follows the real data and stays in the region's own
// currency; cheaper figures stay listed, searchable and on /deals, /new and
// the line hubs, they are just not on the home page.
const floorMemo = new Map<string, number>();
export function featureFloor(region: RegionCode): number {
  const hit = floorMemo.get(region);
  if (hit != null) return hit;
  const prices: number[] = [];
  for (const f of getFigures()) {
    const b = bestIn(f, region);
    if (b) prices.push(b.offer.p);
  }
  prices.sort((a, b) => a - b);
  const v = prices.length ? prices[Math.floor(prices.length / 2)] : 0;
  floorMemo.set(region, v);
  return v;
}

const lowestIn = (f: Figure, region: RegionCode) => bestIn(f, region)?.offer.p ?? 0;

/** Keep the figures at or above the region's floor, dearest first among equals of the base order.
 *  Falls back to the unfiltered list when fewer than `min` qualify so a thin region is never empty. */
function pricier(region: RegionCode, list: Figure[], limit: number, min = 4): Figure[] {
  const floor = featureFloor(region);
  const kept = list.filter((f) => lowestIn(f, region) >= floor);
  return (kept.length >= min ? kept : list).slice(0, limit);
}

/** Home page "biggest savings": the 10%+ deals on figures at or above the floor, biggest money saved first. */
export function featuredDealsIn(region: RegionCode, limit = 8): Figure[] {
  const floor = featureFloor(region);
  const all = dealsIn(region, 10_000);
  const kept = all.filter((d) => d.best.offer.p >= floor);
  const pool = kept.length >= 4 ? kept : all;
  const saved = (d: { f: Figure; spread: number; best: Best }) => d.best.offer.p * (d.spread / (1 - d.spread));
  return pool.slice().sort((a, b) => saved(b) - saved(a)).slice(0, limit).map((d) => d.f);
}

export function featuredPreordersIn(region: RegionCode, limit = 8): Figure[] {
  return pricier(region, preordersIn(region, 10_000), limit);
}
export function featuredPopularIn(region: RegionCode, limit = 8): Figure[] {
  return pricier(region, popularIn(region, 10_000), limit);
}
export function featuredNewestIn(region: RegionCode, limit = 8): Figure[] {
  return pricier(region, newestIn(region, 10_000), limit);
}

/** The home page's eBay strip: the most-stocked figures among the dearer half in any region. */
export function featuredPopular(limit = 30): Figure[] {
  const ok = (f: Figure) => REGIONS.some((r) => { const p = lowestIn(f, r.code); return p > 0 && p >= featureFloor(r.code); });
  const list = popular(10_000);
  const kept = list.filter(ok);
  return (kept.length >= 10 ? kept : list).slice(0, limit);
}

// The figure pages that ask to be indexed (lib/index-tiers.ts asksToBeIndexed): the sitemap's core plus the slugs Search
// Console shows people finding, which the daily import writes to search-demand.json.
let indexCore: { core: Set<string>; google: Set<string>; demand: Set<string> } | null = null;
function indexSets() {
  if (!indexCore) {
    const demand = load<string[]>("search-demand.json", []);
    const core = sitemapFigures(getFigures(), getPageState()?.core).map((x) => x.jan);
    indexCore = { core: new Set(core), google: new Set(core.slice(0, GOOGLE_FIGURES)), demand: new Set(Array.isArray(demand) ? demand : []) };
  }
  return indexCore;
}
export function figureIndexed(f: Figure): boolean {
  const { core, demand } = indexSets();
  return asksToBeIndexed(f, core, demand);
}
/** Of those, the ones Google is asked to read (GOOGLE_FIGURES, lib/index-tiers.ts, 2026-12-31). */
export function figureForGoogle(f: Figure): boolean {
  const { google, demand } = indexSets();
  return asksToBeIndexed(f, google, demand);
}
