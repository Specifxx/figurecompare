import type { Metadata } from "next";
import { EbayStrip, lineQueries } from "@/components/EbayStrip";
import { LinePills } from "@/components/list/LinePills";
import { ListCard } from "@/components/list/ListCard";
import { PageHead } from "@/components/Section";
import { fanOf } from "@/lib/line-list";
import { figuresOfSeries, liveSeries } from "@/lib/series";

export const metadata: Metadata = {
  title: "Anime figures by series: Nendoroid, figma & POP UP PARADE prices",
  description: "Every anime and game series with enough figures to compare: Hatsune Miku, hololive, Fate, Jujutsu Kaisen and more, priced across real figure stores.",
  alternates: { canonical: "/series" },
};

export default function SeriesIndex() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region fan={fanOf(liveSeries().flatMap((s) => figuresOfSeries(s.slug).slice(0, 1)))} title="Figures by series" sub={<p>Every series with enough Nendoroid, figma and POP UP PARADE figures to compare, most figures first.</p>} />
      <LinePills />
      <div className="line-up">
        {liveSeries().map((s) => (
          <ListCard key={s.slug} href={`/series/${s.slug}`} name={s.name} sub={`${figuresOfSeries(s.slug).length} figures · ${s.about}`} figures={figuresOfSeries(s.slug)} />
        ))}
      </div>
      <EbayStrip className="mt-10" placement="series_index" queries={lineQueries("Nendoroid")} />
    </div>
  );
}
