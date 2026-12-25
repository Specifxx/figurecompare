import type { LineKey } from "@/site";
import { figuresOfLine, hypePoints, storeCount } from "./data";
import type { Figure } from "./types";

/** A line's figures, what is hot now first (lib/hype-score.ts, 2026-12-09), then most-stocked (ties by name). */
export function lineFigures(line: LineKey): Figure[] {
  return figuresOfLine(line).sort((a, b) => hypePoints(b) - hypePoints(a) || storeCount(b) - storeCount(a) || a.name.localeCompare(b.name));
}

/** The three photos fanned beside a list's title: its first figures with a photo, one per line first so a mixed list shows its mix. */
export function fanOf(figures: Figure[]): { img: string; name: string }[] {
  const withPhoto = figures.filter((f) => f.img);
  const lines = new Set<string>();
  const first = withPhoto.filter((f) => !lines.has(f.line) && lines.add(f.line));
  return [...first, ...withPhoto.filter((f) => !first.includes(f))].slice(0, 3).map((f) => ({ img: f.img!, name: f.name }));
}
