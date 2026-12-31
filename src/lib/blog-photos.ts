import { getFigures, storeCount } from "@/lib/data";
import type { LineKey } from "@/site";

// Guide and blog thumbnails are real product photos (owner, 2026-12-18: "make sure all the guides we output have an image
// thumbnail of an actual product or card or item"). A post names the lines it is about; its photos are the stores' own photos
// of the most-stocked figure of each line in today's data (hotlinked, never copied). They are its card on /blog and the home
// page, its header picture, its og:image and its JSON-LD image. The drawn covers in public/blog are no longer shown.
export const POST_LINES: Record<string, LineKey[]> = {
  "nendoroid-pre-order-or-wait": ["nendoroid"],
  "anime-figure-black-friday-2026": ["nendoroid", "figma", "pop-up-parade"],
  "how-to-spot-bootleg-nendoroids": ["nendoroid"],
  "anime-figure-market-november-2026": ["nendoroid", "pop-up-parade", "figma"],
};

/** The figures a post talks about by name, shown first while a store still has a photo of them. */
export const POST_FIGURES: Record<string, string[]> = {
  "nendoroid-pre-order-or-wait": ["nendoroid-kagamine-rin-nt-3221", "nendoroid-kagamine-len-nt-3222", "nendoroid-jujutsu-kaisen-naoya-zenin-3208"],
};

export interface PostPhoto { src: string; alt: string }

export function postPhotos(slug: string, max = 3): PostPhoto[] {
  const lines = POST_LINES[slug] ?? ["nendoroid"];
  const withImg = getFigures().filter((f) => typeof f.img === "string" && /^https:\/\//.test(f.img));
  const ranked = [...withImg].sort((a, b) => storeCount(b) - storeCount(a) || a.jan.localeCompare(b.jan));
  const out: PostPhoto[] = [];
  const seen = new Set<string>();
  for (const slug_ of POST_FIGURES[slug] ?? []) {
    const f = withImg.find((x) => x.slug === slug_);
    if (f) { seen.add(f.jan); out.push({ src: f.img!, alt: f.name }); }
  }
  // One per named line first, then more of the first line, until `max`.
  for (const line of lines) {
    const f = ranked.find((x) => x.line === line && !seen.has(x.jan));
    if (f) { seen.add(f.jan); out.push({ src: f.img!, alt: f.name }); }
  }
  for (const f of ranked) {
    if (out.length >= max) break;
    if (f.line === lines[0] && !seen.has(f.jan)) { seen.add(f.jan); out.push({ src: f.img!, alt: f.name }); }
  }
  return out.slice(0, max);
}
