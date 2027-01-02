# BACK ON, ON TRIAL (owner, 2026-12-18; paused 2026-12-09)

Bill, 18 Dec: "move figure compare … to the dex engine too", then picked "Port it and unpause for 4 weeks" (paused again if it
earns under A$5 by 15 Jan 2027). Before the pause it earned A$1.04 against A$4.23 of Vercel in four weeks. The site now runs the
Dex engine's card foot and the family's takeover pop-up (Funko Pop and Pop Mart first), its import runs DAILY again with
`[deploy]`, and its eBay pass stays OFF: the API4 keyset's calls went to TCG Prices on 9 Dec (and its account-deletion endpoint
stays at tcgprices.app). Turn eBay back on only with the owner (repository variable `FIGURE_EBAY=on` plus a share agreed with
TCG Prices). To pause again: pause the Vercel project, disable the workflows except ci.yml, and put "figure" back in the paused
lists (TCGEmpire PAUSED_FAMILY_SITES and HQ, Compare Empire /network, CamCompare and BrickCompare /our-sites).

# Working in this repo

FigureCompare (figurecompare.com) compares anime figure prices (Nendoroid, figma, POP UP PARADE) across real figure
stores in the US, UK, Canada, Australia, New Zealand, Europe and Singapore. A Compare Empire sister site
(RiftCompare is `Specifxx/TCGEmpire`). Read `README.md`, then `DECISIONS.md`.

## A fully static site: data in GitHub, pages on Vercel's CDN

- The import (`.github/workflows/import.yml`: `scripts/import.ts`, then `scripts/ebay-import.ts` when `FIGURE_EBAY` is on; DAILY again since
  2026-12-18) writes `data/public/*.json` and commits it to `main` with `[deploy]` in the subject: the one production build a day.
- Every page is prerendered at that build (`generateStaticParams` + `dynamicParams = false`): a visit is a static
  file, never a function. No database, no middleware, no ISR timer, no page reads cookies, headers or `searchParams`,
  every `next/link` has `prefetch={false}`, image optimisation is off. `tests/cost-rules.test.ts` pins all of it.
- The only function is eBay's account-deletion hook (`src/app/api/ebay/marketplace-deletion`); keep it while the
  eBay keyset exists.
- Never write anything private to `data/`: it is public with the source. Never edit `data/` by hand.
- The sitemap does not churn (2026-11-14): the import keeps `data/public/pages.json` (the sitemap's core figures, which stay
  while indexable, and the series hubs that have a page, kept down to `SERIES_KEEP` figures); lastmod is the day a page's
  price last changed, a post's date, or left out, never "today" for everything (`lib/index-tiers.ts`,
  `tests/sitemap-churn.test.ts`).
- **Google reads a short list (owner, 2026-12-31: "less is more"):** 150 core figures (`GOOGLE_FIGURES`, `lib/index-tiers.ts`), figures search finds, the lines, lists
  and guides. Other core figures, series and character pages say noindex to Google by name only; other engines keep them. `tests/google-core.test.ts`.
- The visitor's region is chosen in the browser (time zone, then their own pick in localStorage) by the script in
  `src/app/layout.tsx`; every region's prices are in the HTML and CSS shows one (`.rp-XX` in `globals.css`).

## Price alerts: RiftCompare's shared service (owner, 2026-11-02)

The figure page's "Email me when the price drops" form (`src/components/PriceAlertForm.tsx`, `FigureAlert.tsx`) posts
to `https://riftcompare.com/api/sister-alerts`; RiftCompare keeps the address, confirms it and emails, reading this
site's prerendered `/alert-feed.json` (`src/lib/alert-feed.ts`) once a day. No function, no address and no mail key
here, ever. Keep the feed's price the page's headline `bestIn()` (never eBay or Amazon).

## Deploys are gated: never add `[deploy]` to a commit subject

**One production build per 12 hours, and production only (owner, 2026-11-02: Vercel spend capped at $5–6 a
day).** `scripts/vercel-ignore-build.sh` skips a `[deploy]` commit within 12 hours of the last production
deployment (it rides the next release); `[urgent]` in the subject shortens that to 8 hours (never less: 2026-11-19, a network ceiling of 57 builds a day), only when the owner says
so. `vercel.json` disables every branch except production (`"**": false`), so no preview is ever built.
Never dispatch a manual release just to ship a merge. DECISIONS.md, 2026-11-02.
**No gap since 2026-12-04 (owner: "get rid of the limit"; "the daily price releases must always ignore the limits"):** the
12-hour and 8-hour gaps are 0 and a price data commit always builds; urgent code releases had kept every site's price release
out on 3 Dec. `[deploy]` in the subject still decides what builds.

