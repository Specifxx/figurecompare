// The dated seed of what is hot (lib/hype-score.ts): figures that best-seller lists name, read by hand. Each counts for 60 days
// after `seen`, then lapses by itself, so an old entry can stay in the file without holding a figure up. The shops' own
// best-seller lists (data/public/hype.json) are the daily signal. A ranking aid only: a seed never matches a listing to a
// figure and never touches a price. Refresh it from a real list; never pad it.
import type { HypeSeed } from "@/lib/hype-score";

const FUNKO_BEST = "funko.com best sellers (funko.com/new-featured/best-sellers, read 2026-12-09)";

export const HYPE_SEEDS: HypeSeed[] = [
  // Funko's own best-seller list, read 2026-12-09: KPop Demon Hunters' Rumi is its number one; the line's other Pops ride with it.
  { match: /funko.*k-?\s*-?\s*pop demon hunters|funko.*k - demon hunters/i, source: FUNKO_BEST, seen: "2026-12-09" },
  { match: /funko.*dan da dan.*\bjiji\b/i, source: FUNKO_BEST, seen: "2026-12-09" },
  { match: /funko.*demon slayer.*shinobu/i, source: FUNKO_BEST, seen: "2026-12-09" },
  { match: /funko.*solo leveling.*baek yoonho/i, source: FUNKO_BEST, seen: "2026-12-09" },
];
