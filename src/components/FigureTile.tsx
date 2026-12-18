import Link from "next/link";
import { LINE_BY_KEY, REGIONS, type RegionCode } from "@/site";
import { bestIn, spreadIn } from "@/lib/data";
import { money, pct } from "@/lib/format";
import type { Figure } from "@/lib/types";
import { FigureImage } from "./FigureImage";
import { withoutLine } from "@/lib/title";

/** A figure card. With `region` it shows that region's price only (lists
 *  already split by region); without, every region's, switched by CSS. */
export function FigureTile({ f, i = 0, region }: { f: Figure; i?: number; region?: RegionCode }) {
  const line = LINE_BY_KEY[f.line];
  const regions = region ? REGIONS.filter((r) => r.code === region) : REGIONS;
  const cls = (code: RegionCode) => (region ? "" : `rp rp-${code}`);
  return (
    <Link
      prefetch={false}
      href={`/figure/${f.slug}`}
      // A plain click opens the quick view (QuickView.tsx); the link itself stays for crawlers and new tabs.
      data-qv={f.slug}
      data-qv-name={f.name}
      data-qv-line={f.line}
      data-qv-img={f.img || undefined}
      className="sticker tile-hover group flex flex-col overflow-hidden">
      <div className="relative aspect-square bg-white">
        <FigureImage src={f.img} alt={f.name} line={f.line} className="h-full w-full object-contain p-3 transition-transform duration-200 group-hover:scale-[1.03]" />
        <span className="chip absolute left-2 top-2 border border-line bg-card text-ink">
          {line.name}
          {f.number ? ` ${f.number}` : ""}
        </span>
        {regions.map((r) => {
          const s = spreadIn(f, r.code);
          return s != null && s >= 0.1 ? (
            <span key={r.code} className={`${cls(r.code)} absolute bottom-2 right-2`}>
              <span className="chip bg-mint text-bg">save {pct(s)}</span>
            </span>
          ) : null;
        })}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug">
          {/* The chip above already names the line; repeating it here read "POP UP PARADE … POP UP PARADE". */}
          <span className="sr-only">{line.name} </span>
          {withoutLine(f.name, line.name)}
        </h3>
        <div className="mt-auto text-sm">
          {/* The Dex engine's card foot (2026-12-18): the stock pill, "From <best price>", then a "Compare N prices" cue. */}
          {regions.map((r) => {
            const b = bestIn(f, r.code);
            // Stores that can sell it now (in stock or pre-order): the pill and the cue count the same thing, never sold-out rows.
            const n = (f.offers[r.code] ?? []).filter((o) => o.st !== "out").length;
            return (
              <div key={r.code} className={cls(r.code)}>
                {b ? (
                  <>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4 ${b.offer.st === "pre" ? "bg-sky-pale text-sky" : "bg-mint-pale text-mint"}`}>
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                      {b.offer.st === "pre" ? "Pre-order" : "In stock"} · {n} store{n === 1 ? "" : "s"}
                    </span>
                    <p className="mt-1.5 leading-none">
                      <span className="text-xs text-soft">From </span>
                      <span className="font-display text-lg font-bold tabular-nums text-pink-deep">{money(b.offer.p, r.code)}</span>
                    </p>
                    {n > 1 ? <p className="mt-1 text-xs font-semibold text-soft group-hover:text-ink">Compare {n} prices <span aria-hidden="true">→</span></p> : null}
                  </>
                ) : f.offers[r.code]?.length ? (
                  <span className="text-xs text-soft">Sold out {r.phrase}</span>
                ) : (
                  <span className="text-xs text-soft">Not sold {r.phrase} yet</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Link>
  );
}

/** `rail`: one sideways row on a phone (the home page's shelves, 2026-11-19), the usual grid from sm up. */
export function TileGrid({ figures, region, rail }: { figures: Figure[]; region?: RegionCode; rail?: boolean }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4${rail ? " phone-rail scroller" : ""}`}>
      {figures.map((f, i) => (
        <FigureTile key={f.jan} f={f} i={i} region={region} />
      ))}
    </div>
  );
}
