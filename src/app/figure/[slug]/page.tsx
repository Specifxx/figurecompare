import { barcodeLabel } from "@/lib/jan";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LINE_BY_KEY, REGIONS, SITE, type RegionCode } from "@/site";
import { bestIn, figuresOfLine, getEbay, getFigure, figureIndexed, getFigures, getHistory, regionsOf, spreadIn, storeCount, storeName, getFx, getMeta } from "@/lib/data";
import { dayNumber, lowestOrderable } from "@/lib/history";
import { lowBadge, lowBadgeText } from "@/lib/low-badge";
import { decimal, money, niceDate, pct } from "@/lib/format";
import { storeUrl, ebayAffiliateUrl, subId } from "@/lib/affiliate";
import { isCheckoutLink } from "@/lib/checkout-link";
import { FigureImage } from "@/components/FigureImage";
import { PriceTable } from "@/components/PriceTable";
import { PriceHistory } from "@/components/Sparkline";
import { RegionTabs } from "@/components/RegionPicker";
import { TileGrid } from "@/components/FigureTile";
import { OutLink } from "@/components/OutLink";
import { PaidAlt } from "@/components/PaidAlt";
import { paidAlternativeFor } from "@/lib/paid-alternative";
import { ShareButton } from "@/components/ShareButton";
import { shareTexts } from "@/lib/share-texts";
import { ReportPrice } from "@/components/ReportForms";
import { FigureAlert } from "@/components/FigureAlert";
import { ALERT_SITE_KEY, alertPrices } from "@/lib/alert-feed";
import { EbayButton, EbayStrip, lineQueries } from "@/components/EbayStrip";
import { seriesOf } from "@/lib/series";
import { charactersOf } from "@/lib/characters";
import { JsonLd, breadcrumbLd } from "@/lib/seo";
import { fxNote } from "@/lib/fx-note";
import { convertYen } from "@/lib/fx";

