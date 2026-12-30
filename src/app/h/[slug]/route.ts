// The full price history of one figure, every region: a static file a Premium member's browser asks for when it opens 30D, 3M or All
// (components/HistoryRanges.tsx). Pages and /q carry the last 7 days only. The stores' own prices, never eBay's or Amazon's.
import { getFigure, getFigures, getHistory } from "@/lib/data";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return getFigures().map((f) => ({ slug: f.slug }));
}

export function GET(_req: Request, { params }: { params: { slug: string } }) {
  const f = getFigure(params.slug);
  if (!f) return new Response("Not found", { status: 404 });
  return Response.json({ series: getHistory()[f.jan] ?? {} }, { headers: { "X-Robots-Tag": "noindex" } });
}
