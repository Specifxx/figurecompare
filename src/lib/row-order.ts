// Price-row order (owner, 2026-12-02, DexCompare mobile review, BUG-02/BUG-05):
// the cheapest row first, and the paid marketplace rows in a labelled
// "Sponsored" area below the stores (PriceRows.tsx does that split). Paid
// stores no longer jump the queue: they stay in the store list, cheapest
// first, like every other store. Identical in every site's repo
// (tests/row-order.test.ts).
export interface OrderRow {
  paid: boolean;
  price: string | null;
  status: string | null;
  cart?: { priceCents: number };
}

/** The price a row can be ordered by: its cart line's cents, or Infinity for a row with no price (sold out, search-only). */
const cents = (r: OrderRow): number => (r.cart && r.cart.priceCents > 0 ? r.cart.priceCents : Infinity);

export function orderRows<T extends OrderRow>(pinned: T[], stores: T[]): { pinned: T[]; stores: T[] } {
  // The pinned marketplace rows keep their order (eBay, Amazon, …); the stores
  // sort cheapest first, stable, so the import's stock-then-price order breaks
  // ties and sold-out rows (no cart line) stay last.
  return { pinned, stores: [...stores].sort((a, b) => cents(a) - cents(b)) };
}
