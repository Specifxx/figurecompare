import type { Metadata } from "next";
import { REGIONS } from "@/site";
import { getMeta, preorders, preordersIn } from "@/lib/data";
import { preorderLine } from "@/lib/answer-lines";
import { rankFigures } from "@/lib/home-demand";
import { AnswerLine } from "@/components/AnswerLine";
import { TileGrid } from "@/components/FigureTile";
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
      <PageHead
        emoji="📅"
        title="Figure pre-orders"
        sub={
          <>
            <AnswerLine say={(r) => preorderLine(rankFigures(preordersIn(r, 96), r), r, checkedAt)} />
            Pre-orders open now, most stores first. Lock in the lowest pre-order price before it sells out.
          </>
        }
      />
      {REGIONS.map((r) => {
        const list = preordersIn(r.code, 96);
        return (
          <div key={r.code} className={`rp rp-${r.code}`}>
            {list.length ? <TileGrid figures={list} region={r.code} /> : <p className="sticker p-6 text-center text-soft">No pre-orders open {r.phrase} right now.</p>}
          </div>
        );
      })}
      <FamilyCluster kind="preorder" />
      <EbayStrip className="mt-10" placement="preorders" queries={SITE_QUERIES} figures={preorders().slice(0, 30)} />
    </div>
  );
}
