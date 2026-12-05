// One region's price table. Stores are in price order (orderable first);
// marketplaces (eBay, Amazon) are paid rows: PriceRows draws the cheapest row
// first with a big BEST PRICE badge and the rest of them at the top of the
// same list as ordinary rows (DexCompare mobile review, 2026-12-02; owner 2026-12-05).
import { REGION_BY_CODE, type RegionCode } from "@/site";
import { amazonItemUrl, amazonSearchUrl, ebayAffiliateUrl, ebaySearchUrl, ebayShopHost, hljUrl, storePays, storeUrl, subId } from "@/lib/affiliate";
import { getFx, storeName } from "@/lib/data";
import { convertYen } from "@/lib/fx";
import { AMAZON_CLOCK, amazonLive } from "@/lib/amazon-live";
import { readAsins, type AsinFile } from "@/lib/amazon-asins";
import { money } from "@/lib/format";
import type { EbayPick, Figure } from "@/lib/types";
import { orderRows } from "@/lib/row-order";
import { bestPriceHint, isPlainBest } from "@/lib/best-tag";
import { PriceRows, type RowData, type RowsData } from "./PriceRows";

export function searchQuery(f: Figure): string {
  return f.name.replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
}

/** How an eBay price compares with the cheapest store: never re-ranked, just said. */
function vsBest(p: number, bestP: number | undefined): string {
  if (bestP == null) return "new, Buy It Now";
  if (p < bestP) return "cheaper than every store";
  if (p === bestP) return "same as the cheapest store";
  return `+${Math.round(((p - bestP) / bestP) * 100)}% vs cheapest store`;
}

/** One region's rows: eBay first, Amazon second (then HobbyLink Japan on the
 *  Japan table), then the stores in price order. Plain data, so the quick view
 *  (/q/<slug>) draws the same rows as the figure page. PriceRows renders the
 *  cheapest row first and the other pinned rows right after it, at the top. */
const asinCache = new Map<string, AsinFile>();
const asinsFor = (r: RegionCode) => {
  if (!asinCache.has(r)) asinCache.set(r, readAsins(r));
  return asinCache.get(r)!;
};

/** An eBay or Amazon price more than 25% under the cheapest store is a wrong product, never the best price. */
const BEST_MAX_UNDER_STORES = 0.75;

