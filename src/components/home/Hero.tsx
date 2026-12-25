import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { FigureImage } from "@/components/FigureImage";
import type { RegionCode } from "@/site";
import { bestIn } from "@/lib/data";
import { money } from "@/lib/format";
import type { Figure } from "@/lib/types";

// The home page's hero: ONE FULL SCREEN (owner, 2026-12-25: "just one massive screen, and it filled up the entire screen";
// DECISIONS.md). The words and the search on a lit stage, `hand` (real figures, HeroHand) on a turntable under them, `ways` as a glass
// bar over its foot. Server components; the light and the motion are globals.css `show:start`.
export function Hero({ children, hand, ways }: { children: ReactNode; hand?: ReactNode; ways?: ReactNode }) {
  return (
    <section className="hero hero-full">
      <div className="show-stage" aria-hidden="true">
        <div className="show-beam" />
        <div className="show-spots" />
        <div className="show-table" />
      </div>
      <div className="hero-in px-4">{children}</div>
      {hand}
      {ways}
    </section>
  );
}

/** What is hot in one region today, fanned in 3D on lit cards: each a plain link to its page, with the quick view's data attributes. */
export function HeroHand({ figures, region }: { figures: Figure[]; region: RegionCode }) {
  const ready = figures.filter((f) => f.img && bestIn(f, region));
  const shown = ready.slice(0, ready.length >= 5 ? 5 : ready.length >= 3 ? 3 : 0);
  if (!shown.length) return null;
  const mid = (shown.length - 1) / 2;
  return (
    <ul role="list" className="show-hand" aria-label="Hot right now">
      {shown.map((f, n) => (
        <li key={f.slug} style={{ "--i": n - mid, "--a": Math.abs(n - mid) } as CSSProperties}>
          <Link prefetch={false} href={`/figure/${f.slug}`} data-qv={f.slug} data-qv-name={f.name} data-qv-line={f.line} data-qv-img={f.img || undefined} className="show-card">
            <FigureImage src={f.img} alt={f.name} line={f.line} className="show-img" />
            <span className="show-name">{f.name}</span>
            <span className="show-price">{money(bestIn(f, region)!.offer.p, region)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// The ways in, drawn like the bottom nav's icons (24×24, round strokes, currentColor).
const SHAPES = {
  pop: "M7 9a5 5 0 0 1 10 0v2a5 5 0 0 1-10 0zM9 15.5 8 21h8l-1-5.5M10 10h.01M14 10h.01",
  toy: "M7.5 9 7 3l3 4h4l3-4-.5 6M6 12a6 6 0 0 0 12 0 6 6 0 0 0-12 0zM10 12h.01M14 12h.01M10 15h4",
  figure: "M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 9v6M6 11l6-1 6 1M9 21l3-6 3 6",
  tag: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01",
  calendar: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 3v4M8 3v4M3 10h18",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
};
const WAYS: { href: string; label: string; icon: keyof typeof SHAPES }[] = [
  { href: "/funko-pop", label: "Funko Pop!", icon: "pop" },
  { href: "/pop-mart", label: "Pop Mart", icon: "toy" },
  { href: "/nendoroid", label: "Nendoroid", icon: "figure" },
  { href: "/deals", label: "Deals", icon: "tag" },
  { href: "/preorders", label: "Pre-orders", icon: "calendar" },
  { href: "/series", label: "By series", icon: "list" },
];

export function WaysIn() {
  return (
    <nav aria-label="Popular pages" className="ways">
      {WAYS.map((w) => (
        <Link key={w.href} prefetch={false} href={w.href} className="way">
          <span className="way-icon">
            <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={SHAPES[w.icon]} />
            </svg>
          </span>
          <span className="min-w-0">{w.label}</span>
        </Link>
      ))}
    </nav>
  );
}
