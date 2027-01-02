import Link from "next/link";
import { LINE_BY_KEY, type LineKey } from "@/site";
import { getMeta } from "@/lib/data";
import { fanOf, lineFigures } from "@/lib/line-list";
import { wantedLine } from "@/lib/answer-lines";
import { AnswerLine } from "./AnswerLine";
import { faceOf } from "./FigureTile";
import { FigureWall } from "./list/FigureWall";
import { LinePills, LinkRow } from "./list/LinePills";
import { PageHead } from "./Section";
import { EbayStrip, lineQueries } from "./EbayStrip";
import { Crumbs } from "@/lib/seo";
import { liveCharacters, figuresOfCharacter } from "@/lib/characters";
import { liveSeries, figuresOfSeries } from "@/lib/series";

/** The live series or characters with the most figures in this line (at least 3 there), for the hub's "by series" rows. */
function inLine<T extends { slug: string; name: string }>(list: T[], figuresOf: (slug: string) => { line: LineKey }[], line: LineKey, max = 14) {
  return list
    .map((x) => ({ x, n: figuresOf(x.slug).filter((f) => f.line === line).length }))
    .filter((c) => c.n >= 3)
    .sort((a, b) => b.n - a.n || a.x.name.localeCompare(b.x.name))
    .slice(0, max);
}

export const PER_PAGE = 48;

export function pageCount(line: LineKey) {
  return Math.max(1, Math.ceil(lineFigures(line).length / PER_PAGE));
}

export function LineHub({ line, page }: { line: LineKey; page: number }) {
  const l = LINE_BY_KEY[line];
  const all = lineFigures(line);
  const pages = pageCount(line);
  const checkedAt = getMeta()?.updatedAt;
  const list = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (p: number) => (p === 1 ? `/${line}` : `/${line}/page/${p}`);
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Crumbs items={[{ name: l.name, path: href(1) }]} />
      <PageHead region
        fan={fanOf(all.slice(0, 24))}
        title={`${l.name} prices${page > 1 ? ` (page ${page})` : ""}`}
        sub={
          <p>
            {/* The line's most wanted figure and its price today open page 1 (AI answers, 2026-12-22; lib/answer-lines.ts). */}
            {page === 1 && <AnswerLine say={(r) => wantedLine(all, r, checkedAt)} />}
            {l.about} {all.length.toLocaleString("en-US")} {l.name} figures compared across stores, matched by barcode. Prices show for your region; change it at the top.
          </p>
        }
      />
      <LinePills on={line} />
      <LinkRow title={`${l.name} by series`} label="By series" all={{ href: "/series", label: "All series" }} items={inLine(liveSeries(), figuresOfSeries, line).map(({ x, n }) => ({ href: `/series/${x.slug}`, name: x.name, n }))} />
      <LinkRow title={`${l.name} by character`} label="By character" all={{ href: "/characters", label: "All characters" }} items={inLine(liveCharacters(), figuresOfCharacter, line).map(({ x, n }) => ({ href: `/character/${x.slug}`, name: x.name, n }))} />
      {list.length ? (
        <FigureWall
          faces={list.map((f) => faceOf(f))}
          line={line}
          total={all.length}
          pages={
            pages > 1 && (
              <nav aria-label="Pages" className="deck-pages">
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                  <Link prefetch={false} key={p} href={href(p)} aria-current={p === page ? "page" : undefined}>
                    {p}
                  </Link>
                ))}
              </nav>
            )
          }
        />
      ) : (
        <p className="deck-none">No {l.name} figures in stock anywhere yet.</p>
      )}
      <EbayStrip className="mt-10" placement={`line_${line}`} queries={lineQueries(l.name)} figures={list} title={`${l.name} on eBay`} />
    </div>
  );
}
