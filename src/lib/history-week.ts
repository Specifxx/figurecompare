// The part of a price history everyone gets (lib/history-access.ts): used by the page and the quick view's file, on the server.
import { dayToDate } from "./history";
import { recordedDays, windowPoints } from "./history-access";

type Series = [number, number][];

/** What a page or the quick view carries of a region's series: the last 7 days, and how far back the record goes (owner, 2026-12-30). */
export interface WeekOfHistory {
  week: Series;
  recorded: number;
  since: string;
}
export const weekOfHistory = (series: Series | undefined, today: number): WeekOfHistory | undefined =>
  series?.length ? { week: windowPoints(series, today), recorded: recordedDays(series, today), since: dayToDate(series[0][0]) } : undefined;