export function priceRows(f: Figure, region: RegionCode, ebay?: EbayPick, placement = "table", view?: RegionCode, checkedAt?: string): RowsData {
  const offers = f.offers[region] ?? [];
  const r = REGION_BY_CODE[region];
  const best = offers.find((o) => o.st !== "out");
  const q = searchQuery(f);
  const sub = subId(region, `${placement}_pinned`, f.jan);
  const ebayUrl = ebay ? ebayAffiliateUrl(ebay.u, sub) : ebaySearchUrl(q, region, sub);
  // Amazon's own listing and price when this build's Creators API lookup matched the JAN (2026-11-05), else a search.
  // The quick view carries the same tagged link (owner, 2026-11-06: a visitor-opened view of this one figure is the
  // Associates policy's "pop-up windows in conjunction with your Site promoting Products closely associated with the
  // materials on your Site"), but never Amazon's price: that stays on the figure page (24-hour licence, CLAUDE.md).
  const found = amazonLive(f.jan, region);
  const liveUrl = found && amazonItemUrl(found.asin, region, sub);
  const live = placement.startsWith("quickview") ? null : found;
  const amazonUrl = liveUrl ?? amazonSearchUrl(q, region, sub);
  const clock = AMAZON_CLOCK[region];
  // HobbyLink Japan ships worldwide from Japan: shown with the Japan table.
  // When HobbyLink Japan is one of the stores, its own row replaces the search.
  const hlj = region === "JP" && !offers.some((o) => o.s === "hlj") ? hljUrl(f.jan) : null;
  // The Japan table under another region: yen converted at the day's rate, the yen price beside it (lib/fx.ts).
  const convert = region === "JP" && view && view !== "JP" ? view : null;
  const fx = convert ? getFx() : null;
  const shown = (p: number) => {
    const c = convert ? convertYen(p, convert, fx) : null;
    return c == null ? money(p, region) : `≈ ${money(c, convert!)}`;
  };
  const pinned: RowData[] = [];
  if (ebayUrl)
    pinned.push({
      name: "eBay",
      sub: ebay ? `${ebay.sh ? "incl. postage" : "free postage"}, ${vsBest(ebay.p, best?.p)}` : `New listings on ${ebayShopHost(region)?.replace("www.", "")}`,
      price: ebay ? money(ebay.p, region) : null,
      // Like a store row (owner, 2026-11-06): a Buy It Now listing is in stock, with thumbs and the cart list.
      status: ebay ? "in" : null,
      href: ebayUrl,
      paid: true,
      pin: "ebay",
      // A stale pick's own last-checked day, so the row reads "In stock as of X" for its own age, not the site's.
      ...(ebay?.at ? { checkedAt: ebay.at } : {}),
      vote: ebay?.u ?? ebayUrl,
      // Every price row has an Add to cart (owner, 2026-11-17): the search row's line opens this tagged link and says "See today's price".
      ...(region !== "JP" ? { cart: { title: f.name, image: f.img, priceCents: ebay ? ebay.p : 0, currency: r.currency } } : {}),
      event: { source: "ebay", region, placement: `${placement}_pinned`, jan: f.jan },
    });
  // Amazon only with a real price (owner, 2026-11-12): no price, no row, and never in the quick view.
  if (amazonUrl && live)
    pinned.push({
      name: "Amazon",
      sub: liveUrl ? `${r.amazonHost?.replace("www.", "")} · new, this exact barcode · Ad` : `${r.amazonHost?.replace("www.", "")} · Ad`,
      price: liveUrl && live ? money(live.p, region) : null,
      status: liveUrl && live ? "in" : null,
      href: amazonUrl,
      pin: "amazon",
      vote: amazonUrl,
      ...(liveUrl && live && region !== "JP" ? { cart: { title: f.name, image: f.img, priceCents: live.p, currency: r.currency } } : {}),
      live: liveUrl && live && clock ? { at: live.at, timeZone: clock.timeZone, zoneLabel: clock.label } : undefined,
      paid: true,
      event: { source: "amazon", region, placement: `${placement}_pinned`, jan: f.jan },
    });
  if (hlj)
    pinned.push({
      name: "HobbyLink Japan",
      sub: "Search by barcode · ships worldwide · Ad",
      price: null,
      status: null,
      href: hlj,
      paid: true,
      ...(region !== "JP" ? { cart: { title: f.name, image: f.img, priceCents: 0, currency: r.currency } } : {}),
      event: { source: "hlj", region, placement: `${placement}_pinned`, jan: f.jan },
    });
  // The maker's own price as the reference (Reddit feedback, 2026-11-07: "flag prices above RRP"): in the US, Good
  // Smile US's price for this JAN; in Japan's own table, Good Smile Global's. A row more than $1/¥100 and 2% over it
  // says so. Never a re-rank and never a dropped row.
  const maker = offers.find((o) => o.s === (region === "JP" ? "goodsmile-global" : "goodsmileus"));
  const overMaker = (o: { s: string; p: number }) => !!maker && o.s !== maker.s && o.p > maker.p * 1.02 + 100; // cents, or yen
  const makerName = region === "JP" ? "Good Smile Global" : "Good Smile US";
  // The cheapest row of the table carries the highlight, whichever row it is (owner, 2026-11-18, withdrawing "eBay and Amazon are never the
  // best price"): a priced eBay or Amazon row strictly under the cheapest in-stock store, but never more than 25% under it (that is a
  // wrong product, not a deal). Not in the Japan table (converted yen). PriceRows renders that row first, with a big BEST PRICE badge.
  const winner = best && region !== "JP" && !convert
    ? pinned
        .filter((p) => (p.event?.source === "ebay" || p.event?.source === "amazon") && p.status === "in" && (p.cart?.priceCents ?? 0) > 0)
        .filter((p) => p.cart!.priceCents < best.p && p.cart!.priceCents >= best.p * BEST_MAX_UNDER_STORES)
        .sort((a, b) => a.cart!.priceCents - b.cart!.priceCents)[0] ?? null
    : null;
  if (winner) {
    winner.highlight = true;
    winner.sub = `Lowest price · ${winner.sub ?? ""}`.replace(/ · $/, "");
  }
  const stores: RowData[] = offers.map((o) => {
    // A plain cheapest store gets the small "Best price" tag, never the highlight (owner, 2026-11-18). Not the Japan table (converted yen).
    const plainRow = o === best && !winner && isPlainBest({ paid: storePays(o.s) });
    const plainBest = plainRow && !convert;
    return {
      name: storeName(o.s),
      sub: [
        convert
          ? [o === best ? "Cheapest in Japan" : null, convertYen(o.p, convert, fx) != null ? `${money(o.p, region)} · ships from Japan` : "ships from Japan"].filter(Boolean).join(" · ")
          : o === best && !plainBest ? "Cheapest store" : null,
        overMaker(o) ? `Above ${makerName}'s ${money(maker!.p, region)}` : null,
      ].filter(Boolean).join(" · ") || null,
      price: shown(o.p),
      status: o.st,
      href: storeUrl(o.s, o.u),
      vote: o.u,
      paid: storePays(o.s),
      highlight: o === best && !winner && !plainRow,
      ...(plainBest ? { plainBest: true, bestHint: bestPriceHint(pinned.map((p) => ({ brand: p.event.source }))) } : {}),
      event: { source: o.s, region, placement, jan: f.jan },
      // The cart list (components/cart, owner 2026-11-06): orderable rows in the region's own
      // currency. Never the Japan table (yen has no minor unit, and it is shown converted).
      ...(o.st !== "out" && region !== "JP" ? { cart: { title: f.name, image: f.img, priceCents: o.p, currency: r.currency } } : {}),
    };
  });
  // No Amazon price: the unpriced "Check on Amazon" row (owner, 2026-11-17: "even if there are no Amazon prices available, we should have
  // an option to check on Amazon in our price rows"), a pinned affiliate row UNDER eBay at the top (owner, 2026-11-17), on the page and the quick view, the item's own page where the
  // daily ASIN pass matched this barcode, else the tagged search. Never ranked, the best price, a deal or an alert.
  if (!live && amazonUrl) {
    const asin = asinsFor(region)[f.jan]?.[0];
    const href = (asin && amazonItemUrl(asin, region, subId(region, "check_amazon", f.jan))) || amazonSearchUrl(q, region, subId(region, "check_amazon", f.jan));
    if (href)
      pinned.splice(pinned[0]?.event?.source === "ebay" ? 1 : 0, 0, {
        name: "Check on Amazon",
        sub: `${r.amazonHost?.replace("www.", "")} · no price shown, check the seller`,
        price: null,
        status: null,
        href,
        paid: true,
        ...(region !== "JP" ? { cart: { title: f.name, image: f.img, priceCents: 0, currency: r.currency } } : {}),
        event: { source: "amazon", region, placement: "check_amazon", jan: f.jan },
      });
  }
  // Owner, 2026-12-02 (DexCompare mobile review): the cheapest row first, the paid rows at the top of the same list
  // (lib/row-order.ts, owner 2026-12-05); the stores stay cheapest first and a paid store no longer jumps the queue.
  return { ...orderRows(pinned, stores), checkedAt };
}

export function PriceTable({ f, region, ebay, placement = "table", view, checkedAt }: { f: Figure; region: RegionCode; ebay?: EbayPick; placement?: string; view?: RegionCode; checkedAt?: string }) {
  return <PriceRows {...priceRows(f, region, ebay, placement, view, checkedAt)} />;
}
