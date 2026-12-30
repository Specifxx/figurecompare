// The quick view's data: one small static JSON per figure, written at build
// (force-static, every slug prerendered), so opening a quick view reads a file
// from the CDN, never a function. Rows come from priceRows(), the same rows the
// figure page draws: eBay first, Amazon second, then the stores by price.
import { REGIONS } from "@/site";
import { getEbay, getFigure, getFigures, getHistory, getMeta, regionsOf } from "@/lib/data";
import { priceRows, searchQuery } from "@/components/PriceTable";
import { shareTexts } from "@/lib/share-texts";
import { dayNumber } from "@/lib/history";
import { weekOfHistory } from "@/lib/history-week";
import { ebayAffiliateUrl, ebaySearchUrl, subId } from "@/lib/affiliate";
import { fxNote } from "@/lib/fx-note";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return getFigures().map((f) => ({ slug: f.slug }));
}

export function GET(_req: Request, { params }: { params: { slug: string } }) {
  const f = getFigure(params.slug);
  if (!f) return new Response("Not found", { status: 404 });
  const ebay = getEbay()[f.jan] ?? {};
  const sold = new Set(regionsOf(f));
  const checkedAt = getMeta()?.updatedAt;
  const rows = Object.fromEntries(REGIONS.filter((r) => r.code !== "JP").map((r) => [r.code, sold.has(r.code) ? priceRows(f, r.code, ebay[r.code], "quickview", undefined, checkedAt) : null]));
  // The eBay ad tiles (owner, 2026-12-06: the RiftCompare quick view's boxed listing, labelled Ad): each region's picked eBay
  // listing with its photo, the same pick the eBay row shows. No eBay call; a region without a photo has no tile.
  const tiles = Object.fromEntries(REGIONS.filter((r) => r.code !== "JP").map((r) => {
    const pick = ebay[r.code];
    return [r.code, sold.has(r.code) && pick?.img ? { u: ebayAffiliateUrl(pick.u, subId(r.code, "quickview_tile", f.jan)), p: pick.p, sh: pick.sh ?? 0, t: pick.t, img: pick.img } : null];
  }));
  // The top of the quick view (owner, 2026-12-28): each region's tagged eBay search, and its price history for the small chart.
  const search = Object.fromEntries(REGIONS.filter((r) => r.code !== "JP").map((r) => [r.code, ebaySearchUrl(searchQuery(f), r.code, subId(r.code, "quickview_tile", f.jan))]));
  const past = getHistory()[f.jan] ?? {};
  // The last 7 days only, whoever asks: a member's browser reads /h/<slug> for the rest (lib/history-access.ts).
  const today = dayNumber(new Date().toISOString().slice(0, 10));
  const history = { today, series: Object.fromEntries(REGIONS.flatMap((r) => { const w = r.code === "JP" ? undefined : weekOfHistory(past[r.code], today); return w ? [[r.code, w]] : []; })) };
  // The Japan rows per region: yen converted into that region's currency (lib/fx.ts).
  const japan = f.offers.JP?.length
    ? Object.fromEntries(REGIONS.filter((r) => r.code !== "JP").map((r) => [r.code, { note: fxNote(r.code), rows: priceRows(f, "JP", undefined, "quickview_japan", r.code, checkedAt) }]))
    : null;
  // The share messages per region (lib/share-link.ts), written here at build like the rest.
  return Response.json({ slug: f.slug, jan: f.jan, rows, tiles, search, history, japan, name: f.name, line: f.line, img: f.img, share: shareTexts(f) });
}
