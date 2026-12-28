"use client";
// The two loud ads of this site (owner, 2026-12-28: "For our non-TCG websites ... go much, much harder on all of the ads"): the top shelf
// under the header and the "Suggested for you" panel. The rules are lib/suggest-panel.ts, the same on every site that is not about
// trading cards; this file only brings the region's most wanted figures as tagged eBay searches (static /takeover/<region>; this site has no eBay prices). eBay only, never Amazon in a pop-up or a strip. The panel is never for Premium
// members (owner, 2026-12-13).
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";
import { retag, suggestOrder, type AdItem } from "@/lib/suggest-panel";
import { ADS_ON, POPUPS_ON } from "@/lib/traffic-gate";
import { SuggestPanel, useSuggest, type RenderLink } from "./SuggestPanel";
import { TopShelf } from "./TopShelf";
import { OutLink } from "./OutLink";
import { NoPopupsForPremium } from "./Premium";
import { useRegion } from "./RegionPicker";

export const TOP_SHELF_ON: boolean = true && ADS_ON;
export const SUGGEST_ON: boolean = true && POPUPS_ON;


const loaded = new Map<string, Promise<AdItem[]>>();
function load(region: string): Promise<AdItem[]> {
  const key = region.toLowerCase();
  let p = loaded.get(key);
  if (!p) {
    p = fetch(`/takeover/${key}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { tiles?: AdItem[] } | null) => j?.tiles ?? [])
      .catch(() => []);
    loaded.set(key, p);
  }
  return p;
}

/** The region's products, tagged for one placement: undefined while they load, null when there are none. */
function usePool(on: boolean, region: string, tag: string): AdItem[] | null | undefined {
  const [got, setGot] = useState<{ region: string; items: AdItem[] } | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    void load(region).then((items) => live && setGot({ region, items }));
    return () => {
      live = false;
    };
  }, [on, region]);
  return useMemo(() => {
    if (!got || got.region !== region) return undefined;
    return got.items.length ? got.items.map((t) => ({ ...t, href: retag(t.href, "takeover-ebay", tag) })) : null;
  }, [got, region, tag]);
}

const link = (placement: string, region: string): RenderLink => {
  const draw: RenderLink = (t, _i, className, children) => (
    <OutLink href={t.href} paid className={className} event={{ source: "ebay", region, placement, jan: t.key }}>
      {children}
    </OutLink>
  );
  return draw;
};

export function TopAds() {
  const region = useRegion();
  const path = usePathname() || "/";
  const items = usePool(TOP_SHELF_ON, region, "top-ebay");
  if (!TOP_SHELF_ON) return null;
  return <TopShelf path={path} items={items} label={"Funko, Pop Mart, anime"} maxWidth={1440} renderLink={link("top-ebay", region)} />;
}

function Suggested() {
  const region = useRegion();
  const path = usePathname() || "/";
  const s = useSuggest(path);
  const items = usePool(SUGGEST_ON, region, "suggest-ebay");
  if (!s || !items) return null;
  return (
    <SuggestPanel
      key={path}
      site="figure"
      path={path}
      view={s.view}
      load={() => Promise.resolve(suggestOrder(items, s.seen, path))}
      renderLink={link("suggest-ebay", region)}
      onEvent={(k, v) => {
        try {
          track("suggest", { k, v });
        } catch {
          /* analytics never blocks */
        }
      }}
    />
  );
}

export function SuggestedForYou() {
  if (!SUGGEST_ON) return null;
  return (
    <NoPopupsForPremium>
      <Suggested />
    </NoPopupsForPremium>
  );
}
