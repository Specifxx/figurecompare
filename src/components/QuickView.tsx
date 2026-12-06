"use client";
// The quick view (owner, 2026-10-30: "I really like the kaeyoung quick view
// pop ups", ported from K Young). A click on any figure tile (a[data-qv]) opens
// this panel at once with what the tile already knows (photo, line, name),
// then fills in every store's price from /q/<slug>, a static JSON on the CDN.
// The tile stays a real link: crawlers, new tabs and modified clicks go to the
// figure page, whose server HTML keeps every price. eBay first, Amazon second,
// as on the page.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LINE_BY_KEY, REGIONS, type LineKey, type RegionCode } from "@/site";
import { PriceRows, type RowsData } from "./PriceRows";
import { FigureImage } from "./FigureImage";
import { ShareButton } from "./ShareButton";
import { OutLink } from "./OutLink";
import { money } from "@/lib/format";
import { closeQuickViewUrl, onQuickViewHistory, openQuickViewUrl } from "@/lib/quick-view-url";

interface Head {
  slug: string;
  name: string;
  line: LineKey;
  img: string | null;
}
/** The day's picked eBay listing for one region, for the boxed ad tile (route /q: no eBay call). */
interface EbayTile {
  u: string;
  p: number;
  sh: number;
  t: string;
  img: string;
}
interface Data {
  jan?: string;
  rows: Partial<Record<RegionCode, RowsData | null>>;
  tiles?: Partial<Record<RegionCode, EbayTile | null>>;
  /** the Japan table per region, converted into that region's currency */
  japan: Partial<Record<RegionCode, { note: string; rows: RowsData }>> | null;
  name: string;
  line: LineKey;
  img: string | null;
  /** the share message per region (lib/share-link.ts) */
  share?: Partial<Record<string, string>>;
}

