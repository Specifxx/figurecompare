// The figure card's markup, from plain values only (FigureTile.tsx works them out from the day's data). No server import, so the
// grids can send each card's values once instead of its whole markup a second time (FigureGrid.tsx).
import Link from "next/link";
import { LINE_BY_KEY, REGION_BY_CODE, type LineKey, type RegionCode } from "@/site";
import { money, pct } from "@/lib/format";
import { FigureImage } from "./FigureImage";

/** What one region's shops say about a figure today. */
export interface FaceRegion {
  code: RegionCode;
  /** The gap between the dearest and the cheapest store, 0 to 1, when it is worth a badge. */
  save?: number;
  /** The best price, minor units, and whether that offer is a pre-order. */
  best?: number;
  pre?: boolean;
  /** Stores that can sell it now (in stock or pre-order). */
  n?: number;
  /** Listed here, but sold out everywhere. */
  out?: boolean;
}

export interface FaceView {
  slug: string;
  name: string;
  /** The name without its line, which the chip already says. */
  short: string;
  line: LineKey;
  number: string | null;
  img: string | null;
  /** One region's price only; false: every region's, switched by CSS. */
  one: boolean;
  regions: FaceRegion[];
}

export function FigureFace({ slug, name, short, line: key, number, img, one, regions }: FaceView) {
  const line = LINE_BY_KEY[key];
  const cls = (code: RegionCode) => (one ? "" : `rp rp-${code}`);
  return (
    <Link
      prefetch={false}
      href={`/figure/${slug}`}
      // A plain click opens the quick view (QuickView.tsx); the link itself stays for crawlers and new tabs.
      data-qv={slug}
      data-qv-name={name}
      data-qv-line={key}
      data-qv-img={img || undefined}
      className="sticker tile-hover group flex flex-col overflow-hidden">
      <div className="relative aspect-square bg-white">
        <FigureImage src={img} alt={name} line={key} className="h-full w-full object-contain p-3 transition-transform duration-200 group-hover:scale-[1.03]" />
        <span className="chip absolute left-2 top-2 border border-line bg-card text-ink">
          {line.name}
          {number ? ` ${number}` : ""}
        </span>
        {regions.map((r) =>
          r.save != null ? (
            <span key={r.code} className={`${cls(r.code)} absolute bottom-2 right-2`}>
              <span className="chip bg-mint text-bg">save {pct(r.save)}</span>
            </span>
          ) : null,
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug">
          {/* The chip above already names the line; repeating it here read "POP UP PARADE … POP UP PARADE". */}
          <span className="sr-only">{line.name} </span>
          {short}
        </h3>
        <div className="mt-auto text-sm">
          {/* The Dex engine's card foot (2026-12-18): the stock pill, "From <best price>", then a "Compare N prices" cue. */}
          {regions.map((r) => {
            const n = r.n ?? 0;
            const phrase = REGION_BY_CODE[r.code].phrase;
            return (
              <div key={r.code} className={cls(r.code)}>
                {r.best != null ? (
                  <>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4 ${r.pre ? "bg-sky-pale text-sky" : "bg-mint-pale text-mint"}`}>
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                      {r.pre ? "Pre-order" : "In stock"} · {n} store{n === 1 ? "" : "s"}
                    </span>
                    <p className="mt-1.5 leading-none">
                      <span className="text-xs text-soft">From </span>
                      <span className="font-display text-lg font-bold tabular-nums text-pink-deep">{money(r.best, r.code)}</span>
                    </p>
                    {n > 1 ? <p className="mt-1 text-xs font-semibold text-soft group-hover:text-ink">Compare {n} prices <span aria-hidden="true">→</span></p> : null}
                  </>
                ) : r.out ? (
                  <span className="text-xs text-soft">Sold out {phrase}</span>
                ) : (
                  <span className="text-xs text-soft">Not sold {phrase} yet</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Link>
  );
}
