// What FigureCompare lists (the low-traction cull, owner 2026-11-07: "any products that are not trendy, or very low traction or
// conversion, we probably want to get rid of", as Compare Empire's focus cull did). DECISIONS.md, 2026-11-07.
//
// The merge (lib/merge.ts) gives a figure a page when two stores in a region (a local store and a Japan store count together)
// list it, sold out or not. On 2026-11-07 that was 4,663 figures, 27,376 of 46,610 offers sold out; Search Console (56 days) put 2
// figure pages over a click or 10 impressions. A figure is listed when the same rule holds counting only stores that can sell it
// today (in stock or on pre-order), or when Search Console shows people finding its page. ≈4,660 → 2,880.
//
// Applied by scripts/import.ts after the merge, so figures.json, every prerendered page, search, the sitemap and the eBay pass see
// only listed figures; history.json keeps every figure, and slugs are kept forever, so a figure that qualifies again returns at the
// same URL with its chart. The site is fully static (no function to redirect from), so a culled figure's page is simply gone (404).
// PURE (tests/focus.test.ts).
import type { LineKey } from "@/site";
import type { Figure } from "./types";

export const DEMAND_MIN_IMPRESSIONS = 10;

/** Figure slugs with real search demand, from the `demand` branch's gsc-pages.json (paths like /figure/<slug>). */
export function demandSlugs(pages: Record<string, number[]>): Set<string> {
  const out = new Set<string>();
  for (const [path, [clicks = 0, impressions = 0]] of Object.entries(pages)) {
    const m = /^\/figure\/([^/]+)$/.exec(path);
    if (m && (clicks > 0 || impressions >= DEMAND_MIN_IMPRESSIONS)) out.add(decodeURIComponent(m[1]));
  }
  return out;
}

/** Two stores that can sell it today in one region, a Japan store counting with any local region's. */
export function sellableCompared(f: Pick<Figure, "offers">, min = 2): boolean {
  const live = (r: string) => new Set((f.offers[r as keyof Figure["offers"]] ?? []).filter((o) => o.st !== "out").map((o) => o.s)).size;
  const jp = live("JP");
  return Object.keys(f.offers).some((r) => r !== "JP" && live(r) + jp >= min);
}

/** Funko and Pop Mart are catalogued, not copied (owner pivot, 2026-12-01: "the top few hundred in-demand products"): a line in
 *  this table lists at most that many products. The older figure lines keep the two-store rule alone. */
export const LINE_CAPS: Partial<Record<LineKey, number>> = { "funko-pop": 400, "pop-mart": 300 };
/** A product listed yesterday stays while it still qualifies and ranks inside cap × this, so the list does not churn. */
export const CAP_SLACK = 1.25;

const liveStores = (f: Pick<Figure, "offers">): number =>
  Object.values(f.offers).reduce((n, o) => n + new Set((o ?? []).filter((x) => x.st !== "out").map((x) => x.s)).size, 0);

/**
 * The listed catalogue. Every figure needs two stores that can sell it today, or search demand. For a capped line the
 * qualifying figures are then ranked by demand (Search Console, then the buy-click list `hot`) and by how many stores stock them
 * today (stores stock what sells), and the top `cap` are kept; yesterday's listed products stay while they rank inside
 * cap × CAP_SLACK. PURE (tests/focus.test.ts).
 */
export function focusCatalog<T extends Pick<Figure, "slug" | "offers"> & { line?: LineKey; jan?: string }>(
  figures: readonly T[],
  demand: ReadonlySet<string>,
  prevListed: ReadonlySet<string> = new Set(),
  hot: ReadonlySet<string> = new Set(),
  caps: Partial<Record<LineKey, number>> = LINE_CAPS,
): T[] {
  const ok = figures.filter((f) => demand.has(f.slug) || sellableCompared(f));
  const keep = new Set<T>();
  const capped = new Map<LineKey, T[]>();
  for (const f of ok) {
    if (f.line && caps[f.line] != null) (capped.get(f.line) ?? capped.set(f.line, []).get(f.line)!).push(f);
    else keep.add(f);
  }
  for (const [line, list] of capped) {
    const cap = caps[line]!;
    const score = (f: T) => (demand.has(f.slug) ? 2e6 : 0) + (hot.has(f.slug) ? 1e6 : 0) + liveStores(f);
    const ranked = list.slice().sort((a, b) => score(b) - score(a) || a.slug.localeCompare(b.slug));
    const slack = Math.floor(cap * CAP_SLACK);
    const chosen = new Set<T>(ranked.slice(0, slack).filter((f) => f.jan && prevListed.has(f.jan)));
    for (const f of ranked) {
      if (chosen.size >= cap) break;
      chosen.add(f);
    }
    for (const f of chosen) keep.add(f);
  }
  return figures.filter((f) => keep.has(f));
}
