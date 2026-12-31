// The blog (owner, 2026-11-04: a trend post with a thumbnail on every site). A post is prose around numbers computed from the
// day's figures.json at build (src/app/blog/[slug]/page.tsx), so every figure in it is a real store price and the pages are
// static like everything else. A post answers one question the data answers; it never repeats a line hub or a series page.
export interface Post {
  slug: string;
  title: string;
  description: string;
  /** The real publication date (YYYY-MM-DD), never a backdate. */
  date: string;
  /** The old drawn cover (public/blog/<slug>.jpg). No longer shown since 2026-12-20: a post's picture is real figure photos (lib/blog-photos.ts). */
  image?: { src: string; alt: string };
}

export const POSTS: Post[] = [
  {
    slug: "nendoroid-pre-order-or-wait",
    title: "Should you pre-order a Nendoroid or wait? We compared 1,633",
    description: "Old Nendoroids cost about the same as new ones at US stores, but far fewer are left. When to pre-order, when to wait, and which 2027 figures are open now.",
    date: "2026-12-29",
  },
  {
    slug: "anime-figure-black-friday-2026",
    title: "Anime figure Black Friday 2026: the prices to beat, and five checks before you pay",
    description:
      "Black Friday and Cyber Monday 2026 for Nendoroid, figma and POP UP PARADE: what a figure costs at the cheapest store in each region today, how far stores' prices spread, and what tends to be on sale.",
    date: "2026-11-07",
    image: { src: "/blog/anime-figure-black-friday-2026.jpg", alt: "Anime figure Black Friday 2026: the same figure's lowest and highest price at US shops today" },
  },
  {
    slug: "how-to-spot-bootleg-nendoroids",
    title: "How to spot a bootleg Nendoroid: the price test, the box, the paint and the number",
    description:
      "Five checks that catch a fake Nendoroid before it costs you money, starting with the one that needs no figure in hand: what a real Nendoroid costs at real stores in your country today, computed from the day's prices.",
    date: "2026-11-05",
    image: { src: "/blog/how-to-spot-bootleg-nendoroids.jpg", alt: "How to spot a bootleg Nendoroid: the five checks" },
  },
  {
    slug: "anime-figure-market-november-2026",
    title: "The anime figure market in November 2026: Nendoroid past #3300, POP UP PARADE's rise, and what a figure costs where",
    description:
      "What 4,600 barcode-matched figures across 116 stores say about the hobby right now: the lines growing fastest, the typical price of each in every region, how far prices spread between stores, and what to expect into 2027.",
    date: "2026-11-04",
    image: { src: "/blog/anime-figure-market-november-2026.jpg", alt: "Bar chart of the median orderable Nendoroid price by region in November 2026" },
  },
];

export const POST_BY_SLUG = Object.fromEntries(POSTS.map((p) => [p.slug, p])) as Record<string, Post>;
