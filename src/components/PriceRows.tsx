// The rows of a price table, shared by the figure page and the quick view.
// DexCompare mobile review (owner, 2026-12-02): the cheapest row is first,
// whoever it is — a store, eBay or Amazon — with a big BEST PRICE badge. Owner,
// 2026-12-05: every other paid row (eBay, Amazon, partner links) sits at the top
// of the same list as an ordinary row, with a small "Paid link" tag, and the
// stores follow cheapest first. Paid rows are never counted as a store.
import type { Offer } from "@/lib/types";
import { OutLink } from "./OutLink";
import { AMAZON_PRICE_DISCLAIMER, AmazonPrice } from "./AmazonPrice";
import { StoreVote } from "./StoreVote";
import { CartAddButton } from "./cart/CartAddButton";
import { BestTag } from "./BestTag";
import { LiveAgo } from "./LiveAgo";
import { isCheckoutLink } from "@/lib/checkout-link";
import { ago } from "@/lib/format";

const STOCK: Record<Offer["st"], { label: string; cls: string }> = {
  in: { label: "In stock", cls: "bg-mint-pale text-mint" },
  pre: { label: "Pre-order", cls: "bg-lilac-pale text-ink" },
  out: { label: "Sold out", cls: "bg-line/50 text-soft" },
};

export interface RowData {
  name: string;
  sub: string | null;
  price: string | null;
  status: Offer["st"] | null;
  href: string;
  paid: boolean;
  highlight?: boolean;
  /** The cheapest row is a plain store that pays us nothing (owner, 2026-11-18): a small neutral "Best price" tag instead of the highlight. */
  plainBest?: boolean;
  /** The tag's "i" hint (lib/best-tag.ts), only when the list has an eBay row. */
  bestHint?: string | null;
  /** Amazon's own price from the Creators API (lib/amazon-live.ts): shown with its time, hidden after 24 hours. */
  live?: { at: string; timeZone: string; zoneLabel: string };
  event: { source: string; region: string; placement: string; jan?: string };
  /** Stores only: the store's own listing URL, for the shared thumbs up / down (StoreVote.tsx). */
  vote?: string;
  /** In-stock stores only: the cart list's line (components/cart, owner 2026-11-06). */
  cart?: { title: string; image: string | null; priceCents: number; currency: string };
  /** eBay and Amazon (owner, 2026-11-06: they work exactly like a store row, on top, each with its own coloured outline). */
  pin?: "ebay" | "amazon";
  /** This row's own last-checked time (an eBay pick's `at` day): the stock chip reads "In stock as of X" for the row's own age, falling back to the list's checkedAt. */
  checkedAt?: string;
}

/**
 * The pinned rows' classes. Until 2026-11-12 each drew an outline (eBay green, Amazon amber, the cheapest sky blue; owner, 2026-11-06
 * and 11-07). The owner then found "all the colored rows" too much and left the design to us (DECISIONS.md, "A calmer price table"):
 * the keys stay as hooks and draw nothing. The cheapest row keeps its own border and price colour.
 */
export const PIN_OUTLINE = {
  ebay: "",
  amazon: "",
  cheapest: "",
} as const;

export interface RowsData {
  pinned: RowData[];
  stores: RowData[];
  /** The site's last price check (meta.updatedAt): the stock chip reads "In stock as of X hours ago", never a bare "In stock" (BUG-08). */
  checkedAt?: string;
}

