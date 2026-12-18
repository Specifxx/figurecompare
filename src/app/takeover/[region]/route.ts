// The takeover pop-up's tiles for one region (lib/takeover-tiles.ts): one static JSON per region and release (force-static, every
// region prerendered), fetched by components/SiteTakeover.tsx only when the pop-up is due, so no page carries the tiles.
import { ACTIVE_REGIONS } from "@/lib/regions";
import { takeoverFor } from "@/lib/takeover-tiles";
import type { RegionCode } from "@/site";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return ACTIVE_REGIONS.map((r) => ({ region: r.code.toLowerCase() }));
}

export function GET(_req: Request, { params }: { params: { region: string } }) {
  const r = ACTIVE_REGIONS.find((x) => x.code.toLowerCase() === params.region);
  if (!r) return new Response("Not found", { status: 404 });
  return new Response(JSON.stringify(takeoverFor(r.code as RegionCode)), {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
