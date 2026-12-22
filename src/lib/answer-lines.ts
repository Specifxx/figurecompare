// The first line under the heading of the home, line, compare, deals and seasonal sale pages (AI answers, 2026-12-22): a real
// price, the store, the country and the day of our last check. Free ChatGPT answers from a page's title and about its first 200
// characters, which held no price and no date. Store prices only: eBay and Amazon are never the store, and a yen price is never
// converted here. The figure is the most wanted one, never the lowest number on the page.
import { REGION_BY_CODE, type RegionCode } from "@/site";
import { spreadIn, storeName } from "./data";
import { money, niceDate } from "./format";
import type { Figure, Offer } from "./types";

/** The next store asks at most a fifth more; a price far under every other store's is the likeliest to be wrong. */
const BACKED_UP = 1.2;

/** The cheapest store in a region with the figure in this state ("in" stock, or on "pre"-order), with a second one near its price; null otherwise. */
export function backedBest(f: Figure, region: RegionCode, st: "in" | "pre" = "in"): Offer | null {
  const open = (f.offers[region] ?? []).filter((o) => o.st !== "out").sort((a, b) => a.p - b.p);
  const next = open.find((o) => o.s !== open[0]?.s);
  return open[0]?.st === st && next && next.p <= open[0].p * BACKED_UP ? open[0] : null;
}

/** "Cheapest <figure> in the US on 22 December 2026: US$11.99 at <store>." `list` is most wanted first. */
export function wantedLine(list: readonly Figure[], region: RegionCode, checkedAt: string | undefined): string | null {
  if (!checkedAt) return null;
  for (const f of list) {
    const best = backedBest(f, region);
    if (best) return `Cheapest ${f.name} ${REGION_BY_CODE[region].phrase} on ${niceDate(checkedAt)}: ${money(best.p, region)} at ${storeName(best.s)}.`;
  }
  return null;
}

/** "Cheapest pre-order for <figure> in the US on 22 December 2026: US$59.99 at <store>." */
export function preorderLine(list: readonly Figure[], region: RegionCode, checkedAt: string | undefined): string | null {
  if (!checkedAt) return null;
  for (const f of list) {
    const best = backedBest(f, region, "pre");
    if (best) return `Cheapest pre-order for ${f.name} ${REGION_BY_CODE[region].phrase} on ${niceDate(checkedAt)}: ${money(best.p, region)} at ${storeName(best.s)}.`;
  }
  return null;
}

/** "Top deals in the US on 22 December 2026: <figure>, US$8.99 at <store>, 31% under the dearest store; <the next one>." */
export function dealsLine(deals: readonly Figure[], region: RegionCode, checkedAt: string | undefined, max = 2): string | null {
  if (!checkedAt) return null;
  const said = deals
    .flatMap((f) => {
      const best = backedBest(f, region);
      return best ? [`${f.name}, ${money(best.p, region)} at ${storeName(best.s)}, ${Math.round(100 * (spreadIn(f, region) ?? 0))}% under the dearest store`] : [];
    })
    .slice(0, max);
  return said.length ? `Top deal${said.length > 1 ? "s" : ""} ${REGION_BY_CODE[region].phrase} on ${niceDate(checkedAt)}: ${said.join("; ")}.` : null;
}
