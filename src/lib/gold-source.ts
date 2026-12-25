// What the Gold tools read on THIS site (lib/gold-file.ts): the listed figures, each store's row today, and how a figure is
// linked. Independent stores only (eBay and Amazon live in other files), in the region's own currency: the Japan stores' yen
// prices are left out, since a yen price is never a region's own. Server-only.
import { LINE_BY_KEY, type RegionCode } from "@/site";
import { STORE_BY_ID } from "@/content/stores";
import { getFigures } from "./data";
import type { GoldProduct } from "./gold-file";
import { ACTIVE_REGIONS } from "./regions";

export type GoldMarket = RegionCode;
export interface GoldOffer {
  source: string;
  market: GoldMarket;
  cents: number;
  inStock: boolean;
}
const REGIONS = ACTIVE_REGIONS.filter((r) => r.code !== "JP");
export const GOLD_MARKETS: readonly GoldMarket[] = REGIONS.map((r) => r.code);
export const GOLD_CURRENCY = Object.fromEntries(REGIONS.map((r) => [r.code, r.currency])) as Record<GoldMarket, string>;
/** A keyring or a blind-box part is not what the tools are for. */
export const GOLD_KIND_MIN = 700;
const slugOf = new Map<string, string>();
export const GOLD_HREF = (id: string) => `/figure/${slugOf.get(id) ?? id}`;
export const goldStoreName = (key: string) => STORE_BY_ID[key]?.name ?? key;

export function goldProducts(): GoldProduct[] {
  return getFigures().map((f) => {
    slugOf.set(f.jan, f.slug);
    return {
      id: f.jan,
      name: f.name,
      image: f.img,
      set: LINE_BY_KEY[f.line]?.name ?? null,
      offers: GOLD_MARKETS.flatMap((m) => (f.offers[m] ?? []).filter((o) => STORE_BY_ID[o.s]).map((o) => ({ source: o.s, market: m, cents: o.p, inStock: o.st === "in" }))),
    };
  });
}
