import { REGIONS, SITE, type RegionCode } from "@/site";
import { bestIn, getHistory, getMeta, storeName } from "@/lib/data";
import { money } from "@/lib/format";
import { pickStory, storyLine, storyRows, tryWords, type Story } from "@/lib/price-story";
import { daysOf, storyFinds, storyQuery } from "@/lib/story-words";
import type { Figure } from "@/lib/types";
import { PriceStory } from "./PriceStory";

/** Figures read in a region before the scene settles for one whose price never moved. */
const TRIES = 6;

function storyOf(f: Figure, r: RegionCode, all: Figure[]): Story | null {
  const cash = (minor: number) => money(minor, r);
  const open = (f.offers[r] ?? []).filter((o) => o.st === "in");
  const rows = storyRows(open.map((o) => ({ store: storeName(o.s), cents: o.p })), cash);
  if (!rows) return null;
  const query = storyQuery(f.name, all.map((x) => x.name));
  const others = storyFinds(query, all).filter((x) => x.slug !== f.slug);
  const points = getHistory()[f.jan]?.[r];
  const today = Math.floor(Date.parse(getMeta()?.updatedAt ?? "") / 864e5);
  return {
    name: f.name,
    img: f.img,
    href: `/figure/${f.slug}`,
    query,
    hits: [f, ...others.slice(0, 4)].map((x) => ({ name: x.name, img: x.img, price: cash(bestIn(x, r)!.offer.p) })),
    rows,
    stores: new Set(open.map((o) => o.s)).size,
    place: REGIONS.find((x) => x.code === r)!.phrase.replace(/^(in|from) /, ""),
    line: points && today ? storyLine(daysOf(points, today), cash) : null,
  };
}

/** The scroll story under the hero (owner, 2026-12-29): what the site does, on one real figure a region. `wanted` is most wanted first. */
export function HomeStory({ wanted, className }: { wanted: (r: RegionCode) => Figure[]; className?: string }) {
  const stories: Partial<Record<RegionCode, Story>> = {};
  for (const { code } of REGIONS) {
    if (code === "JP") continue;
    const all = [...new Set(wanted(code))].filter((f) => f.img && bestIn(f, code));
    const found: Story[] = [];
    for (const f of all) {
      const s = storyOf(f, code, all);
      if (s && found.push(s) >= TRIES) break;
    }
    const story = pickStory(found);
    if (story) stories[code] = story;
  }
  const first = stories.US ? "US" : Object.keys(stories)[0];
  if (!first) return null;
  return (
    <div className={className}>
      <PriceStory stories={stories} first={first} site={SITE.name} hint="Type a character, a series or a barcode. Today's cheapest price shows before you press Enter." />
    </div>
  );
}

export const heroTries = () => tryWords(["Labubu", "Skullpanda", "Batman", "Nendoroid"]);
