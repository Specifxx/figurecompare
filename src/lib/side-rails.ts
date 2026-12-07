// The gutter ad cards for one region (owner, 2026-12-06: "embedded eBay ad listings on the left and right … cards that blend
// into the background"). Figure has no Amazon API data, so both sides are eBay: the daily import's own listings (data/public/
// ebay.json, by barcode) for the figures the region lists most, the first four with a photo, two a side. One static JSON per
// region (/rails/<region>, force-static): no page carries it and a visit never runs a function. Server-only.
import { REGIONS, type RegionCode } from "@/site";
import { ebayAffiliateUrl, subId } from "./affiliate";
import { getEbay, popularIn } from "./data";
import { money } from "./format";

export const RAIL_TILES = 4;

export interface RailTile {
  id: string;
  name: string;
  img: string;
  price: string;
  href: string;
}

export interface Rails {
  region: RegionCode;
  tiles: RailTile[];
}

export function railsFor(region: RegionCode): Rails {
  const ebay = getEbay();
  const tiles: RailTile[] = [];
  for (const f of popularIn(region, 200)) {
    const pick = ebay[f.jan]?.[region];
    if (!pick?.img || pick.p == null) continue;
    tiles.push({
      id: f.jan,
      name: f.name,
      img: pick.img,
      price: money(pick.p, region),
      href: ebayAffiliateUrl(pick.u, subId(region, "side-ebay", f.jan)),
    });
    if (tiles.length === RAIL_TILES) break;
  }
  return { region, tiles };
}

export const RAIL_REGIONS: RegionCode[] = REGIONS.map((r) => r.code);
