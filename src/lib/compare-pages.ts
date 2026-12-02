// "Compare [thing] prices" landing pages (SEO, 2026-12-02, following DexCompare's
// /<region>/compare-pokemon-card-prices): one static page per head keyword and per
// line, every figure from the site's own data only. No invented prices, counts,
// volumes or testimonials; the "Popular now" rows are the site's own
// most-viewed/most-stocked ranking, never a search-volume claim (lib/home-demand.ts).
import { LINE_BY_KEY, REGIONS, type LineKey, type RegionCode } from "@/site";
import { bestIn, dealsIn, figuresOfLine, getFigures, storeName } from "./data";
import { money } from "./format";
import { rankFigures } from "./home-demand";
import type { Figure } from "./types";

export type CompareScope = { kind: "all" } | { kind: "line"; line: LineKey } | { kind: "labubu" };

export interface ComparePageDef {
  slug: string;
  /** H1 and metadata title (the layout appends " | FigureCompare"). */
  h1: string;
  /** The phrase as people type it, for copy. */
  keyword: string;
  /** Singular, for the "cheapest ..." FAQ. */
  singular: string;
  scope: CompareScope;
  /** One sentence about what is compared, from the site's own line copy where possible. */
  about: string;
  /** Extra page-specific Q&A (the line's own description). */
  extraFaq: [string, string] | null;
}

export const COMPARE_PAGES: ComparePageDef[] = [
  {
    slug: "compare-funko-pop-prices",
    h1: "Compare Funko Pop prices",
    keyword: "Funko Pop! figures",
    singular: "Funko Pop!",
    scope: { kind: "line", line: "funko-pop" },
    about: LINE_BY_KEY["funko-pop"].about,
    extraFaq: ["What is a Funko Pop!?", LINE_BY_KEY["funko-pop"].about],
  },
  {
    slug: "compare-figure-prices",
    h1: "Compare figure prices",
    keyword: "figures",
    singular: "figure",
    scope: { kind: "all" },
    about: "Funko Pop, Pop Mart, Nendoroid, figma and POP UP PARADE figures, compared across real figure stores.",
    extraFaq: null,
  },
  {
    slug: "compare-pop-mart-prices",
    h1: "Compare Pop Mart prices",
    keyword: "Pop Mart figures",
    singular: "Pop Mart figure",
    scope: { kind: "line", line: "pop-mart" },
    about: LINE_BY_KEY["pop-mart"].about,
    extraFaq: ["What is Pop Mart?", LINE_BY_KEY["pop-mart"].about],
  },
  {
    slug: "compare-labubu-prices",
    h1: "Compare Labubu prices",
    keyword: "Labubu figures",
    singular: "Labubu",
    scope: { kind: "labubu" },
    about: "Labubu, Pop Mart's The Monsters character, in blind-box figures compared across real collectible stores.",
    extraFaq: ["What is Labubu?", "Labubu is Pop Mart's The Monsters character, sold as blind-box designer toy figures."],
  },
];

export const COMPARE_PAGE_BY_SLUG = Object.fromEntries(COMPARE_PAGES.map((p) => [p.slug, p])) as Record<string, ComparePageDef>;

/** The figures a page compares. */
export function compareFigures(scope: CompareScope): Figure[] {
  if (scope.kind === "all") return getFigures();
  if (scope.kind === "line") return figuresOfLine(scope.line);
  return figuresOfLine("pop-mart").filter((f) => /labubu/i.test(f.name));
}

export interface CompareStats {
  total: number;
  stores: number;
  /** Figures with at least one in-stock offer, per region. */
  inStockByRegion: Partial<Record<RegionCode, number>>;
  /** Regions with at least one in-stock figure, in REGIONS order. */
  regions: RegionCode[];
  /** Cheapest in-stock figure in the US, for the FAQ. */
  cheapestUS: { figure: Figure; price: number; store: string } | null;
}

const inStock = (f: Figure, region: RegionCode) => (f.offers[region] ?? []).some((o) => o.st === "in");

export function compareStats(figures: Figure[]): CompareStats {
  const stores = new Set<string>();
  for (const f of figures) for (const o of Object.values(f.offers)) for (const x of o ?? []) stores.add(x.s);
  const inStockByRegion: Partial<Record<RegionCode, number>> = {};
  for (const r of REGIONS) {
    const n = figures.filter((f) => inStock(f, r.code)).length;
    if (n > 0) inStockByRegion[r.code] = n;
  }
  let cheapestUS: CompareStats["cheapestUS"] = null;
  for (const f of figures) {
    const open = (f.offers.US ?? []).filter((o) => o.st === "in");
    if (!open.length) continue;
    const low = open.reduce((a, b) => (b.p < a.p ? b : a));
    if (!cheapestUS || low.p < cheapestUS.price) cheapestUS = { figure: f, price: low.p, store: low.s };
  }
  return { total: figures.length, stores: stores.size, inStockByRegion, regions: REGIONS.map((r) => r.code).filter((c) => inStockByRegion[c]), cheapestUS };
}