Production builds only a commit whose SUBJECT carries `[deploy]` (`scripts/vercel-ignore-build.sh`,
`tests/vercel-ignore-build.test.ts`). The daily data commit carries it. "Push to prod" means land on `main` and ride
the next release; use *Production deploy* (or `[deploy]`) only when the owner says it is urgent, and say so.
Previews build only with `[preview]`, when the owner asks. `claude/*` branches never deploy (`vercel.json`).

## Matching: the barcode or nothing (BigBadToyStore and Gamersheek excepted)

- A listing is matched ONLY by its JAN (Japanese EAN-13, prefix 45/49, valid check digit; `src/lib/jan.ts`), read
  from the variant barcode, the SKU or a labelled "JAN:" in the description. No JAN, no listing. Never match on a
  title (re-releases, exclusives, "Ver. 2.0" and bootlegs look alike). **The one exception (owner, 2026-11-06):**
  BigBadToyStore (`platform: "bbts"`, `src/lib/import/bbts.ts`) prints no barcode, so it is matched by Nendoroid /
  figma catalogue number AND a shared name word, only when that number belongs to exactly one JAN in the day's
  catalogue; POP UP PARADE never; read last, from its product sitemaps (never its search pages), one page a second.
  Never extend number matching to another store without the owner. **Gamersheek** (UK, 2026-11-13; `sitemap.byName`)
  prints no barcode either: matched by its whole name, both ways, one figure only, the price within 60–160% of the other
  UK stores' median, DX / 2.0 / L-size kept apart (`matchByName`, `variantMarks` in `src/lib/import/sitemap-store.ts`).
  Never add `byName` to another store without the owner.
- The title decides only whether a listing belongs (`src/lib/title.ts`): our lines, new, one figure. Pre-owned,
  damaged, bootleg, bundles, lucky bags, parts, plush, Nendoroid More/Doll/Plus and figma Styles are refused. Every
  rule changed gets a real store title in `tests/title.test.ts`.
- A figure gets a page only when 2+ stores in one region sell it (`SITE.minStoresPerRegion`). Prices under 40% or
  over 250% of the region median (3+ stores) are dropped. A JAN two stores file under different lines keeps the
  majority, and is dropped on a tie (`src/lib/merge.ts`).
- Real stores only, never marketplaces (fakes). Stores live in `src/content/stores.ts`; read two at a time; a 403,
  429 or captcha stops that store (never worked around).
- Prices are never converted between currencies, with ONE exception (owner, 2026-11-06): Japan stores (region JP,
  yen) are shown under every region's "Or import from Japan" table converted at the day's ECB rate
  (`data/public/fx.json`, `src/lib/fx.ts`), marked "≈" with the yen price beside it. A converted price is never a
  region's best price, deal, alert price, eBay reference or JSON-LD. A store charging another currency than its
  region's is still skipped. One local store plus one Japan store qualifies a figure page.
- Slugs are kept forever (`data/state/slugs.json`): a figure's URL never changes.

## Money

- Affiliate tags are added at build (`src/lib/affiliate.ts`): `figure-<region>-<placement>-<jan>` in EPN `customid`
  and Amazon `ascsubtag`; stores get `utm_source=figurecompare.com`.
- eBay and Amazon rows sit at the top of the price list, labelled "Ad"/"Paid link", rel sponsored, never counted as a
  store and never "the cheapest". Commission never decides order. Owner, 2026-12-05: paid rows blend in as ordinary price
  rows at the top; only the Best price tag and a small Ad tag remain; no tinted or larger pinned rows.
- eBay listings come only from `scripts/ebay-import.ts` in GitHub Actions (Browse API by GTIN, new, Buy It Now,
  never from CN/HK sellers, 60%–300% of the store median, no row without a store reference). The keys are GitHub
  secrets only, never Vercel. The keyset is shared with WargameCompare (5,000 calls a day, 2,500 each; owner,
  2026-10-29): never raise `EBAY_DAILY_CAP` (default 2,500) without the owner. The day is split by
  `EBAY_REGION_SHARE` (owner, 2026-11-10: US 50%, CA 16%, EU 14%, AU 10%, UK 10%), the US searched first; a share a
  region cannot use goes to the rest. Keep the US at least half.
