// FigureCompare's share of the network's Amazon Creators API allowance (owner, 2026-12-09, decision card: "Yes, small US share").
// Before it the share was 0 (owner, 2026-11-19, DECISIONS.md "Amazon API allowance"). Funko Pop and Pop Mart only, the US only:
// Amazon is where most Pops are bought, and the figure lines stay as they were. Environment variables can only LOWER these.
import type { LineKey, RegionCode } from "@/site";

/** The lines whose products are searched on Amazon and priced at build. */
export const AMAZON_LINES: ReadonlySet<LineKey> = new Set<LineKey>(["funko-pop", "pop-mart"]);

/** searchItems calls a run of the import (owner, 2026-12-29: each site's share of the network's Amazon calls is its share of buy clicks): new
 *  products and misses due again after 30 days. */
export const SEARCH_CALLS: Partial<Record<RegionCode, number>> = { US: 10 };

/** getItems calls at each build (ten ASINs a call). */
export const BUILD_CALLS: Partial<Record<RegionCode, number>> = { US: 15 };

/** The share for a region, never above the table; an environment value may only lower it. */
export function share(table: Partial<Record<RegionCode, number>>, code: RegionCode, env: string | undefined): number {
  const max = table[code] ?? 0;
  const n = env == null || env === "" ? max : Number(env);
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : max;
}
