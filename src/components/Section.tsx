import Link from "next/link";
import type { ReactNode } from "react";
import { RegionLine } from "./RegionLine";

export function Section({ title, href, more, children }: { title: string; href?: string; more?: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <h2 className="h-display text-xl sm:text-2xl">{title}</h2>
        {href && (
          <Link prefetch={false} href={href} className="text-sm font-semibold text-pink-deep hover:underline">
            {more ?? "See all"} →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** A page's head. With `fan` (three of the page's own figures, lib/line-list.ts `fanOf`) their photos stand beside it on wide windows. */
export function PageHead({ region, title, sub, fan }: { /** The page shows prices: a small region switch under its words. */ region?: boolean; title: string; sub?: ReactNode; emoji?: string; fan?: { img: string; name: string }[] }) {
  if (fan)
    return (
      <header className="list-head">
        <div className="list-words">
          <h1 className="h-display">{title}</h1>
          {sub && <div className="mt-2 text-soft">{sub}</div>}
          {region && <RegionLine />}
        </div>
        {fan.length === 3 && (
          <div className="list-fan" aria-hidden="true">
            {fan.map((f) => (
              <div key={f.img}>
                <img src={f.img} alt={f.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="text-transparent" />
              </div>
            ))}
          </div>
        )}
      </header>
    );
  return (
    <header className="relative mb-6 mt-6">
      <h1 className="h-display text-3xl leading-tight sm:text-4xl">{title}</h1>
      {sub && <div className="mt-2 max-w-2xl text-soft">{sub}</div>}
      {region && <RegionLine />}
    </header>
  );
}
