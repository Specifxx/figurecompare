"use client";
import { POPUPS_ON } from "@/lib/traffic-gate";
// The takeover pop-up (owner, 2026-12-16: "All sites should have popups"; 2026-12-18: FigureCompare back on the Dex engine's look,
// boxes first). The family's takeover (lib/takeover-kit.ts has the rules, the same file on every site that runs it), on this
// site's one programme: eBay searches (no TCGplayer for figures, never Amazon in a pop-up). It overrides the family's no-pop-up
// line on the owner's word, like the sisters' takeovers. The corner deals card (DealsPopup.tsx) is off, so this is
// the visit's one prompt. This site has no Premium, so there is no Premium line and no member to spare.
//   • Tiles: lib/takeover-tiles.ts, one static JSON per region (app/takeover/[region]),
//     fetched only when the pop-up is due; the visitor's region (html[data-region]) picks it. Fewer than
//     four: nothing ("empty").
import { useRef } from "react";
import { TakeoverKit, type KitConfig } from "./TakeoverKit";
import { useRegion } from "./RegionPicker";
import type { RegionCode } from "@/site";
import type { TakeoverTile } from "@/lib/takeover-tiles";

/** The kill switch for this site. */
// Off since 19 Dec 2026 (owner: "Tone it down"; the pop-up retention read found eBay-only pop-ups earn almost nothing). Kit k3.
export const SITE_TAKEOVER_ON = (false) && POPUPS_ON; // traffic gate (owner, 19 Dec 2026)

type RegionJson = { tiles: TakeoverTile[]; all: string | null };

async function fetchRegion(region: RegionCode): Promise<RegionJson> {
  try {
    const r = await fetch(`/takeover/${region.toLowerCase()}`);
    return r.ok ? ((await r.json()) as RegionJson) : { tiles: [], all: null };
  } catch {
    return { tiles: [], all: null };
  }
}

export function SiteTakeover() {
  const region = useRegion();
  // The region's tagged "Shop all" search arrives with its tiles (affiliate.ts stays out of the browser bundle).
  const allRef = useRef<string>("https://www.ebay.com/sch/i.html?_nkw=Funko+Pop");
  const cfg: KitConfig = {
    on: SITE_TAKEOVER_ON,
    quiet: false,
    stores: ["ebay"],
    holdout: 0,
    siteName: "FigureCompare",
    what: "Funko Pop, Pop Mart and anime figures",
    allHref: () => allRef.current,
  };
  return <TakeoverKit cfg={cfg} load={() =>
        fetchRegion(region).then((j) => {
          if (j.all) allRef.current = j.all;
          return j.tiles;
        })
      } />;
}
