"use client";
import type { RegionCode } from "@/site";
import { dayToDate } from "@/lib/history";
import { money } from "@/lib/format";
import { windowPoints } from "@/lib/history-access";
import type { WeekOfHistory } from "@/lib/history-week";
import { changeText, HistoryRanges } from "./HistoryRanges";

type Series = [number, number][];
/** /h/<slug>: every region's full series, asked for by a Premium member's browser only. */
type Full = { series: Partial<Record<RegionCode, Series>> };

/** The lowest orderable price over time, as a step line under the 1D to All buttons (HistoryRanges.tsx). `compact`: the quick view's
 *  plain 110px line (owner, 2026-12-28), nothing at all when there is no history to draw. */
export function PriceHistory({ history, slug, region, today, compact = false }: { history: WeekOfHistory | undefined; slug: string; region: RegionCode; today: number; compact?: boolean }) {
  if (!history || history.recorded < 2) {
    if (compact) return null;
    return <p className="text-sm text-soft">Price history starts the day we first saw this figure; check back in a few days.</p>;
  }
  return (
    <>
      {compact && <h3 className="mb-1 text-base font-bold">Price history</h3>}
      <HistoryRanges<Full> recorded={history.recorded} since={history.since} src={`/h/${slug}`}>
        {(days, full) => <Line points={windowPoints(full?.series[region] ?? history.week, today, days + 1)} region={region} today={today} days={days} compact={compact} />}
      </HistoryRanges>
    </>
  );
}

function Line({ points, region, today, days, compact }: { points: Series; region: RegionCode; today: number; days: number; compact: boolean }) {
  const pts = [...points, [today, points[points.length - 1][1]] as [number, number]];
  const change = changeText(pts[0][1], pts[pts.length - 1][1], Math.min(days, Math.max(1, today - pts[0][0])));
  const x0 = pts[0][0];
  const x1 = Math.max(today, x0 + 1);
  const ys = pts.map((p) => p[1]);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const W = 600;
  const H = 140;
  const X = (d: number) => ((d - x0) / (x1 - x0)) * (W - 20) + 10;
  const Y = (v: number) => (hi === lo ? H / 2 : H - 16 - ((v - lo) / (hi - lo)) * (H - 36));
  let d = `M${X(pts[0][0])},${Y(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += ` H${X(pts[i][0])} V${Y(pts[i][1])}`;
  if (compact)
    return (
      <figure>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-soft">
          <span>{change}</span>
          <span>
            low {money(lo, region)} · high {money(hi, region)}
          </span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-1 h-[110px] w-full" role="img" aria-label={`Lowest price from ${money(lo, region)} to ${money(hi, region)} since ${dayToDate(x0)}`}>
          <path d={d} fill="none" stroke="rgb(var(--pink))" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <figcaption className="flex justify-between text-xs text-soft">
          <span>{dayToDate(x0)}</span>
          <span>today</span>
        </figcaption>
      </figure>
    );
  return (
    <figure>
      <p className="mb-1 text-sm text-soft">{change}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full" role="img" aria-label={`Lowest price from ${money(lo, region)} to ${money(hi, region)} since ${dayToDate(x0)}`}>
        <defs>
          <linearGradient id={`g-${region}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="rgb(var(--pink))" stopOpacity=".35" />
            <stop offset="1" stopColor="rgb(var(--pink))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} V${H} H${X(pts[0][0])} Z`} fill={`url(#g-${region})`} />
        <path d={d} fill="none" stroke="rgb(var(--pink))" strokeWidth="3" strokeLinejoin="round" />
        {pts.slice(0, -1).map(([dd, v]) => (
          <circle key={dd} cx={X(dd)} cy={Y(v)} r="4" fill="rgb(var(--card))" stroke="rgb(var(--pink))" strokeWidth="2.5" />
        ))}
      </svg>
      <figcaption className="mt-1 flex justify-between text-xs text-soft">
        <span>{dayToDate(x0)}</span>
        <span>
          low {money(lo, region)} · high {money(hi, region)}
        </span>
        <span>today</span>
      </figcaption>
    </figure>
  );
}
