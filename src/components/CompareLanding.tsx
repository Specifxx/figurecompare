// One shared render for the "Compare [thing] prices" landing pages (lib/compare-pages.ts):
// intro with real counts, per-region Popular now / Biggest savings / Highest-priced
// rows, a compare-by-line row, and a printed FAQ with FAQPage JSON-LD. Every
// region's prices are in the HTML (the site's one-URL-per-page design); the
// visitor's region is picked in the browser, so each region's rows sit in its
// own .rp block, as on /deals.
import Link from "next/link";
import { REGION_BY_CODE } from "@/site";
import { AnswerLine } from "./AnswerLine";
import { TileGrid } from "./FigureTile";
import { PageHead, Section } from "./Section";
import { EbayStrip, SITE_QUERIES, lineQueries } from "./EbayStrip";
import { Crumbs, JsonLd, faqLd } from "@/lib/seo";
import { SITE } from "@/site";
import { compareFigures, compareLineLinks, type ComparePageData } from "@/lib/compare-pages";
import { wantedLine } from "@/lib/answer-lines";
import { getMeta } from "@/lib/data";
import { rankFigures } from "@/lib/home-demand";

function itemListLd(page: ComparePageData) {
  const us = page.sections.find((s) => s.region === "US");
  const items = (us?.popular ?? []).slice(0, 10);
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, url: `${SITE.url}/figure/${f.slug}` })),
  };
}

export function CompareLanding({ page }: { page: ComparePageData }) {
  const { def, stats, sections, faq } = page;
  const lines = compareLineLinks();
  const figures = compareFigures(def.scope);
  const checkedAt = getMeta()?.updatedAt;
  const itemList = itemListLd(page);
  const regionPhrase = (code: string) => REGION_BY_CODE[code as keyof typeof REGION_BY_CODE].phrase;
  // The eBay strip's searches, per page (owner rule: an eBay strip on every page but the legal ones).
  const queries =
    def.slug === "compare-funko-pop-prices"
      ? lineQueries("Funko Pop!")
      : def.slug === "compare-pop-mart-prices"
        ? lineQueries("Pop Mart")
        : def.slug === "compare-labubu-prices"
          ? [
              { label: "Labubu", q: "Pop Mart Labubu" },
              { label: "Labubu blind boxes", q: "Labubu blind box" },
              { label: "The Monsters", q: "Pop Mart The Monsters" },
            ]
          : SITE_QUERIES;
  const ebayFigures = (sections.find((s) => s.region === "US")?.popular ?? []).slice(0, 10);
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Crumbs items={[{ name: def.h1, path: `/${def.slug}` }]} />
      <PageHead region
        title={def.h1}
        sub={
          <p>
            <AnswerLine say={(r) => wantedLine(rankFigures(figures, r), r, checkedAt)} />
            {def.about} {stats.total.toLocaleString("en-US")} {def.keyword} compared across {stats.stores} real stores
            {stats.regions.length > 0 &&
              `, ${stats.regions.map((c) => `${stats.inStockByRegion[c]?.toLocaleString("en-US")} in stock ${regionPhrase(c)}`).join(", ")}`}
            , matched by barcode. Prices show for your region; change it at the top.
          </p>
        }
      />
      {sections.map((s) => (
        <div key={s.region} className={`rp rp-${s.region}`}>
          {s.popular.length > 0 && (
            <Section title={`Popular now ${regionPhrase(s.region)}`}>
              <TileGrid figures={s.popular} region={s.region} />
            </Section>
          )}
          {s.deals.length > 0 && (
            <Section title={`Biggest savings ${regionPhrase(s.region)}`} href="/deals" more="All deals">
              <TileGrid figures={s.deals} region={s.region} />
            </Section>
          )}
          {s.dearest.length > 0 && (
            <Section title={`Highest-priced in stock ${regionPhrase(s.region)}`}>
              <TileGrid figures={s.dearest} region={s.region} />
            </Section>
          )}
        </div>
      ))}
      <nav aria-label="Compare by line" className="mt-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-soft">Compare by line</p>
        <ul className="flex flex-wrap gap-1.5">
          {lines.map((l) => (
            <li key={l.href}>
              <Link prefetch={false} href={l.href} className="chip border border-line bg-card px-3 py-1 text-sm text-ink hover:border-pink">
                {l.name} <span className="text-soft">{l.n.toLocaleString("en-US")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section className="mt-10">
        <h2 className="h-display mb-3 text-xl sm:text-2xl">Frequently asked questions</h2>
        <dl>
          {faq.map(([q, a]) => (
            <div key={q} className="mb-4">
              <dt className="font-semibold">{q}</dt>
              <dd className="mt-1 text-soft">{a}</dd>
            </div>
          ))}
        </dl>
        <JsonLd data={faqLd(faq)} />
        {itemList && <JsonLd data={itemList} />}
      </section>
      <EbayStrip className="mt-10" placement={`compare_${def.slug}`} queries={queries} figures={ebayFigures} title={`${def.h1.replace("Compare ", "")} on eBay`} />
    </div>
  );
}