- Amazon's API share (owner, 2026-12-29, by buy clicks): Funko Pop and Pop Mart only, US only, 10 searchItems an import and 15 getItems a
  build (`lib/amazon-share.ts`; variables can only lower it). Every other line stays at 0.
- Amazon's own price on the Amazon row (owner, 2026-11-05; ASINs 2026-11-06): the Creators API's getItems takes
  ASINs only, so `scripts/amazon-asins.ts` (daily import) finds each product's ASIN with searchItems (the JAN,
  then the figure's name) and keeps it only when Amazon's own externalIds carry our JAN; ASINs and misses are committed in
  `data/amazon/` (prices never). `scripts/fetch-amazon-prices.ts` runs first in every build and asks getItems for those
  ASINs into the git-ignored `data/amazon-live/`; the row shows the price with its time for 24 hours only
  (`lib/amazon-live.ts`, `AmazonPrice.tsx`), else its tagged search link. Never committed, never a sort, badge, deal,
  feed or quick view. Credentials `AMAZON_CREATORS_<US|UK|CA|EU|AU>_*` (GitHub secrets + Vercel Production): each
  country's own (a credential works only for its own account's tags; AU is the fallback). Amazon refuses a store
  until its account has 10 qualifying sales in 30 days; the ops check "Amazon ASINs" shows that.
  `tests/amazon-api.test.ts` pins it.
- **Louder ads since 2026-12-28 (owner: "For our non-TCG websites, I think we need to go hard on the ads"):** `TopShelf` (one eBay row under the header, every
  page, phone and computer) and `SuggestPanel` ("Suggested for you", a tab at the side that opens itself on pages 2, 5, 9 and 14, and on a computer's first
  page after a screen of scrolling), wired in `src/components/MoreAds.tsx`, rules in `src/lib/suggest-panel.ts` (the same file on the six non-card sites:
  change all six). The panel never opens itself on a phone's first page (Google marks that down), has no timer, backdrop or lock, gives way to buy buttons
  and typing, is eBay only and never for Premium members. This wins over any older "no pop-ups" or "no strip at the top" line here. `tests/more-ads.test.ts`.
- No ads beside a buy button. The older takeover (off since 2026-12-20): only the family's takeover (`lib/takeover-kit.ts`, the same file on every site; owner,
  2026-12-16 "All sites should have popups", here since 2026-12-18): eBay searches only, Funko Pop and Pop Mart first
  (`lib/takeover-tiles.ts`, static `/takeover/<region>`), never Amazon; the corner deals card stays off. No interstitial else.
- **The quick view's order (owner, 2026-12-28: the listings "should be at the very, very top"):** photo, name and cheapest price on the left;
  on the right eBay (`EbayBlock`: the stored listing, else a slim tagged search), the small price history, then the price rows, then Share.
  `tests/quickview-order.test.ts`.
- **Item pages the same (owner, 2026-12-30):** left photo and name, the alert, facts; right eBay, price history, the price rows. No best-price box.
  `tests/item-page-order.test.ts`.

## Design

Professional and unisex, for teens and adults (owner, 2026-10-28: the first candy look was too cute): neutral greys,
one red accent (`--pink` in `globals.css`, kept as a name), green for savings, Inter, flat cards with thin borders, no
mascot, sparkles, kaomoji or emoji decoration. The anime touch stays light: the star in the logo, a フィギュア kicker.
Never use character art, official logos or anime screenshots as decoration; product photos are the stores' own,
hotlinked. Respect `prefers-reduced-motion`. The home page's link picture (`src/app/opengraph-image.jpg`) is one fixed file with real
figures on it, drawn by TCG Prices' `docs/share-image/` (`Specifxx/tcgcompare`).

## Guide and blog thumbnails: a real product photo, always (owner, 2026-12-18)

