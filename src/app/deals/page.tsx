import { PremiumLine } from "@/components/plans/PremiumLine";
import type { Metadata } from "next";
import Link from "next/link";
import { CORE_SALES, salesInSeason } from "@/lib/sale-seasons";
import { REGIONS } from "@/site";
import { dealsIn, getMeta, popular } from "@/lib/data";
import { dealsLine } from "@/lib/answer-lines";
import { rankFigures } from "@/lib/home-demand";
import { AnswerLine } from "@/components/AnswerLine";
import { faceOf } from "@/components/FigureTile";
import { FigureWall } from "@/components/list/FigureWall";
import { LinePills } from "@/components/list/LinePills";
import { fanOf } from "@/lib/line-list";
import { PageHead } from "@/components/Section";
import { EbayStrip, SITE_QUERIES } from "@/components/EbayStrip";
import { FamilyCluster } from "@/components/FamilyCluster";

export const metadata: Metadata = {
  title: "Anime figure deals today",
  description: "Nendoroid, figma and POP UP PARADE figures where the cheapest store is at least 10% under the dearest, in stock today. Per region, updated daily.",
  alternates: { canonical: "/deals" },
};

export default function Deals() {
  const checkedAt = getMeta()?.updatedAt;
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region
        fan={fanOf(dealsIn("US", 48).map((d) => d.f))}
        title="Figure deals today"
        sub={
          <>
            {/* The two most wanted deals first, never the widest gap (AI answers, 2026-12-22; lib/answer-lines.ts). */}
            <AnswerLine say={(r) => dealsLine(rankFigures(dealsIn(r, 48).map((d) => d.f), r), r, checkedAt)} />
            In stock figures where the cheapest store is at least 10% under the dearest one in your region.
          </>
        }
      />
      {/* The seasonal sale pages in season: this page is their way in (crawl audit, 2026-12-22: only the sitemap led to them). */}
      <p className="mb-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {salesInSeason(CORE_SALES, new Date().toISOString().slice(0, 10)).map((s) => (
          <Link key={s.slug} href={`/${s.slug}`} prefetch={false} className="font-semibold text-accent underline-offset-2 hover:underline">{s.linkLabel}</Link>
        ))}
        <Link href="/is-this-a-good-price" prefetch={false} className="font-semibold text-accent underline-offset-2 hover:underline">Is this a good price?</Link>
      </p>
      <LinePills />
      {REGIONS.map((r) => {
        const deals = dealsIn(r.code, 48).map((d) => d.f);
        return (
          <div key={r.code} className={`rp rp-${r.code}`}>
            {deals.length ? <FigureWall faces={deals.map((f) => faceOf(f, r.code))} region={r.code} only="gap" order="Widest price gap first" /> : <p className="deck-none">No deals {r.phrase} today. Check back after tomorrow&apos;s price check.</p>}
          </div>
        );
      })}
      <PremiumLine at="deals" />
      <FamilyCluster kind="deal" />
      <EbayStrip className="mt-10" placement="deals" queries={SITE_QUERIES} figures={popular(30)} />
    </div>
  );
}
