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
  // The classes are short on purpose: this markup is on a page up to 400 times (globals.css, the `wall` block).
  return (
    <Link
      prefetch={false}
      href={`/figure/${slug}`}
      // A plain click opens the quick view (QuickView.tsx); the link itself stays for crawlers and new tabs.
      data-qv={slug}
      data-qv-name={name}
      data-qv-line={key}
      data-qv-img={img || undefined}
      data-k={key}
      className="fig-card">
      <div className="fig-plate">
        <FigureImage src={img} alt={name} line={key} className="fig-img" />
        {regions.map((r) =>
          r.save != null ? (
            <span key={r.code} className={`fig-save ${cls(r.code)}`}>
              save {pct(r.save)}
            </span>
          ) : null,
        )}
        <span aria-hidden="true" className="fig-hint">Compare prices</span>
      </div>
      <div className="fig-words">
        <p className="fig-line">
          {line.name}
          {number ? ` ${number}` : ""}
        </p>
        <h3 className="fig-name">
          {/* The line above already says which line it is; the heading carries it for screen readers and search only. */}
          <span className="sr-only">{line.name} </span>
          {short}
        </h3>
      </div>
      {regions.map((r) => {
        const n = r.n ?? 0;
        const phrase = REGION_BY_CODE[r.code].phrase;
        return (
          <div key={r.code} className={`fig-price ${cls(r.code)}`}>
            {r.best != null ? (
              <>
                <p>
                  <small>From </small>
                  <b>{money(r.best, r.code)}</b>
                </p>
                <p className={r.pre ? "is-pre" : "is-in"}>
                  {r.pre ? "Pre-order" : "In stock"} · {n} store{n === 1 ? "" : "s"}
                </p>
              </>
            ) : (
              <p>{r.out ? `Sold out ${phrase}` : `Not sold ${phrase} yet`}</p>
            )}
          </div>
        );
      })}
    </Link>
  );
}
