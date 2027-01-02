"use client";
// A small region switch for the places a visitor reads prices: under a list page's title, above an item's price rows, in the quick view and in the
// footer (owner, 2027-01-02: "there should be some more small areas that helps the users switch regions in our websites").
// It calls the header's own setRegion, so the page reprices in place and the pick is remembered. The regions are ACTIVE_REGIONS: one added or dropped
// needs no change here.
import type { ReactNode } from "react";
import { ACTIVE_REGIONS } from "@/lib/regions";
import { REGIONS, type RegionCode } from "@/site";
import { Flag } from "./Flag";
import { setRegion, useRegion } from "./RegionPicker";

/** Which of the small switches was used (GA4 region_line). Best-effort. */
function told(to: string, place: string) {
  try {
    (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.("event", "region_line", { to, place });
  } catch {
    /* blocked */
  }
}

/** The flag and name of the region, with the browser's own menu laid over them: 44px to a finger, 32px to the eye. */
function Pill({ place, flag, name, value, options, onPick }: { place: string; flag: ReactNode; name: string; value: string; options: { id: string; name: string }[]; onPick: (to: string) => void }) {
  return (
    <label data-region-select={place} title="Change region" className="relative inline-flex h-8 max-w-full cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold normal-case tracking-normal transition-colors border-line bg-card text-ink focus-within:border-pink hover:border-pink">
      {flag}
      {name}
      <svg viewBox="0 0 20 20" width="12" height="12" className="text-pink" aria-hidden="true">
        <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <select
        aria-label="Change region"
        value={value}
        onChange={(e) => {
          told(e.target.value, place);
          onPick(e.target.value);
        }}
        className="absolute inset-x-0 -inset-y-1.5 w-full cursor-pointer text-base opacity-0"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function RegionSelect({ place }: { place: string }) {
  const region = useRegion();
  const name = REGIONS.find((r) => r.code === region)?.name ?? region;
  return <Pill place={place} flag={<Flag code={region} />} name={name} value={region} options={ACTIVE_REGIONS.map((r) => ({ id: r.code, name: r.name }))} onPick={(to) => setRegion(to as RegionCode)} />;
}

/** "Your region" on a list and in the footer, "Prices for" above an item's rows. */
export function RegionLine({ place = "list", className = "mt-3" }: { place?: "list" | "prices" | "footer"; className?: string }) {
  return (
    <div data-region-line={place} className={`flex min-h-8 items-center gap-2 text-sm text-soft ${className}`}>
      <span>{place === "prices" ? "Prices for" : "Your region"}</span>
      <RegionSelect place={place} />
    </div>
  );
}
