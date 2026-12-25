// A line's whole price list for one region (components/list/FigureWall.tsx): one static JSON per line, region and release, fetched only when a
// visitor uses the list's own search, filter or order. Static like the search index, so it never runs a function.
import { LINES, LINE_BY_KEY, REGIONS, type LineKey } from "@/site";
import { faceOf } from "@/components/FigureTile";
import { lineFigures } from "@/lib/line-list";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return LINES.flatMap((l) => REGIONS.map((r) => ({ line: l.key, region: r.code.toLowerCase() })));
}

export function GET(_req: Request, { params }: { params: { line: string; region: string } }) {
  const r = REGIONS.find((x) => x.code.toLowerCase() === params.region);
  if (!r || !LINE_BY_KEY[params.line as LineKey]) return new Response("Not found", { status: 404 });
  const faces = lineFigures(params.line as LineKey).filter((f) => f.offers[r.code]?.length).map((f) => faceOf(f, r.code));
  return new Response(JSON.stringify(faces), {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
