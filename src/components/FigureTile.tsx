import { LINE_BY_KEY, REGIONS, type RegionCode } from "@/site";
import { bestIn, spreadIn } from "@/lib/data";
import type { Figure } from "@/lib/types";
import { withoutLine } from "@/lib/title";
import type { FaceRegion, FaceView } from "./FigureFace";
import { FigureGrid } from "./FigureGrid";

/** What a figure card says (FigureFace.tsx draws it). With `region` it shows that region's price only (lists
 *  already split by region); without, every region's, switched by CSS. */
export function faceOf(f: Figure, region?: RegionCode): FaceView {
  const regions = region ? REGIONS.filter((r) => r.code === region) : REGIONS;
  return {
    slug: f.slug,
    name: f.name,
    short: withoutLine(f.name, LINE_BY_KEY[f.line].name),
    line: f.line,
    number: f.number,
    img: f.img,
    one: !!region,
    regions: regions.map(({ code }): FaceRegion => {
      const offers = f.offers[code] ?? [];
      const s = spreadIn(f, code);
      const b = bestIn(f, code);
      const r: FaceRegion = { code };
      if (s != null && s >= 0.1) r.save = s;
      if (b) {
        r.best = b.offer.p;
        if (b.offer.st === "pre") r.pre = true;
        // Stores that can sell it now (in stock or pre-order): the pill and the cue count the same thing, never sold-out rows.
        r.n = offers.filter((o) => o.st !== "out").length;
      } else if (offers.length) r.out = true;
      return r;
    }),
  };
}

/** `rail`: one sideways row on a phone (the home page's shelves, 2026-11-19), the usual grid from sm up. */
export function TileGrid({ figures, region, rail }: { figures: Figure[]; region?: RegionCode; rail?: boolean }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4${rail ? " phone-rail scroller" : ""}`}>
      <FigureGrid faces={figures.map((f) => faceOf(f, region))} />
    </div>
  );
}