export function PriceRows({ pinned, stores, checkedAt }: RowsData) {
  // Owner, 2026-12-05 (every site: paid rows at the top): the cheapest row overall leads (a pinned eBay/Amazon winner first, else the
  // cheapest store: highlight or plainBest). The other paid rows (eBay, Amazon, TCGplayer, partner codes) follow it at the top of the
  // same list, styled like a store row, and the stores keep their own price order below. No Sponsored box, no block under the stores.
  const best = pinned.find((r) => r.highlight) ?? stores.find((r) => r.highlight || r.plainBest) ?? null;
  const restStores = stores.filter((r) => r !== best);
  const paidRows = pinned.filter((r) => r !== best);
  return (
    <div className="space-y-2">
      {stores.length > 0 && (
        <p className="px-1 text-xs text-soft">Stores sorted by item price, cheapest first. Prices exclude shipping; eBay shows its delivered price.</p>
      )}
      {best && <Row {...best} best checkedAt={best.checkedAt ?? checkedAt} />}
      <ol className="space-y-2">
        {paidRows.map((r) => (
          <li key={`paid-${r.event.source}`}>
            <Row {...r} checkedAt={r.checkedAt ?? checkedAt} />
          </li>
        ))}
        {restStores.map((r) => (
          <li key={r.event.source}>
            <Row {...r} checkedAt={r.checkedAt ?? checkedAt} />
          </li>
        ))}
      </ol>
      {pinned.some((r) => r.live) && <p className="px-1 text-xs text-soft">* Amazon price: {AMAZON_PRICE_DISCLAIMER}</p>}
    </div>
  );
}

function Row({ name, sub, price, status, href, paid, highlight = false, plainBest = false, bestHint = null, live, event, vote, cart, pin, best = false, checkedAt }: RowData & { best?: boolean; checkedAt?: string }) {
  const s = status ? STOCK[status] : null;
  // BUG-01: a link that opens the store's checkout (a Shopify cart permalink) says so on the button, never a bare "Buy".
  const checkout = isCheckoutLink(href);
  const label = status === "out" ? "View" : checkout ? "Go to checkout" : price ? "Buy" : "Shop";
  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border bg-card px-3 py-2.5 sm:flex-nowrap ${
        highlight ? "border-pink shadow-sticker" : "border-line"
      } ${status === "out" ? "opacity-70" : ""} ${pin ? PIN_OUTLINE[pin] : highlight ? PIN_OUTLINE.cheapest : ""}`}
    >
      {/* A phone gives the name its own line, the price and the button the next: side by side, long names and the stock chip broke. */}
      <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-bold">
          <span className="min-w-0 max-w-full truncate">{name}</span>
          {best && <BestTag big hint={bestHint} />}
          {vote && <StoreVote url={vote} name={name} className="shrink-0 text-xs font-normal text-soft" />}
        </p>
        <p className="flex flex-wrap items-center gap-1.5 text-sm text-soft">
          {s && (
            <span className={`chip ${s.cls}`}>
              {status === "in" && checkedAt ? (
                <span>
                  In stock as of <LiveAgo iso={checkedAt} initial={ago(checkedAt)} />
                </span>
              ) : (
                s.label
              )}
            </span>
          )}
          {plainBest && !best && <BestTag hint={bestHint} />}
          {sub && <span className={highlight ? "font-bold text-pink-deep" : ""}>{sub}</span>}
          {paid && <span>Paid link</span>}
          {/* Phones: the cart list's add button as a word on this line, where the row has no width to spare. */}
          {cart && (
            <CartAddButton inline href={href} productUrl={vote ?? href} storeName={name} title={cart.title} priceCents={cart.priceCents} currency={cart.currency} image={cart.image} className="text-xs sm:hidden" />
          )}
        </p>
      </div>
      {price && live && <AmazonPrice price={price} at={live.at} timeZone={live.timeZone} zoneLabel={live.zoneLabel} />}
      {price && !live && <span className={`font-display text-lg font-bold ${highlight ? "text-pink-deep" : ""}`}>{price}</span>}
      {cart && (
        <CartAddButton href={href} productUrl={vote ?? href} storeName={name} title={cart.title} priceCents={cart.priceCents} currency={cart.currency} image={cart.image} className="hidden text-soft sm:inline-flex" />
      )}
      <OutLink
        href={href}
        paid={paid}
        event={event}
        title={checkout ? `Opens ${name}'s checkout with this item` : undefined}
        className={`btn-pop ml-auto min-h-11 shrink-0 sm:ml-0 px-3 py-2.5 text-sm ${status === "out" ? "bg-card text-ink" : highlight ? "bg-buy text-white" : "border border-line bg-card text-ink hover:border-soft"}`}
      >
        {label} <span aria-hidden>→</span>
      </OutLink>
    </div>
  );
}