// Every link to a figure page opens it (owner, 2026-10-31: "whenever I click on
// any item … a quick view open like K Young"): a tile's data-qv attributes when
// it has them, else the slug read from the href (/figure/<slug>), with the
// link's own photo and text until /q/<slug> brings the figure's own. Links in
// the quick view, and on the figure's own page, navigate as usual.
const FIGURE_PATH = /^\/figure\/([^/?#]+)\/?$/;
function headOf(e: Event): Head | null {
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.closest("[role=dialog]")) return null;
  if (a.dataset.qv) return { slug: a.dataset.qv, name: a.dataset.qvName || "", line: (a.dataset.qvLine || "nendoroid") as LineKey, img: a.dataset.qvImg || null };
  const href = a.getAttribute("href")!;
  const m = FIGURE_PATH.exec(href);
  if (!m || window.location.pathname.replace(/\/$/, "") === href.replace(/\/$/, "")) return null;
  const img = a.querySelector("img");
  const text = (a.textContent || "").replace(/\s+/g, " ").trim();
  return { slug: decodeURIComponent(m[1]), name: img?.alt || (text.length <= 140 ? text : ""), line: "" as LineKey, img: img?.currentSrc || img?.src || null };
}

const cache = new Map<string, Promise<Data | null>>();
function load(slug: string): Promise<Data | null> {
  let p = cache.get(slug);
  if (!p) {
    p = fetch(`/q/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? (r.json() as Promise<Data>) : null))
      .catch(() => null);
    p.then((d) => d || cache.delete(slug));
    cache.set(slug, p);
  }
  return p;
}

export function QuickView() {
  const [head, setHead] = useState<Head | null>(null);
  const [data, setData] = useState<Data | null | "loading">(null);

  // The tab's title and description follow the product while its quick view is open (Fiverr review F8, 2026-11-17: the tab kept the list's
  // title); both go back on close. Only the browser's document is touched, never the server's HTML.
  const titleName = head?.name || "";
  useEffect(() => {
    if (!head || !titleName) return;
    const prevTitle = document.title;
    const suffix = prevTitle.includes(" | ") ? prevTitle.slice(prevTitle.lastIndexOf(" | ")) : "";
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const prevDesc = meta?.content;
    document.title = `${titleName} prices${suffix}`;
    if (meta) meta.content = `Compare every store's price for ${titleName}, cheapest first.`;
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc != null) meta.content = prevDesc;
    };
  }, [head, titleName]);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Closing steps back to the list's own URL (lib/quick-view-url.ts); the details link only hides it, and lands on the URL already shown.
  const close = useCallback(() => {
    setHead(null);
    closeQuickViewUrl();
  }, []);
  const hide = useCallback(() => setHead(null), []);

  useEffect(() => {
    // Capture phase on the document: runs before Next's Link, which then sees
    // the click already handled and does not navigate.
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const h = headOf(e);
      if (!h) return;
      e.preventDefault();
      show(h);
      // The product's own link in the address bar while it is open (owner, 2026-11-03), so it can be copied, shared or bookmarked.
      openQuickViewUrl(`/figure/${h.slug}`, h);
    }
    function show(h: Head | null) {
      setHead(h);
      if (!h) return;
      setData("loading");
      load(h.slug).then((d) => setData((cur) => (cur === "loading" ? d : cur)));
    }
    // Back closes the pop-up, Forward reopens it.
    const offHistory = onQuickViewHistory<Head>(show);
    // Warm the file when a pointer rests on a tile, so most opens are instant.
    function onOver(e: PointerEvent) {
      const h = e.pointerType === "mouse" ? headOf(e) : null;
      if (h) load(h.slug);
    }
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onOver);
      offHistory();
    };
  }, []);

  useEffect(() => {
    if (!head) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [head, close]);

  if (!head) return null;
  const href = `/figure/${head.slug}`;
  const got = data && data !== "loading" ? data : null;
  const name = got?.name || head.name;
  const lineKey = got?.line || head.line;
  const img = head.img || got?.img || null;
  const line = LINE_BY_KEY[lineKey];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={name}>
      <button type="button" aria-label="Close" tabIndex={-1} className="qv-backdrop absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={close} />
      <div className="qv-panel relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-line bg-card shadow-2xl sm:rounded-2xl">
        {/* RiftCompare's open layout (copied 2026-12-06, owner): the big photo on the left, the name, the boxed eBay ad tile and the
            price rows on the right. Phones stack it: photo on top, then everything else. */}
        <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full text-soft hover:bg-lilac-pale hover:text-ink">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 md:grid md:grid-cols-[13rem_1fr] md:gap-5">
          <div className="md:sticky md:top-0 md:self-start">
            <div className="mx-auto grid aspect-[3/4] w-40 place-items-center overflow-hidden rounded-xl border border-line bg-white md:w-full">
              <FigureImage key={img ?? ""} src={img} alt={name} line={lineKey || "nendoroid"} eager className="h-full w-full object-contain p-2" />
            </div>
          </div>
          <div className="min-w-0">
            {line && <span className="chip border border-line bg-card text-ink">{line.name}</span>}
            <h2 className="h-display mt-1 text-xl leading-snug">{name || <span className="qv-shimmer inline-block h-5 w-48 rounded" />}</h2>
            {data && data !== "loading" && <ShareButton title={name} path={href} texts={data.share} className="mt-2" />}
            {data && data !== "loading" && REGIONS.filter((r) => r.code !== "JP").map((r) => {
              const t = data.tiles?.[r.code];
              return t ? (
                <div key={r.code} className={`rp rp-${r.code} mt-4`} data-ad="">
                  <EbayAdTile tile={t} region={r.code} jan={data.jan ?? head.slug} />
                </div>
              ) : null;
            })}
            <h3 className="mb-3 mt-4 text-base font-bold">Every store&apos;s price</h3>
            {data === "loading" ? (
              <Skeleton />
            ) : data ? (
              <>
                {REGIONS.filter((r) => r.code !== "JP").map((r) => {
                  const rows = data.rows[r.code];
                  const japan = data.japan?.[r.code];
                  return (
                    <div key={r.code} className={`rp rp-${r.code}`}>
                      {rows ? <PriceRows {...rows} /> : <p className="rounded-xl border border-line p-4 text-sm text-soft">No store {r.phrase} lists this figure yet. The full page shows where it is sold.</p>}
                      {japan && (
                        <div className="mt-5">
                          <h3 className="mb-1 text-sm font-bold">Or import from Japan</h3>
                          <p className="mb-2 text-xs text-soft">{japan.note}</p>
                          <PriceRows {...japan.rows} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            ) : (
              <p className="rounded-xl border border-line p-4 text-sm text-soft">Prices did not load. The full page has every store&apos;s price.</p>
            )}
          </div>
        </div>
        <div className="border-t border-line p-4 sm:px-5">
          <Link prefetch={false} href={href} onClick={hide} className="btn-pop flex min-h-12 w-full justify-center bg-buy px-5 py-3 text-base text-white" data-qv-full-page>
            See full page: price history and details <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/** The eBay ad tile: the listing's photo and delivered price in a box, labelled Ad (RiftCompare's open quick view). */
function EbayAdTile({ tile, region, jan }: { tile: EbayTile; region: RegionCode; jan: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-extrabold tracking-tight" aria-label="eBay">
          <span className="text-[#e53238]">e</span><span className="text-[#0064d2]">b</span><span className="text-[#f5af02]">a</span><span className="text-[#86b817]">y</span>
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-wide text-soft">Ad · live listing on eBay</span>
      </div>
      <OutLink href={tile.u} paid event={{ source: "ebay", region, placement: "quickview_tile", jan }} title={`${tile.t} · ${money(tile.p, region)}`} className="flex items-center gap-3 rounded-xl border border-line bg-card p-2.5 transition-colors hover:border-soft">
        <span className="grid h-20 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-subtle">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tile.img} alt="" width={64} height={80} loading="lazy" decoding="async" className="h-full w-full object-contain p-1" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 block text-[13px] leading-snug text-soft">{tile.t}</span>
          <span className="mt-1 block text-base font-extrabold tabular-nums text-ink">{money(tile.p, region)}</span>
        </span>
      </OutLink>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-2" aria-label="Loading prices" aria-busy="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-line px-4 py-4">
          <div className="flex-1 space-y-1.5">
            <div className="qv-shimmer h-3.5 w-1/3 rounded" />
            <div className="qv-shimmer h-2.5 w-1/4 rounded" />
          </div>
          <div className="qv-shimmer h-10 w-24 rounded-lg" />
        </div>
      ))}
    </div>
  );
}
