// JAN (Japanese EAN-13) barcodes: the only thing a store listing is matched
// on. A listing without a valid Japanese JAN is skipped, never guessed from its
// title (research rule, 2026-10-28: figures come in look-alike versions,
// re-releases, store exclusives and fakes).

/** True for a 13-digit EAN with a correct check digit. */
export function validEan13(code: string): boolean {
  if (!/^\d{13}$/.test(code)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(code[i]) * (i % 2 ? 3 : 1);
  return (10 - (sum % 10)) % 10 === Number(code[12]);
}

/** Japanese GS1 prefixes are 45 and 49; every Good Smile Company and Max
 *  Factory product carries one. */
export function isJapaneseJan(code: string): boolean {
  return validEan13(code) && (code.startsWith("45") || code.startsWith("49"));
}

/** Normalise a barcode field: digits only, a 12-digit UPC-A padded to EAN-13. */
export function normaliseBarcode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const d = String(raw).replace(/[\s-]/g, "");
  if (!/^\d+$/.test(d)) return null;
  if (d.length === 13) return d;
  if (d.length === 12) return `0${d}`;
  return null;
}

/** Collectibles the box prints a UPC or EAN for (Funko, Pop Mart; owner pivot 2026-12-01). Any retail GTIN with a
 *  correct check digit counts for those lines, outside the ranges no product carries: store-internal codes (02, 04,
 *  2x), books and music (977-979), coupons and refunds (98, 99). A 12-digit UPC-A is padded to 13 with a leading 0. */
export function isProductGtin(code: string): boolean {
  if (!validEan13(code)) return false;
  return !/^(02|04|2|977|978|979|98|99)/.test(code);
}

/** Lines whose barcode is a UPC/EAN rather than a Japanese JAN. */
export const GTIN_LINES: readonly string[] = ["funko-pop", "pop-mart"];

const JAN_IN_TEXT = /(?:JAN|EAN|barcode|UPC)\s*(?:code)?\s*(?:[:：#]|no\.?)?\s*((?:45|49)\d{11})(?!\d)/gi;

/**
 * The JAN of a listing, from (in order) the variant's barcode field, its SKU,
 * and a labelled "JAN: …" in the description. Returns null unless exactly one
 * distinct valid Japanese JAN is found: a listing naming two barcodes (a set,
 * a bundle) is skipped.
 */
export function janOf(input: { barcode?: string | null; sku?: string | null; text?: string | null; line?: string | null }): string | null {
  // A Funko or Pop Mart listing is matched on any valid retail GTIN: the variant barcode first, then the SKU.
  if (input.line && GTIN_LINES.includes(input.line)) {
    const bc = normaliseBarcode(input.barcode);
    if (bc && isProductGtin(bc)) return bc;
    const sku = normaliseBarcode(input.sku);
    return sku && isProductGtin(sku) ? sku : null;
  }
  const bc = normaliseBarcode(input.barcode);
  if (bc && isJapaneseJan(bc)) return bc;
  const sku = normaliseBarcode(input.sku);
  if (sku && isJapaneseJan(sku)) return sku;
  if (input.text) {
    const found = new Set<string>();
    for (const m of input.text.matchAll(JAN_IN_TEXT)) if (isJapaneseJan(m[1])) found.add(m[1]);
    if (found.size === 1) return [...found][0];
  }
  return null;
}

/** How a figure's barcode reads on a page: a Funko or Pop Mart product prints a UPC (12 digits) or an EAN, a Japanese
 *  figure a JAN. `jan` is stored as 13 digits either way; a UPC-A is shown without its padding zero. */
export function barcodeLabel(f: { jan: string; line: string }): { name: "JAN" | "UPC" | "EAN"; code: string } {
  if (!GTIN_LINES.includes(f.line)) return { name: "JAN", code: f.jan };
  return f.jan.startsWith("0") ? { name: "UPC", code: f.jan.slice(1) } : { name: "EAN", code: f.jan };
}