export interface CompareRegionSection {
  region: RegionCode;
  popular: Figure[];
  deals: Figure[];
  dearest: Figure[];
}

/** One region's rows: most-viewed/most-stocked first, biggest savings, highest-priced in stock. Empty rows are left out by the caller. */
export function compareRegionSection(figures: Figure[], region: RegionCode): CompareRegionSection {
  const inRegion = figures.filter((f) => inStock(f, region));
  const popular = rankFigures(inRegion, region).slice(0, 8);
  const deals = dealsIn(region, 10_000)
    .map((d) => d.f)
    .filter((f) => figures.includes(f))
    .slice(0, 8);
  const dearest = inRegion
    .map((f) => ({ f, best: bestIn(f, region) }))
    .filter((x): x is { f: Figure; best: NonNullable<ReturnType<typeof bestIn>> } => !!x.best && x.best.offer.st === "in")
    .sort((a, b) => b.best.offer.p - a.best.offer.p || a.f.name.localeCompare(b.f.name))
    .slice(0, 8)
    .map((x) => x.f);
  return { region, popular, deals, dearest };
}

export interface ComparePageData {
  def: ComparePageDef;
  figures: Figure[];
  stats: CompareStats;
  sections: CompareRegionSection[];
  /** The other compare pages, for the "compare by line" row. */
  siblings: ComparePageDef[];
  faq: [string, string][];
}

export function loadComparePage(slug: string): ComparePageData {
  const def = COMPARE_PAGE_BY_SLUG[slug];
  if (!def) throw new Error(`unknown compare page: ${slug}`);
  const figures = compareFigures(def.scope);
  const stats = compareStats(figures);
  const sections = stats.regions.map((r) => compareRegionSection(figures, r));
  const faq: [string, string][] = [
    [
      `How many ${def.keyword} does FigureCompare compare?`,
      `${stats.total.toLocaleString("en-US")} ${def.keyword} across ${stats.stores} real stores, matched by barcode, so the same figure at different shops is one comparison.`,
    ],
    ...(stats.cheapestUS
      ? ([
          [
            `What is the cheapest ${def.singular} in stock today?`,
            `In the US, the cheapest in-stock ${def.singular} at the latest price check is ${stats.cheapestUS.figure.name} from ${money(stats.cheapestUS.price, "US")} at ${storeName(stats.cheapestUS.store)}. Prices change with each weekly price check.`,
          ],
        ] as [string, string][])
      : []),
    [
      "How often are prices updated?",
      "Prices are re-checked every Monday by the weekly import. A figure's page shows the cheapest in-stock price from that check.",
    ],
    [
      `Does FigureCompare sell ${def.keyword}?`,
      `No. FigureCompare compares prices at real stores and links to the store to buy; it never takes payment.`,
    ],
    ...(def.extraFaq ? [def.extraFaq] : []),
  ];
  return { def, figures, stats, sections, siblings: COMPARE_PAGES.filter((p) => p.slug !== slug), faq };
}

/** Metadata title (layout appends " | FigureCompare") and description, both length-checked in tests/compare-pages.test.ts. */
export function compareMetadata(slug: string): { title: string; description: string } {
  const { def, stats } = loadComparePage(slug);
  return {
    title: def.h1,
    description: `Compare ${stats.total.toLocaleString("en-US")} ${def.keyword} across ${stats.stores} real stores. Cheapest in-stock price first, matched by barcode, updated weekly.`,
  };
}

/** The compare pages a page links to in its "compare by line" row, with live counts. Only pages that exist are linked. */
export function compareLineLinks(): { name: string; href: string; n: number }[] {
  return [
    { name: "Funko Pop!", href: "/compare-funko-pop-prices", n: figuresOfLine("funko-pop").length },
    { name: "Pop Mart", href: "/compare-pop-mart-prices", n: figuresOfLine("pop-mart").length },
    { name: "Labubu", href: "/compare-labubu-prices", n: compareFigures({ kind: "labubu" }).length },
    { name: "All figures", href: "/compare-figure-prices", n: getFigures().length },
  ].filter((x) => x.n > 0);
}
