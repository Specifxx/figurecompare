"use client";

import { useRegion } from "@/components/RegionPicker";
import { ToolPage } from "@/components/plans/ToolPage";
import type { ToolId, ToolView } from "@/lib/gold-tools";
import { REGIONS, type RegionCode } from "@/site";

/** One tool for the visitor's own region: the page is one static file carrying every region's first rows, the browser picks. */
export function ToolSwitch({ id, markets }: { id: ToolId; markets: Partial<Record<RegionCode, { preview: ToolView; through: string }>> }) {
  const code = useRegion();
  const mine = markets[code];
  const r = REGIONS.find((x) => x.code === code)!;
  return <ToolPage key={`${id}-${code}`} id={id} market={code} marketLabel={r.name} region={code} preview={mine?.preview ?? null} through={mine?.through ?? null} />;
}
