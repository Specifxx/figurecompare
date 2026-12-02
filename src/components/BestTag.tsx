"use client";
// The "Best price" tag on the cheapest row (owner, 2026-11-18), with an optional "i" hint:
// the title and aria-label carry the text for a pointer and a screen reader, a tap shows it as a muted line on a phone.
// `big` (DexCompare mobile review, BUG-02, 2026-12-02): the cheapest row, whoever it is — a plain store, eBay or
// Amazon — gets a big BEST PRICE badge, so the cheapest price is unmissable on a phone.
import { useState } from "react";
import { BEST_PRICE_TAG } from "@/lib/best-tag";

export function BestTag({ hint, big = false }: { hint?: string | null; big?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="inline-flex flex-wrap items-center gap-1" data-best-tag>
      {big ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-buy px-2.5 py-1 text-xs font-bold leading-none text-white">★ BEST PRICE</span>
      ) : (
        <span className="chip bg-line/50 text-soft">{BEST_PRICE_TAG}</span>
      )}
      {hint && (
        <>
          <button
            type="button"
            title={hint}
            aria-label={hint}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-6 min-h-6 w-6 min-w-6 items-center justify-center rounded-full border border-line text-xs font-semibold leading-none text-soft hover:border-soft"
          >
            i
          </button>
          {open && (
            <span role="note" className="basis-full text-xs font-normal text-soft">
              {hint}
            </span>
          )}
        </>
      )}
    </span>
  );
}