// Prerendered at build, one static file per figure; a slug the release does
// not know is a 404, never a render on request.
export const dynamicParams = false;
export function generateStaticParams() {
  return getFigures().map((f) => ({ slug: f.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const f = getFigure(params.slug);
  if (!f) return {};
  const n = storeCount(f);
  const bc = barcodeLabel(f);
  const us = bestIn(f, "US");
  const title = `${f.name} price: compare ${n} store${n === 1 ? "" : "s"}`;
  const description = `${f.name} prices across ${n} figure stores${us ? `, from ${money(us.offer.p, "US")} in the US` : ""}. In stock, pre-order and sold-out listings matched by barcode (${bc.name} ${bc.code}), updated daily.`;
  return {
    title,
    description,
    alternates: { canonical: `/figure/${f.slug}` },
    robots: figureIndexed(f) ? undefined : { index: false, follow: true },
    openGraph: { title, description, url: `/figure/${f.slug}`, images: f.img ? [{ url: f.img }] : undefined },
  };
}

export default function FigurePage({ params }: { params: { slug: string } }) {
  const f = getFigure(params.slug);
  const bc = f ? barcodeLabel(f) : { name: "JAN", code: "" };
  if (!f) notFound();
  const line = LINE_BY_KEY[f.line];
  const regions = regionsOf(f);
  const meta = getMeta();
  const ebay = getEbay()[f.jan] ?? {};
  const history = getHistory()[f.jan] ?? {};
  const today = dayNumber(new Date().toISOString().slice(0, 10));
  const siblings = figuresOfLine(f.line)
    .filter((x) => x.jan !== f.jan)
    .sort((a, b) => storeCount(b) - storeCount(a))
    .slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: f.name,
    gtin13: f.jan,
    brand: { "@type": "Brand", name: line.maker },
    category: `Anime figures > ${line.name}`,
    image: f.img ?? undefined,
    url: `${SITE.url}/figure/${f.slug}`,
    offers: regions
      .map((r) => {
        const orderable = (f.offers[r] ?? []).filter((o) => o.st !== "out");
        if (!orderable.length) return null;
        const ps = orderable.map((o) => o.p);
        return {
          "@type": "AggregateOffer",
          priceCurrency: REGIONS.find((x) => x.code === r)!.currency,
          lowPrice: decimal(Math.min(...ps), r),
          highPrice: decimal(Math.max(...ps), r),
          offerCount: orderable.length,
          availability: orderable.some((o) => o.st === "in") ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
          // Prices refresh on the daily import: good until tomorrow (schema.org priceValidUntil).
          priceValidUntil: new Date(Date.now() + 86400e3).toISOString().slice(0, 10),
        };
      })
      .filter(Boolean),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-4 md:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <JsonLd data={breadcrumbLd([{ name: line.name, path: `/${line.key}` }, { name: f.name, path: `/figure/${f.slug}` }])} />
      <nav aria-label="Breadcrumb" className="mb-3 text-sm text-soft">
        <Link prefetch={false} href="/" className="hover:text-pink-deep">Home</Link> ›{" "}
        <Link prefetch={false} href={`/${line.key}`} className="hover:text-pink-deep">{line.name}</Link> ›{" "}
        <span className="text-ink">{f.name}</span>
      </nav>

      {/* Phones (2026-12-07): the photo is a small plate beside the name (floated), so the name, the price and the buy button
          are on the first screen; from md the two columns as before. */}
      <section className="flow-root md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-6">
        <div className="relative float-left mb-2 mr-3 w-28 md:float-none md:m-0 md:w-auto">
          <div className="sticker relative overflow-hidden bg-white">
            <FigureImage src={f.img} alt={f.name} line={f.line} eager className="relative aspect-square w-full object-contain p-1.5 md:p-6" />
          </div>
          <p className="mt-2 hidden text-center text-xs text-soft md:block">Photo from a store listing.</p>
        </div>

        <div>
          <div className="flex flex-wrap gap-1.5">
            <span className="chip bg-ink text-bg">{line.name}{f.number ? ` No. ${f.number}` : ""}</span>
            <span className="chip hidden border border-line bg-card text-soft sm:inline-flex">{line.maker}</span>
            <span className="chip hidden border border-line bg-card text-soft sm:inline-flex">{bc.name} {bc.code}</span>
            {seriesOf(f).map((x) => (
              <Link prefetch={false} key={x.slug} href={`/series/${x.slug}`} className="chip border border-line bg-card text-ink hover:border-pink">
                {x.name}
              </Link>
            ))}
            {charactersOf(f).slice(0, 2).map((x) => (
              <Link prefetch={false} key={x.slug} href={`/character/${x.slug}`} className="chip border border-line bg-card text-ink hover:border-pink" title={`Every ${x.name} figure`}>
                {x.name}
              </Link>
            ))}
          </div>
          <h1 className="h-display mt-2 text-xl leading-tight sm:text-3xl md:text-4xl">{f.name} price</h1>
          <div className="clear-left md:hidden" />
          <ShareButton title={f.name} path={`/figure/${f.slug}`} texts={shareTexts(f)} className="mt-3" />

          {regions.length > 1 && (
            <div className="mt-3">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-soft">Prices in</p>
              <RegionTabs available={regions} />
            </div>
          )}

          {REGIONS.map((r) => {
            const b = bestIn(f, r.code);
            const s = spreadIn(f, r.code);
            const pick = ebay[r.code];
            // The cheapest-price header matches the table (DexCompare mobile review, 2026-12-02): eBay's delivered
            // price, when genuinely under the cheapest store (the same 25% guard as PriceTable's winner), is the
            // header's cheapest, with the big BEST PRICE badge. Not the Japan table (converted yen).
            const ebayBest = r.code !== "JP" && !!pick && pick.p > 0 && !!b && pick.p < b.offer.p && pick.p >= b.offer.p * 0.75;
            const heroHref = b ? storeUrl(b.offer.s, b.offer.u) : "";
            const heroCheckout = !!b && isCheckoutLink(heroHref);
            const ebayHref = pick ? ebayAffiliateUrl(pick.u, subId(r.code, "hero", f.jan)) : "";
            return (
              <div key={r.code} className={`rp rp-${r.code} mt-4`}>
                {b ? (
                  <div className="sticker relative overflow-hidden bg-card p-4">
                    <p className="text-sm font-bold text-soft">
                      Cheapest {r.phrase} {b.offer.st === "pre" ? "(pre-order)" : ""}
                    </p>
                    <p className="h-display relative text-4xl text-pink-deep">
                      {ebayBest && pick ? money(pick.p, r.code) : money(b.offer.p, r.code)}
                      {ebayBest && <span className="ml-2 inline-flex -translate-y-1 items-center gap-1 rounded-full bg-buy px-2.5 py-1 align-middle text-xs font-bold text-white">★ BEST PRICE</span>}
                    </p>
                    {(() => {
                      // "Lowest price in N days" from our own recorded history (lib/low-badge.ts, 2026-12-11). Only when the
                      // big number is the store price: an eBay winner is not what the history records.
                      const low = ebayBest ? null : lowBadge(history[r.code], today, lowestOrderable(f.offers[r.code])?.p);
                      return low ? (
                        <p className="relative mb-1">
                          <span className="inline-flex items-center rounded-full border border-mint px-2.5 py-0.5 text-xs font-bold text-mint">{lowBadgeText(low)}</span>
                        </p>
                      ) : null;
                    })()}
                    <p className="relative text-sm">
                      at <strong>{ebayBest ? "eBay" : storeName(b.offer.s)}</strong> · {b.stores} store{b.stores === 1 ? "" : "s"} compared
                      {s != null && s >= 0.05 ? <> · <span className="font-bold text-mint">save up to {pct(s)}</span></> : null}
                    </p>
                    <div className="relative mt-3 flex flex-wrap gap-2">
                      {ebayBest && pick ? (
                        <OutLink
                          href={ebayHref}
                          event={{ source: "ebay", region: r.code, placement: "hero", jan: f.jan }}
                          className="btn-pop bg-buy px-6 py-2.5 text-white"
                        >
                          Buy on eBay
                        </OutLink>
                      ) : (
                        <OutLink
                          href={heroHref}
                          event={{ source: b.offer.s, region: r.code, placement: "hero", jan: f.jan }}
                          className="btn-pop bg-buy px-6 py-2.5 text-white"
                        >
                          {heroCheckout ? "Go to checkout" : `Buy at ${storeName(b.offer.s)}`}
                        </OutLink>
                      )}
                      {!ebayBest && <EbayButton f={f} region={r.code} pick={ebay[r.code]} placement="hero_ebay" className="px-5 py-2.5" />}
                    </div>
                    {(() => {
                      // Amazon or a paying store within 20% when the cheapest store pays nothing (lib/paid-alternative.ts).
                      const alt = paidAlternativeFor(f, r.code, "hero_alt");
                      return alt ? (
                        <PaidAlt
                          className="relative mt-2"
                          price={money(alt.c.p, r.code)}
                          name={alt.c.name}
                          pctMore={alt.pctMore}
                          href={alt.c.href}
                          at={alt.c.at}
                          event={{ source: alt.c.source, region: r.code, placement: "hero_alt", jan: f.jan }}
                        />
                      ) : null;
                    })()}
                  </div>
                ) : (
                  <div className="sticker bg-card p-4 text-sm">
                    <p className="font-bold">
                      {f.offers[r.code]?.length ? `Sold out at every store ${r.phrase} right now.` : `No store ${r.phrase} lists this figure yet.`}
                    </p>
                    {(() => {
                      // A Japan store ships here: its price converted (lib/fx.ts), never called this region's best price.
                      const jp = r.code !== "JP" ? bestIn(f, "JP") : null;
                      const c = jp ? convertYen(jp.offer.p, r.code, getFx()) : null;
                      return jp && c != null ? (
                        <p className="mt-1">
                          From Japan: <strong>≈ {money(c, r.code)}</strong> at {storeName(jp.offer.s)} ({money(jp.offer.p, "JP")}, plus international shipping).{" "}
                          <OutLink href={storeUrl(jp.offer.s, jp.offer.u)} event={{ source: jp.offer.s, region: r.code, placement: "hero_japan", jan: f.jan }} className="font-bold underline">
                            View at {storeName(jp.offer.s)}
                          </OutLink>
                        </p>
                      ) : null;
                    })()}
                    {regions.filter((x) => x !== r.code).length > 0 && (
                      <p className="mt-1 text-soft">
                        It is sold {regions.filter((x) => x !== r.code).map((x) => REGIONS.find((y) => y.code === x)!.phrase).join(", ")}: pick a region above, or check eBay.
                      </p>
                    )}
                    <EbayButton f={f} region={r.code} pick={ebay[r.code]} placement="hero_ebay" className="mt-3 px-5 py-2.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2 className="h-display mb-3 text-2xl">Every store&apos;s price</h2>
          {REGIONS.map((r) => (
            <div key={r.code} className={`rp rp-${r.code}`}>
              <PriceTable f={f} region={r.code} ebay={ebay[r.code]} checkedAt={meta?.updatedAt} />
              {r.code !== "JP" && f.offers.JP?.length ? (
                <div className="mt-6">
                  <h3 className="h-display mb-1 text-lg">🇯🇵 Or import from Japan</h3>
                  <p className="mb-2 text-xs text-soft">{fxNote(r.code)}</p>
                  <PriceTable f={f} region="JP" placement="japan" view={r.code} checkedAt={meta?.updatedAt} />
                </div>
              ) : null}
            </div>
          ))}
          <p className="mt-3 text-xs text-soft">
            Prices are what each store showed at our last check{meta ? <> ({new Date(meta.updatedAt).toLocaleString("en-US", { timeZone: "UTC", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })} UTC)</> : null} and exclude shipping. Compared across {storeCount(f)} store{storeCount(f) === 1 ? "" : "s"}; see <Link prefetch={false} href="/stores" className="underline">every store we check, and the ones we can&apos;t yet</Link>. Every listing here carries this figure&apos;s barcode ({bc.name} {bc.code}), so it is the same product, not a look-alike. Two stores print no barcode and are matched another way: BigBadToyStore by the Nendoroid or figma catalogue number and the character&apos;s name, only when that number belongs to one figure; Gamersheek by the figure&apos;s whole name, only when it fits exactly one figure and its price sits near the other UK stores&apos;.
          </p>
          <ReportPrice
            product={`${f.name} (${bc.name} ${bc.code})`}
            stores={REGIONS.flatMap((r) => (f.offers[r.code] ?? []).map((o) => ({ name: `${storeName(o.s)} (${r.code})`, price: money(o.p, r.code) })))}
          />
          {/* RiftCompare's shared alert service emails when it drops (lib/alert-feed.ts, DECISIONS.md 2026-11-02). */}
          <FigureAlert site={ALERT_SITE_KEY} jan={f.jan} prices={alertPrices(f)} />
        </div>

        <aside className="space-y-6">
          <div className="sticker p-4">
            <h2 className="h-display mb-2 text-lg">Price history</h2>
            {REGIONS.map((r) => (
              <div key={r.code} className={`rp rp-${r.code}`}>
                <PriceHistory series={history[r.code]} region={r.code} today={today} />
              </div>
            ))}
          </div>
          <div className="sticker p-4 text-sm">
            <h2 className="h-display mb-2 text-lg">Figure facts</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="text-soft">Line</dt>
              <dd>{line.name}</dd>
              {f.number && (
                <>
                  <dt className="text-soft">Number</dt>
                  <dd>{f.number}</dd>
                </>
              )}
              <dt className="text-soft">Maker</dt>
              <dd>{line.maker}</dd>
              <dt className="text-soft">Barcode ({bc.name})</dt>
              <dd>{bc.code}</dd>
              <dt className="text-soft">Stores</dt>
              <dd>{storeCount(f)}</dd>
              <dt className="text-soft">First seen</dt>
              <dd>{niceDate(f.first)}</dd>
            </dl>
            <p className="mt-3 text-soft">{line.about}</p>
          </div>
        </aside>
      </section>

      {siblings.length > 0 && (
        <section className="mt-10">
          <h2 className="h-display mb-3 text-2xl">More {line.name}</h2>
          <TileGrid figures={siblings} />
        </section>
      )}

      <EbayStrip
        className="mt-10"
        placement="figure_more"
        queries={[{ label: "This figure on eBay", q: f.name }, ...lineQueries(line.name)]}
        figures={siblings}
        title={`More ${line.name} on eBay`}
      />

      <section className="mt-10 max-w-3xl">
        <h2 className="h-display mb-3 text-2xl">Questions</h2>
        <Faq f={f} regions={regions} />
      </section>

      {/* Phone buy bar: the region's cheapest orderable store, always in reach. */}
      {REGIONS.map((r) => {
        const low = lowestOrderable(f.offers[r.code]);
        const alt = low ? paidAlternativeFor(f, r.code, "buybar_alt") : null;
        const pick = ebay[r.code];
        const ebayBest = r.code !== "JP" && !!pick && pick.p > 0 && !!low && pick.p < low.p && pick.p >= low.p * 0.75;
        const buyHref = low ? storeUrl(low.s, low.u) : "";
        const buyCheckout = !!low && isCheckoutLink(buyHref);
        const ebayHref = pick ? ebayAffiliateUrl(pick.u, subId(r.code, "buybar", f.jan)) : "";
        return (
          <div key={r.code} className={`rp rp-${r.code}`}>
            {/* data-buybar: the phone bottom nav yields to it (BottomNav.tsx); without it the nav sat on top of this bar (2026-12-07). */}
            <div data-buybar className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-end gap-2 border-t border-line bg-card/95 px-3 py-2 backdrop-blur md:hidden">
              {/* One line each, nothing squeezed: the price steps aside on the narrowest phones so both buttons always fit. */}
              <div className="min-w-0 flex-1 max-[359px]:hidden">
                {low ? (
                  <>
                    <p className="truncate text-xs leading-snug text-soft">{ebayBest ? "eBay" : storeName(low.s)}</p>
                    <p className="h-display whitespace-nowrap text-base text-pink-deep">{ebayBest && pick ? money(pick.p, r.code) : money(low.p, r.code)}</p>
                    {alt && (
                      <PaidAlt
                        className="text-xs"
                        price={money(alt.c.p, r.code)}
                        name={alt.c.name}
                        pctMore={alt.pctMore}
                        href={alt.c.href}
                        at={alt.c.at}
                        event={{ source: alt.c.source, region: r.code, placement: "buybar_alt", jan: f.jan }}
                      />
                    )}
                  </>
                ) : (
                  <p className="text-sm text-soft">No store {r.phrase} has it in stock</p>
                )}
              </div>
              {!ebayBest && <EbayButton f={f} region={r.code} pick={ebay[r.code]} placement="buybar_ebay" className="shrink-0 whitespace-nowrap px-2 py-2 text-[11px]" />}
              {ebayBest && pick ? (
                <OutLink href={ebayHref} event={{ source: "ebay", region: r.code, placement: "buybar", jan: f.jan }} className="btn-pop shrink-0 whitespace-nowrap bg-buy text-white">
                  Buy on eBay
                </OutLink>
              ) : (
                low && (
                  <OutLink href={buyHref} event={{ source: low.s, region: r.code, placement: "buybar", jan: f.jan }} className="btn-pop shrink-0 whitespace-nowrap bg-buy px-3 text-sm text-white">
                    {buyCheckout ? "Go to checkout" : "Buy"}
                  </OutLink>
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Faq({ f, regions }: { f: ReturnType<typeof getFigure> & {}; regions: RegionCode[] }) {
  const bc = barcodeLabel(f);
  const qa: [string, string][] = [];
  // One question for every region, not one per region: the same question reworded for each country is copy written for
  // searches, not readers (search-engine-first audit, 2026-11-19).
  const cheapest = regions.flatMap((r) => {
    const b = bestIn(f, r);
    const reg = REGIONS.find((x) => x.code === r)!;
    return b ? [`${reg.phrase}, ${storeName(b.offer.s)} at ${money(b.offer.p, r)}${b.offer.st === "pre" ? ", pre-order" : ""} (the lowest of ${b.stores} store${b.stores === 1 ? "" : "s"})`] : [];
  });
  if (cheapest.length) qa.push([`Where is ${f.name} cheapest?`, `At our last check: ${cheapest.join("; ")}.`]);
  qa.push([
    `How do you know every store sells the same ${f.name}?`,
    `We match listings by the barcode printed on the box (${bc.name} ${bc.code}). A listing without a barcode is left out rather than guessed, so re-releases, exclusives and look-alikes never get mixed up. The one exception is BigBadToyStore, whose pages carry no barcode: it is matched by the Nendoroid or figma catalogue number together with the character's name, and only when that number belongs to a single figure.`,
  ]);
  qa.push(["Are these prices with shipping?", "No: they are the store's own listed price. Shipping, tax and import charges depend on where you live, so check the store's checkout before you buy."]);
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="space-y-2">
        {qa.map(([q, a]) => (
          <details key={q} className="sticker group p-4">
            <summary className="cursor-pointer list-none font-bold">
              <span className="mr-1 inline-block text-pink transition group-open:rotate-90">▸</span> {q}
            </summary>
            <p className="mt-2 text-sm text-soft">{a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