"Make sure all the guides we output have an image thumbnail of an actual product or card or item ... a requirement for any guide
or blog we write in the future." Every post names its lines in `POST_LINES` (`src/lib/blog-photos.ts`); its picture is the stores'
own photos of the most-stocked figure of each line in today's data (`postPhotos`, drawn by `PostThumb`, hotlinked): its card on
the home page and /blog, its header picture, og:image and JSON-LD image. Never a drawn text-only cover, a generic illustration or AI
art. `tests/blog-photos.test.ts` fails a post without one. The home page's guides row sits right after the figure shelves and
shows on phones (owner, 2026-12-20).

## The site watches itself

`ops-monitor.yml` runs `scripts/ops-monitor.ts` every three hours; a failing check fails the run and GitHub emails
the owner. When you add a scheduled job, an external API or anything with a limit, add a check there.

## URL freeze, and no surprise navigation (owner, 2026-11-17; Grok growth report, items 5 and 9)

- **Public URLs are frozen.** No mass path change (renaming a path pattern, moving a folder of pages, a new slug scheme) ships
  without a redirect map that 301s every old URL to its new one, and a test that pins it. An old URL never 404s.
- **Hosts never change.** An agent never flips a site's host or domain. The one change in force is DexCompare's move to
  dexcompare.io (owner); every other host stays as it is.
- **No pop-unders, no `window.open` on load, no cross-host redirects, no interstitials, no ad-network pop scripts.** The only
  automatic navigation is a same-host market choice, and a click never opens anything but what it names.
- **Two sides, one footer link.** The trading-card and wargame sites (tcgprices, Rift, OP, MTG, Dex, Gundam, Lorcana, YGO, Cyberpunk,
  Bandai, Wargame) are one side of the network; Scent, KaeYoung, Motor, Cam, Figure, Sports cards and Compare Empire are the other.
  A site never lists, tiles, searches or links a site on the other side (`sameSide` in `lib/family-network.ts`, the same file in every
  repo). A page carries at most ONE link to another site of ours, in the footer, to `/our-sites` (brand names, one URL each).
  A contextual link from a guide to another game is allowed when it is natural; a block repeated on every page is not.

## Price history is a Premium feature (owner, 2026-12-30)

Everyone sees 1D and 7D, 7D first; 30D, 3M and All are locked and a press opens a quiet Premium line in place, never by itself
(`lib/history-access.ts`, `components/HistoryRanges.tsx`). Never send more than the free week in a page or the quick view's data. A paid
range draws the shops' own prices only, never eBay's or Amazon's. `tests/history-access.test.ts`.

## No best-price spotlight (owner, 2026-12-30)

"We should not have like an area ... spotlighting the best price, like buy from, like cheapest at this site ... It should be like a non-biased price row where
you have all the price rows, and we still just have eBay and TCG Play at the very top." No box, sticky bar, button, tile, sentence, title or link picture
names ONE store as the cheapest or the place to buy. Say "From $X · N stores" and link to the rows. Only the rows name stores, with their small tag; a list
of deals on several products may name each row's store. `tests/no-price-spotlight.test.ts`.

## Two rows first, one button (owner, 2027-01-02)

"CAN WE MAKE THE BUTTON THE SAME - View Deal ... ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN"; "EVEN IF THERE ISNT A
PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"". No TCGplayer on this
site, so every price table and quick view opens with eBay, then Amazon, always (where that programme pays us in the region). A price: "View deal". None: a tagged link
with "Check on eBay / Amazon" and never an invented number. Those two buttons are green, every other store's is grey (`lib/buy-button.ts`). Amazon only ever shows its API's price.
Replaces every older line on button words and colours and on hiding an unpriced row. `tests/three-rows.test.ts`.

## Visitor counting waits for a person (owner, 2027-01-02)

Vercel bills every page view and event, and a bot flood cost US$25 in a day. `components/HumanAnalytics.tsx` (the same file on every site) sends nothing until the
visitor's first tap, key, scroll or mouse move. Never mount `<Analytics>` itself. `tests/human-analytics.test.ts`.
**Buy clicks only (owner, 2027-01-02: "only the buy-click events"):** `KEEP_EVENTS` in `lib/human-visit.ts` is all Vercel receives, no page views; any other
`track()` is dropped in the browser, and there is no server-side `track()`. Adding one to the list costs money: the owner's call.

## Checks

```
npm run typecheck
npm run lint
npm test
FIGURE_DATA_DIR=tests/fixtures/data npx next build   # every page prerenders against the fixture
```

Record non-obvious decisions in `DECISIONS.md` (newest at the bottom).
