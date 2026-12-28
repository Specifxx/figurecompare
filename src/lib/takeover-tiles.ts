// The takeover pop-up's tiles (components/SiteTakeover.tsx; owner, 2026-12-18: FigureCompare back on the Dex engine's look, "boxes
// and cases first", which on a figure site is the boxed lines: Funko Pop and Pop Mart blind boxes). Built at the weekly build as one
// static JSON per region (app/takeover/[region]), fetched only when the pop-up is due. eBay only (no
// TCGplayer for figures, never Amazon in a pop-up).
//
//   • Order: the top BOX_SLOTS Funko Pop and Pop Mart figures first, then the rest (Nendoroid, figma, POP UP PARADE), each in
//     the home page's demand order (lib/home-demand.ts), orderable at a store in the region, with a store photo.
//   • Each tile is a tagged eBay search for that figure (new, Buy It Now, cheapest first), customid figure-<region>-takeover-ebay-<jan>.
//     No price: this site has no eBay keyset since 9 Dec (its calls went to TCG Prices), so it shows no eBay price it did not read.
import { ebaySearchUrl, subId } from "./affiliate";
import { orderableIn } from "./data";
import { rankFigures } from "./home-demand";
import type { RegionCode } from "@/site";
import type { Figure } from "./types";

export interface TakeoverTile {
  key: string;
  href: string;
  image: string | null;
  name: string;
  price?: string | null;
}

/** The boxed lines that lead the pop-up. */
export const BOX_LINES: readonly string[] = ["funko-pop", "pop-mart"];
/** How many of the first tiles go to the boxed lines before the others get a turn. */
export const BOX_SLOTS = 5;

/** The list feeds the top shelf and the "Suggested for you" panel (components/MoreAds.tsx), so it is longer than one row. */
export const POOL = 24;

/** Boxed lines first (up to BOX_SLOTS), then the rest, then the remaining boxed ones; each in the order given. Pure. */
export function takeoverOrder<T extends { line: string }>(ranked: readonly T[]): T[] {
  const boxes = ranked.filter((f) => BOX_LINES.includes(f.line));
  const rest = ranked.filter((f) => !BOX_LINES.includes(f.line));
  return [...boxes.slice(0, BOX_SLOTS), ...rest, ...boxes.slice(BOX_SLOTS)];
}

export function takeoverTilesFor(region: RegionCode): TakeoverTile[] {
  const out: TakeoverTile[] = [];
  const list: Figure[] = orderableIn(region).filter((f) => !!f.img);
  for (const f of takeoverOrder(rankFigures(list, region))) {
    const href = ebaySearchUrl(f.name, region, subId(region, "takeover-ebay", f.jan));
    if (!href) continue;
    out.push({ key: f.jan, href, image: f.img, name: f.name });
    if (out.length >= POOL) break;
  }
  return out;
}

/** The region's JSON (app/takeover/[region]): its tiles and its tagged "Shop all" eBay search. */
export function takeoverFor(region: RegionCode): { tiles: TakeoverTile[]; all: string | null } {
  return { tiles: takeoverTilesFor(region), all: ebaySearchUrl("Funko Pop", region, subId(region, "takeover-ebay-all")) };
}
