// Which figure pages ask to be indexed (and go in the sitemap). Family lesson
// (seo-split-pages, index tiers on MTG/Dex Compare): thin pages dilute a new
// domain, so a page earns its place by being worth landing on.
//   indexed: some region has 2+ stores AND someone can order it today
//   noindex, follow: everything sold out everywhere (the page stays for visitors)
import { SITE } from "@/site";
import { dayToDate } from "./history";
import type { Figure, History } from "./types";

export function isIndexable(f: Figure): boolean {
  const orderable = Object.values(f.offers).some((o) => o?.some((x) => x.st !== "out"));
  const compared = Object.values(f.offers).some((o) => (o?.length ?? 0) >= SITE.minStoresPerRegion);
  return orderable && compared;
}

/**
 * Which indexable figure pages actually ask Google to index them (2026-11-19, after the November core update took the
 * site from ~100 impressions a day to 0-2): the sitemap's core figures, plus every figure page Search Console shows
 * people finding (search-demand.json: a click or 10+ impressions in 56 days). Every other figure page stays live for
 * visitors and linked, `noindex, follow`. DECISIONS.md, 2026-11-19 "Index only the core and what search already finds".
 */
export function asksToBeIndexed(f: Figure, core: ReadonlySet<string>, demand: ReadonlySet<string>): boolean {
  return isIndexable(f) && (core.has(f.jan) || demand.has(f.slug));
}

/** Figure pages the sitemap lists (SEO audit 2026-11-07, DECISIONS.md "The sitemap lists a lean core"). */
export const SITEMAP_FIGURES = 500;

/** The ranking that fills the core: indexable, the most widely stocked first (stores stock what sells). */
function ranked(all: Figure[]): Figure[] {
  const stores = (f: Figure) => Object.values(f.offers).reduce((n, o) => n + (o?.length ?? 0), 0);
  return all.filter(isIndexable).sort((a, b) => stores(b) - stores(a) || a.slug.localeCompare(b.slug));
}

/** Tomorrow's core (JANs), from today's (DECISIONS.md 2026-11-14, "The sitemap stops churning"). A figure in the core
 *  stays while its page is indexable; only an empty place is filled, by the ranking. Ranking afresh every day swapped
 *  53 of the 300 in one week (7 to 13 November): a URL that leaves the sitemap and returns looks unimportant. PURE. */
export function nextCore(prev: readonly string[], all: Figure[], size = SITEMAP_FIGURES): string[] {
  const ok = new Set(all.filter(isIndexable).map((f) => f.jan));
  const kept = prev.filter((jan, i) => ok.has(jan) && prev.indexOf(jan) === i).slice(0, size);
  const has = new Set(kept);
  for (const f of ranked(all)) {
    if (kept.length >= size) break;
    if (!has.has(f.jan)) kept.push(f.jan);
  }
  return kept;
}

/** The sitemap's figures: the core the import keeps (data/public/pages.json), in its order, minus any page that is no
 *  longer indexable. Without that file (a fixture, a first run) the ranking alone. Every other indexable figure stays
 *  live and linked from its line, series and the lists; only the sitemap leaves it out. */
export function sitemapFigures(all: Figure[], core?: readonly string[] | null): Figure[] {
  if (core?.length) {
    const byJan = new Map(all.map((f) => [f.jan, f]));
    const kept = core.map((jan) => byJan.get(jan)).filter((f): f is Figure => Boolean(f) && isIndexable(f!));
    if (kept.length) return kept.slice(0, SITEMAP_FIGURES);
  }
  return ranked(all).slice(0, SITEMAP_FIGURES);
}

/**
 * LESS IS MORE (owner, 2026-12-31: "lets cut down on stuff to make our SEO better - less is more"; DECISIONS.md). Google was asked to read 500
 * figures, 51 character and 19 series pages, and showed two pages in 28 days. It is asked to read the first GOOGLE_FIGURES of the kept core
 * (which holds its order, so a page does not flip in and out), plus every figure search already finds. The rest of the core, the character pages
 * and the series pages say noindex to Google by name only (NOT_FOR_GOOGLE): they stay live, linked and open to Bing, ChatGPT and the others.
 * To undo it: GOOGLE_FIGURES = SITEMAP_FIGURES and HUBS_FOR_GOOGLE = true.
 */
export const GOOGLE_FIGURES = 150;
export const HUBS_FOR_GOOGLE: boolean = false;
// "none" is Google's own word for noindex, nofollow, and it is written that way on purpose (2027-01-01): Brave, whose search answers for
// Claude, finds pages through its browser and drops any page whose <head> holds the letters "noindex", whoever they are addressed to
// (brave/web-discovery-project, "no-index check"). So never spell it out here. DECISIONS.md, 2027-01-01.
export const NOT_FOR_GOOGLE = { index: true, follow: true, googleBot: "none" };
/** A character or series page's robots tag, to be spread into its metadata. */
export const hubRobots = () => (HUBS_FOR_GOOGLE ? {} : { robots: NOT_FOR_GOOGLE });

/** The day a figure's page last changed in a way a buyer would notice: the newest change of its lowest orderable price
 *  in any region (history.json records a point only when that price changes), else the day we first saw it. Never later
 *  than `cap` (the import's own day). The sitemap's lastmod: stamping every URL with today's date told Google nothing. */
export function figureLastmod(f: Pick<Figure, "jan" | "first">, history: History, cap: string): string {
  let day = 0;
  for (const series of Object.values(history[f.jan] ?? {})) {
    const last = series?.[series.length - 1];
    if (last && last[0] > day) day = last[0];
  }
  const d = day ? dayToDate(day) : f.first;
  return d && d < cap ? d : cap;
}
