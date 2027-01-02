import type { Metadata } from "next";
import { REGIONS } from "@/site";
import { getMeta, preorders, preordersIn } from "@/lib/data";
import { preorderLine } from "@/lib/answer-lines";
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
  title: "Figure pre-orders: compare prices",
  description: "Nendoroid, figma and POP UP PARADE pre-orders open now, with every store's pre-order price compared in your region.",
  alternates: { canonical: "/preorders" },
};

export default function Preorders() {
  const checkedAt = getMeta()?.updatedAt;
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region
        fan={fanOf(preorders())}
        title="Figure pre-orders"
        sub={
          <>
            <AnswerLine say={(r) => preorderLine(rankFigures(preordersIn(r, 96), r), r, checkedAt)} />
            Pre-orders open now, most stores first. Lock in the lowest pre-order price before it sells out.
          </>
        }
      />
      <LinePills />
      {REGIONS.map((r) => {
        const list = preordersIn(r.code, 96);
        return (
          <div key={r.code} className={`rp rp-${r.code}`}>
            {list.length ? <FigureWall faces={list.map((f) => faceOf(f, r.code))} region={r.code} only="pre" order="Most stores first" /> : <p className="deck-none">No pre-orders open {r.phrase} right now.</p>}
          </div>
        );
      })}
      <FamilyCluster kind="preorder" />
      <EbayStrip className="mt-10" placement="preorders" queries={SITE_QUERIES} figures={preorders().slice(0, 30)} />
    </div>
  );
}
