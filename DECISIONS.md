# Decisions

Newest at the bottom. Why FigureCompare is the way it is.

## Launch shape — 2026-10-28

**Owner:** "an anime figure compare one … quite more decorated, how weebs and anime enjoyers would love … cute
and pretty and colourful … and dynamic", with everything learned on the other sites applied: data in GitHub,
the site on Vercel, low Vercel cost, monitoring.

* **Lines: Nendoroid, figma, POP UP PARADE.** The research thread's rule was "start with Nendoroid and figma;
  scale figures later". POP UP PARADE is added because it is the most-bought Good Smile line, it carries the
  same clean JAN barcodes, and it is a fixed-size non-scale line, so the matching risk is the same as Nendoroid's.
  Scale figures, prize figures and Gunpla stay out (Gunpla belongs on Gundam Compare).
* **Matching by JAN only.** Figures come in look-alike versions (re-releases, store exclusives, "Ver. 2.0",
  bootlegs), so a title is never enough. A listing without a valid Japanese EAN-13 (45/49 prefix, check digit)
  is skipped. Shopify's public `products.json` has no barcode field (research probe, 2026-10-28), so the JAN is
  read from the SKU or a labelled "JAN:" in the description, and for stores marked `productJson` from
  `/products/<handle>.json`, cached by product id + updated_at and capped at 400 lookups per store per run.
* **Two stores in one region, or no page.** Comparing one shop is not a comparison, and it keeps `data/` small
  (YGO Compare's lesson: data size is build time and cold starts).
* **Regions without conversion.** US, UK, CA, AU, NZ, EU and SG, each in its own currency; prices are never
  converted. A JP region ("Ships from Japan", in yen) is built in, because importing is how many collectors buy:
  a figure page shows it under the visitor's own region as "Or import from Japan". It stays hidden until a
  Japan-based store is readable (the probe found none: AmiAmi, HLJ, Nin-Nin, Plaza Japan and Otaku Republic are
  custom sites or block runners).
* **One page per figure, not one per region.** Figure names are the same everywhere and the queries are global;
  per-region copies would split rankings (family lesson "SEO split pages"). The page carries every region's
  table and CSS shows the visitor's, chosen by a `<head>` script from localStorage or the time zone: no cookie,
  no middleware, no flash, and Googlebot (US time zone) sees the US table first.

## A fully static site — 2026-10-28

The cheapest Vercel shape there is. The family's bills came from ISR writes, function invocations and
prefetch renders (Rift Compare and YGO Compare DECISIONS, "Vercel cost"). Here:

* Every page is prerendered at the one daily build (`dynamicParams = false`), so there are no ISR writes and no
  function invocations for visitors at all. The data only changes at a release anyway, so an ISR timer could
  never show newer prices. Build time grows with the catalogue; the ops monitor warns when `figures.json` passes
  12 MB.
* No `/go` redirect route: links are tagged at build and clicks are Vercel Analytics events.
* Search is a static `/search-index.json`, fetched on first focus of the search box.
* `prefetch={false}` on every link, image optimisation off (store photos are hotlinked at 600 px from Shopify's
  CDN), robots blocks the bulk scrapers and every `?` URL.
* The only function is eBay's Marketplace Account Deletion hook, which eBay requires for production keys.

## Affiliates — 2026-10-28

* **eBay**: pinned row per region (the cheapest believable new Buy It Now listing found by barcode, else a
  search), labelled Ad. Bootlegs are mostly sold from China and Hong Kong, so those sellers are skipped, and a
  listing must sit within 60%–300% of the stores' median. Campaign: 5339155912, the one campaign every Compare
  site uses (hard-coded; see "One EPN campaign for every site", 2026-10-30).
* **Amazon**: a search row per region where an Associates tag exists (US falls back to the family tag).
* **HobbyLink Japan** (3%): searched by JAN once `HLJ_AFFILIATE_REF` exists.
* **Store programs**: a store's `affiliate` param is added when its env var is set; it is then labelled
  "Paid link". Commission never changes order.

## Design — 2026-10-28

Pastel candy palette with a night-sky theme, Fredoka + M PLUS Rounded 1c (self-hosted through @fontsource, no
Google Fonts request), sticker cards, a ribbon header, sparkles, kaomoji and an original mascot, Kira. No
character art, official logos or screenshots anywhere: the owner's no-trademark rule, and copyright. Motion
stops under `prefers-reduced-motion`. No pop-ups (family pop-up policy).

## What the first real imports taught — 2026-10-28

* **One shop under two names counts once.** Good Games and The Games Capital (AU) served the same 269
  listings at the same prices: 196 of the first 685 figures were "compared at two stores" that were one
  stock. The Games Capital is out of the store list, and `dropMirrors` (`src/lib/merge.ts`) drops any store
  whose barcode-and-price pairs are 80%+ another store's in the same region, so the next franchise twin is
  caught without anyone noticing it first. After it: 494 honest figures.
* **One name shape.** Stores write "2014 Chainsaw Man Nendoroid Kobeni", "(Stellar Blade) EVE | Nendoroid
  #2932", "Nendoroid - 1281 Waddle Dee - Kirby". `tidyName` makes every figure "<Line> <rest>" with the
  catalogue number taken out (it has its own chip, and it ends the slug). Slugs were reset once, before
  launch; from now on they are kept forever.
* **Barcodes are cached for good.** Keying the lookup cache on Shopify's `updated_at` re-asked for every
  barcode on the second run (stores bump it on each stock sync). A found barcode is kept; a product with
  none is asked again after 30 days. The 2,400-a-day budget now goes to products never looked up: Solaris
  Japan, Otaku Mart and Super Anime Store fill in over the first few days.
* **The ops monitor** warns when a store's figure collections come back empty, not when a store simply
  carries none of our lines (about 25 of the 72 do today; they are read daily and cost a second or two).
  The stores page lists only stores with a figure on the site.

## Sidebar menu and eBay on every page — 2026-10-28 (owner)

* **Navigation copies DexCompare and MTG Compare.** Desktop (xl and up) gets a sticky left sidebar with
  every line (with its count), deals, pre-orders, new arrivals, stores and the about pages; below xl the
  ☰ button opens a sheet listing the same, plus the region picker. No separate "choose your region" step:
  the region still comes from the time zone and can be changed from the header or the menu. The groups
  are one list (`src/lib/nav.ts`), so the two menus never disagree. Still static: the active link is
  marked in the browser.
* **eBay is the commission for now** (the store programs are not approved yet), so every page but terms,
  privacy and disclosure ends with an eBay strip (`src/components/EbayStrip.tsx`): real listings from
  `ebay.json` when we have three or more for the page's figures, otherwise eBay searches for the page's
  line or figure. Plus a small eBay box at the foot of the sidebar and the phone menu. Each is labelled
  "Ad", rel sponsored, tagged `figure-<region>-<placement>-…` so the reports show which placements earn,
  and drawn at build per region like the prices (no function, no request). Placed below the content,
  never beside a store's buy button, never a pop-up or a banner across the top. NZ searches go to
  ebay.com.au, which ships there. `tests/site.test.ts` fails on a page without one.

## A grown-up look — 2026-10-28 (owner)

* **The candy design was too cute.** The owner wants FigureCompare to read as a professional tool for teens and
  adults of any gender, not a kids' site. Now: neutral greys, one red accent, green only for savings, Inter, flat
  cards with thin borders, product photos on white. The mascot, sparkles, kaomoji, emoji icons, the savings
  marquee and the rainbow and polka-dot backgrounds are gone. The light anime touch left is the star in the logo
  and a フィギュア kicker on the home page. The colour tokens keep their old names (`--pink` is the red), so no
  component had to learn new ones. This replaces "Design — 2026-10-28" above.
* **The link preview shows the product.** `scripts/og/render.mjs` draws `src/app/opengraph-image.jpg` from
  today's data: the figure with the most in-stock stores in one region, five store prices, the lowest marked, the
  saving under them. Run it by hand and look before committing; Reddit and X keep a post's first thumbnail.
* **"Pre Owned" with a space is pre-owned.** Solaris Japan names its used variant "Pre Owned"; the variant and
  title filters only knew "pre-owned"/"preowned". Today the new variant was the cheaper one everywhere we
  checked, but a used copy could have been shown as the price.

## eBay first, everywhere — 2026-10-28 (owner)

eBay is the only commission until the store programs (and HobbyLink Japan) approve us, so it is never hidden:
an eBay button beside every figure's own buy button (hero and phone buy bar, `hero_ebay`/`buybar_ebay`; the
listing with its price when the eBay pass found one, else a search), the eBay row first in every price table
("Shown first", with how it compares to the cheapest store), an eBay strip at the top of every list page as well
as the bottom, and the eBay box first in the sidebar and phone menu. Stores stay sorted by price and the real
cheapest keeps its badge; the family's pinned-marketplace rule, as on the card sites.

## 136 stores, and a shop is read only in its own currency — 2026-10-28 (owner)

The owner found Eren Yeager priced only in AU and UK: the US had three big figure shops. A two-pass probe
(`scripts/probe-stores.ts`, `.github/workflows/probe-stores.yml`, results in `probe/results.json` on the branch)
read ~380 candidate shops the way the import would and 64 joined (30 US, 10 CA, 8 UK, 6 EU, 6 AU, 2 NZ, 2 SG),
among them animate USA, Japan Figure Store, Nekotwo, Good Smile US, Hobby Bee and ToyCoin.

* **products.json is priced in the shop's own currency**, whatever `?country=` asks for: Shopify Markets only
  localises the checkout. The first probe would have filed Singapore's ToyCoin as a US store with SGD prices
  shown as dollars. The import now refuses a Shopify store whose `/meta.json` currency is not its region's,
  before the cart.js check; each shop is listed once, in its own currency's region.
* New shops get `collections: ["all"]` as the fallback, used only when `/collections.json` names no figure
  collection.
* Barcodes for the new shops come from `fill-barcodes.yml` (16 runners), not the daily import's 2,400-lookup
  budget, which the biggest catalogues would take for weeks. The import's timeout is 240 minutes for 136 stores.
* Left out: marketplaces and shops behind bot protection, a Japan-priced shop (Ninoma, JPY), shops with none of
  our lines or no readable barcodes, and The Games Capital (it redirects to Good Games, already listed).

## The link preview shows the gap, not one figure — 2026-10-29

With 41 shops selling to the US, the useful fact is how far apart they are on the same box. The preview
(`scripts/og/render.mjs`) now lists five well-known figures (one per franchise, best known first) in stock at five or
more US shops, each with its lowest and highest item price, under "Same figure, same box, different price". Still
drawn by hand from today's data and checked by eye before committing.

## The eBay keyset is shared with WargameCompare, 2,500 calls each — 2026-10-29

The owner's production keyset on his second eBay account (5,000 Browse calls a day) serves FigureCompare and
WargameCompare, 2,500 a day each, so `EBAY_DAILY_CAP` defaults to 2,500 (was 2,000). The deletion endpoint now
answers a notice with 200 (eBay accepts 200 to 204; 200 is the one every guide shows) and its challenge reply is
never cached. One app has one registered endpoint; both sites keep theirs deployed.

## One EPN campaign for FigureCompare and WargameCompare — 2026-10-29

The owner chose EPN campaign 5339155911 for both sites; it is now the default in `src/lib/affiliate.ts` (was the
family's shared 5339155912). The customid (`figure-…` / `wgc-…`) tells the sites apart in EPN's report.

## One eBay campaign for every Compare site, hard-coded — 2026-10-30

**Decided (owner).** Every Compare site now sends eBay clicks to ONE EPN campaign, 5339155912 (RiftCompare's,
already set up), hard-coded in the code: no variable overrides it any more, so a forgotten secret or Vercel
value can't split the sites again. The sites are told apart by the `customid` prefix alone, which comes first
in every tag; this site's is `figure-<region>`. Supersedes "One EPN campaign for FigureCompare and WargameCompare" (2026-10-29).
Replaced: 5339155911 (WargameCompare, FigureCompare, Compare Empire, K Young), 5339231473 (Lorcana),
5339231474 (Gundam), 5339234013 (YGO). Old secrets/variables (`EBAY_AFFILIATE_CAMPAIGN`,
`NEXT_PUBLIC_EBAY_CAMPAIGN_ID`, `EBAY_CAMPAIGN_ID`) are no longer read and can be deleted.

## 2026-10-30: quick view on every figure tile (from K Young)

Owner: "I really like the kaeyoung quick view pop ups, can we do that for … all the other sites". A plain click on a
figure tile now opens K Young's quick view at once, with what the tile already shows (photo, line, name). Every
store's price then loads from `/q/<slug>`, a static JSON written at build by a `force-static` route (one file per
figure, like the pages), so opening one reads a file from the CDN, never a function; it is fetched ahead when a mouse
rests on a tile. Its rows come from `priceRows()`, the same rows the figure page draws: eBay first, Amazon second,
then the stores by price, plus the Japan import table when a figure has one. The tile is still a real link, so
crawlers, new tabs and modified clicks reach the figure page, whose server HTML keeps every price.

## A contact page and the address in the footer — 2026-10-30

The owner: "make sure that contact information is really clear on all of our websites so that any feedback feeds
into the respective emails". The address (compareempire@gmail.com, `SITE.email`) was only on `/about` and
`/privacy`. Now `/contact` (static, in the sitemap) gives it with subject-filled mailto links for wrong prices, stores,
missing figures and press, and the footer links `/contact` and shows the address on every page. Still no form: the
site has no server to send one. `/contact` joins the legal pages that carry no eBay strip.

## 2026-10-31: wrong-price reports and store suggestions go to a private GitHub repo

**Owner:** "for all of these websites … we must have the ability to report any prices that are wrong, for users to
suggest a store … it's just stored within the GitHub … a daily job that checks for that."

* Every Compare Empire site now has the same two forms: **Report a wrong price** (a quiet link under the price table
  that opens in place, never a pop-up) and **Suggest a store**. Both POST to `/api/report`
  (`src/lib/reports-github.ts`, `src/components/ReportForms.tsx`: the same two files in every site repo).
* They are filed in ONE **private** repository, `Specifxx/compare-reports`: one new JSON file per report at
  `inbox/<site>/<day>/…json`, created through GitHub's contents API with `REPORTS_GITHUB_TOKEN` (a fine-grained token
  with Contents read/write on that repo only, Vercel only). Private because the site repos are public and a note is a
  stranger's free text; the K Young reviews branch is public because reviews are meant to be read.
* Nothing about the visitor is stored: no email field, no IP, no hash of one (the per-visitor limit, 6 an hour, lives
  in the function's memory), and email addresses, IP addresses and phone-like numbers in a note are blanked before
  the write. A honeypot field swallows bots.
* Each write creates a new file (no read, no sha), so reports never race, and the commit subject never carries
  `[deploy]`/`[preview]`. The route is POST only: no page view or crawler runs it, so it costs nothing at rest.
* A daily job in that repo (`triage.yml`) keeps one issue per site listing what is still open, flags repeat
  reports of the same product and store, and warns before the token expires. A handled report is moved to
  `done/<site>/`. Until the token is set the route answers 503 and the form says to email the site's address.

## Visitor reports live on each site's own `reports` branch, not a private repo — 2026-10-31

**Owner:** "we don't need a private repo for this … just build it into each site … inside the public GitHub, it's
fine. As long as it's not reflected on the front end." This replaces the private `Specifxx/compare-reports` repo
of the entry before it; everything else in that entry (the forms, no email/IP, redaction, new file per report,
POST only, 503 until the token is set) still holds.

* Each site writes its reports to **its own repo**, on an orphan branch named `reports` (`SITE_REPOS` in
  `src/lib/reports-github.ts`): `inbox/<site>/<day>/…json`, moved to `done/<site>/…` once handled. The branch is
  never merged into `main` and never deploys: `git.deploymentEnabled.reports = false` in `main`'s `vercel.json`
  (pinned by `tests/reports-github.test.ts`) and the branch's own `vercel.json` turns deploys off as well.
* Nothing on any site reads the branch, so no report ever shows on a page. The branch is public with the source,
  which is why nothing about the visitor is stored and notes are redacted before the write.
* One token, `REPORTS_GITHUB_TOKEN` (fine-grained, Contents read/write on the twelve site repos only), set in each
  Vercel project for Production.
* The daily triage moved to RiftCompare (`Specifxx/TCGEmpire`): `.github/workflows/reports-triage.yml` reads all
  twelve `reports` branches through the API and keeps one issue per site there, plus a once-a-day "Reports digest"
  comment. Those issues are public, so they link to each report's file and never quote a note. It fails (and
  GitHub emails the owner) when a site has no `reports` branch, or the token stops working or expires within 14
  days (checked only when the token is also a TCGEmpire Actions secret). The ops monitor's job list watches it.

## 2026-10-31 — Every figure link opens the quick view

Owner, 2026-10-31: "Whenever I click on any item … I want a quick view open like K Young." Tiles already carried
`data-qv`; `QuickView.tsx` now also opens for any other plain click on a link to `/figure/<slug>` (the search box's
results), reading the slug from the href, and `/q/<slug>` also returns `name`, `line` and `img` for those. Links inside
the quick view and on the figure's own page, and modified, middle and new-tab clicks, navigate as before.

## eBay: local sellers, delivered prices (2026-10-31)

A WargameCompare visitor's feedback (the owner passed it on for every sister site): eBay rows from overseas sellers
carried postage that made "a lot of wasted clicks". The pass keeps sellers in the region's own
country (`localSeller`: the region's own country, any EU country for the EU) and sends the buyer's country and a central postcode as `contextualLocation`, so eBay quotes real postage.
`ebayPick` keeps only a listing whose postage eBay states and stores the DELIVERED price (`p` = item + postage, `sh` the
postage); the price table says "incl. postage". Sellers in Japan, the products' home country and often the cheapest genuine source, stay
for every region (owner, the same day), priced with their postage like any other row; so the search asks only for
`deliveryCountry` and `localSeller` does the rest. Rows stored before this have no `sh`
and are hidden (`getEbay`), and the next eBay pass searches them first.

## Christmas theme: 1 November to Boxing Day (2026-11-01)

Owner, 2026-11-01: every Compare site gets a Christmas theme after the Halloween one, each its own take. Snow over the hero, a tree and gifts in the right corner, a candy-cane stripe under the header, lilac turned pine green, a Santa hat on the logo and a quiet メリークリスマス on the kicker. Prerendered pages carry the markup; the boot script decides whether it shows.

The season window is fixed in `src/lib/season.ts`: 1 November to 26 December, every year, by the visitor's own
date, stamped on `<html data-season>` by an inline boot script before first paint. `?season=christmas` previews it out
of season and `?season=off` hides it in season. Every decoration is CSS-gated on that attribute, `aria-hidden`,
`pointer-events: none`, painted under the content (never over a price or a button), animated with `transform`
only, and stopped under `prefers-reduced-motion`. The page's content and links stay in the server HTML; the season
adds no request, no script beyond the boot line and no database or data read. The shared rules sit between
`xmas-common:start` and `xmas-common:end` in `globals.css` (identical on every sister site); this site's colours sit in
the `xmas-site` block after it. Art is eight small SVGs in `public/xmas/`. To end it early, move the `to` date; after
Boxing Day it switches itself off.

## 2026-11-01: A beta community forum, no accounts, posts in this repo

The owner asked for "user forums ... you don't need to be able to sign in ...
put your name down ... it'll save your name ... all of this is public data ...
keep it within each website's repository", on every site, to give the sites a
reason to come back that search rankings alone don't. `/forum` (docs/forum.md):

- **Storage:** `forum.json` on this repo's public orphan branch `forum`
  (never deployed: its own vercel.json, plus `deploymentEnabled.forum: false`
  here). Written only by `POST /api/forum` with the visitor-reports token;
  a write reads the file's sha and retries when two posts race.
- **Cost:** pages read the file from raw.githubusercontent.com inside their
  normal cache life, never per visit; the browser fetches the newest copy from
  GitHub directly, so a new post shows in minutes with no deploy, no function
  and no database. Rebuilding pages for posts would have meant a build per post.
- **Spam:** honeypot, a 2.5 s minimum on the form, per-visitor limits (4 per
  10 min, 20 a day, 4 threads a day) and a per-instance cap, all in memory; no
  IP, email or hash is stored, and emails/IPs/phone numbers in posts are
  blanked. Links to other sites and slurs or strong profanity are HELD (filed
  under `held/` and flagged in the daily reports triage), never published.
- **Not dead when empty:** the site's topics with a line and a few prompts;
  never an invented post.
- **SEO:** threads are in the server HTML; a thread is noindex until it has a
  reply, the forum page until any thread has one; indexed threads carry
  DiscussionForumPosting JSON-LD.
- **Moderation:** the owner asks Claude; a post is removed by an edit to
  `forum.json` (`removeFromForum` in `src/lib/forum/core.ts`).

## 2026-11-01 — Series hubs (/series/<slug>)

Bill asked for SEO hubs for niches on every site. Figure searches name the franchise ("jujutsu kaisen nendoroid",
"hololive figma"), and the site only had line hubs, so `/series` lists 22 franchises with 12 or more figures and each
gets a prerendered page (src/content/series.ts, src/lib/series.ts; every region's prices in the HTML like every page,
at most 96 tiles). A figure joins a series by its NAME: fine for grouping, never for matching a listing, which stays the
JAN's job. Patterns are a series name or a character name nobody else carries ("Asuna" but not Blue Archive's Asuna
Ichinose); `tests/series.test.ts` holds real titles. Figure pages link their series; the hubs are in the sitemap and
the side menu.

## 2026-11-01: eBay and Amazon rows look like the other price rows

The owner: "the ebay and amazon links should blend in and look exactly the same as the other price rows … reflect that
change on the other sites that require it." Paid marketplace rows (eBay, Amazon, and TCGplayer where it is pinned) keep
their place and their "Ad"/paid-link label, but lose their brand tints and brand-coloured buttons: they use the same row
and the same button as a store. They are still never counted as a store and never re-ranked by commission. This
reverses the 2026-10-30 "bright, catchy colour" pinned rows; eBay ad strips and panels outside the price rows keep
their own look.

## 2026-11-01 — The US comes first in the eBay rotation

Owner, 2026-11-01: "the eBay API for all websites should also prioritise the US." `planEbay` rotates every
(figure, region) pair by its last check, never-checked first, so every region came round equally. Now a US pair's last
check counts as a day older (`US_HEAD_START_DAYS`) and the US wins a tie, so US figures are searched first and about a
day sooner on every lap, while the other regions still turn over (a US pair checked two days after a UK one waits).
The cap is unchanged (`EBAY_DAILY_CAP`, 2,500).

## 2026-11-02 — Black Friday page

`/black-friday` shows today's deals per region (`dealsIn`, the same tiles as `/deals`) under a Black Friday heading, at
one URL kept every year so links and rankings carry over. It has to be indexed weeks before the day (27 November 2026),
so it ships now; the footer and sitemap link it all year. Prerendered at the daily build like every page. Never a "was"
price of our own, a countdown, "ends soon" or an invented sale. Dates are pure (`src/lib/black-friday.ts`, tested). Part
of the passive-growth plan (owner, 2026-11-02: no daily Reddit posts).

## 2026-11-02 — Free link badges

`/widgets` gives blogs, clubs and stores plain-HTML link badges (a figure, a line, "our prices are compared here") that
the daily outreach offers instead of asking for a link (passive-growth plan, owner 2026-11-02). The card sites have a
live price iframe; this site doesn't, because a live badge needs a function or a script, and the site is fully static.
Each badge is one `<a>` with inline CSS (`src/lib/link-badges.ts`, tested), so the link sits on the other site's page.

## 2026-11-02 — Self-updating price report

`/price-report` is one page, kept at one URL, prerendered at each daily build from that day's prices: per region, how
many stores and figures are on sale, the typical gap between the cheapest and dearest store for the same JAN and how
often it is 10% or more, and the median price of a figure per line. It is the citable asset the daily outreach offers
figure writers (passive-growth plan, owner 2026-11-02), with a quote line. Pure numbers in `src/lib/price-report.ts`
(tested; the same file as KaeYoung's).
## 2026-11-02 — The monitor reports to Empire HQ; only red mails

The owner asked for one Monday email instead of a mail per site (the control tower, approved 2026-11-02). The ops
monitor now writes every result to `ops-status.json`, and its workflow force-pushes it as `status.json`, one orphan
commit, to this repo's public `ops-status` branch (never deployed, `vercel.json`). RiftCompare's ops monitor reads it
every three hours for Empire HQ (riftcompare.com/admin/hq) and the one Monday report, and mails the owner itself if
the file goes quiet for a day (a stopped monitor cannot mail). Only a FAILED check fails the run, which is GitHub's
email to the owner; warnings wait for HQ and Monday. The file carries status and the monitor's own sentences only,
the same as the public Actions log.

## 2026-11-02 — Seasonal sale pages

`/boxing-day`, `/january-sales`, `/lunar-new-year` and `/valentines-day` (owner-approved growth plan, 2026-11-02):
one URL each, kept every year like `/black-friday`, built weeks ahead so they are indexed before the day, with
the Black Friday page's rows (`dealsIn` per region, every region in the HTML, CSS showing the visitor's) from one
component, `src/components/SaleSeasonPage.tsx`, prerendered at the daily build. The intro names every region we
cover, never one country. Dates, the year a page is about (it rolls over a week after the event) and the intro are
pure in `src/lib/sale-seasons.ts` (`tests/sale-seasons.test.ts`); Lunar New Year is a published-date table to 2040
(6 February 2027). Footer and sitemap. Never a "was" price, a countdown or an invented sale.

## 2026-11-02 — Price alerts through RiftCompare's shared service

The owner chose "Yes, one shared service" for email price alerts on the sister sites. The site stays fully static,
with no database, accounts or mail key; the figure page gains an "Email me when the price drops" form.

- **The form** (`components/PriceAlertForm.tsx`, the same file on every sister site; `FigureAlert.tsx` reads the
  visitor's region with `useRegion`, since the page is one file for every region) posts
  `{site, productId (the JAN), region, email, targetCents}` straight to `https://riftcompare.com/api/sister-alerts`.
  RiftCompare keeps the address, sends one confirmation email (double opt-in) and checks daily. This site stores
  nothing and holds no key; it adds no function (the form is client-side, the feed `force-static`).
- **The prices** come from this site's own static `/alert-feed.json` (`lib/alert-feed.ts`), prerendered with each
  release from `figures.json`: `bestIn()` per region, the page's headline (cheapest orderable store price, never eBay
  or Amazon, never converted), Japan left out; plus the deals page's top three per region, with no reference price.
  WargameCompare's alert emails may end with one of them.
- The privacy page says what the form sends and links to RiftCompare's.

## 2026-11-02 — Share buttons

The owner wants word of mouth to be a big growth driver on every site (RiftCompare's DECISIONS has the twelve-site
entry). The figure page and the quick view get a Share button: the phone's share sheet, else the link and message
copied. No pop-up, no reward, and no function: the message (the real gap between the cheapest and dearest orderable
store in each region, `lib/share-texts.ts`) is written at build into the page and the quick view's static JSON, and
the button picks the visitor's region from the root's `data-region`. No per-figure share image: drawing thousands at
build is not worth the build time while the site-wide card exists. Every shared link carries
`utm_source=share&utm_medium=figure`; the button sends a Vercel `share` event, `ShareArrival` one `share_visit` per
tab when a shared link brings someone, and RiftCompare's weekly growth report counts both.


## Sites that grow each other: the family feed, cluster blocks and short footers (2026-11-02)

Owner, 2026-11-02: "We need each site to help each other grow as a team effort", and the
footer family lists were "a bit convoluted … I'm wondering if it actually helps". Plan:
"Sites that grow each other" in the consolidation doc (https://claude.ai/artifact/QjrWGrfBqH4sKctwdjwptK).

- **Three clusters** (`src/lib/family-network.ts`, the same file in every repo): card games
  (Rift, OP, Dex, MTG, Gundam, Lorcana, YGO, Cyberpunk), hobby (Wargame, Figure, Gunpla on
  Gundam Compare) and tech (Compare Empire, CamCompare). KaeYoung stays out.
- **The family feed.** Each site's own daily data job writes `family-feed.json` (its best real
  deals and pre-orders today, per region) beside the data it already commits, and copies its
  cluster sisters' feeds from raw.githubusercontent.com into `family-cluster.json`. Pages read
  the committed file: no database of another site, no request-time fetch, no new function. A
  feed older than four days, from the wrong site, with a link off its own host or a saving that
  isn't the arithmetic of its two prices is dropped (`validFeed`), so a block shows less, never a guess.
- **One block per page**, on the deals, Black Friday and pre-order pages: one tile per sister with
  its best item in the visitor's region, else the US price in its own currency. Labels never name
  a country. Plain followed links inside a cluster.
- **Footers: one short line.** The sites of our own cluster by name, then one "A Compare Empire
  site" link to https://compareempire.com/network, which lists every site. Why: nothing counts
  footer clicks, footer links get few, and Google gives little weight to sitewide links between
  one owner's look-alike sites (12 sites all cross-linked in every footer is the pattern it can
  read as a link scheme). Cross-traffic should come from the price blocks, which people have a
  reason to click.
- Here: `src/lib/family.ts` (deals from `dealsIn` against the dearest store, pre-orders' cheapest store, per region; "Ships from Japan" stays out of the network and shows the US tiles), `scripts/family-sync.ts` in `import.yml` before the data commit, files in `data/family/` read at build, the hobby block (Gunpla on Gundam Compare, WargameCompare) on `/deals`, `/black-friday` and `/preorders`, every region in the HTML as `.rp-XX`, an amber-only "Family feed" ops check, and a footer list of the two hobby sisters plus the network page. `SISTER_SITES` is gone.

## 2026-11-02 — Amazon Associates: following the Operating Agreement's Dos and Don'ts

The owner sent Amazon's own "Operating Agreement: Top Dos and Don'ts" page (2026-11-02: "make sure you
are following these instructions for all amazon affiliates"), and every site was audited against it.
The rules we keep, on every Compare Empire site:

- **Disclosure beside every Amazon link** ("Ad" / "Paid link"), and Amazon's statement "As an Amazon
  Associate I (we) earn from qualifying purchases." in the footer of every page.
- **Amazon's trademark notice** in the footer of every page: "Amazon and the Amazon logo are trademarks
  of Amazon.com, Inc. or its affiliates." No Amazon logo, screenshot, review or Amazon's own colours
  (its orange): the page "Don't use style or color of Amazon site which may cause confusion".
- **Links lead to a specific product** (an ASIN, or a search for that exact product's name), never a
  category or generic search: "All the links or buttons on your site should take customers to specific
  products on Amazon."
- **No Amazon link in a pop-up or layer**: the quick views show none; product pages carry the row.
- **Never Amazon prices in price tracking or alerts** ("Don't track prices or set price alerts"), and no
  Amazon link or trademark in any email, SMS or printed material.
- Every link tagged, rel="sponsored nofollow"; no incentive (cashback, discount) for buying through it.
- Here: the footer gained the statement and trademark line; the quick view rows (/q) have no Amazon row.

## 2026-11-02 — The region chooser in the home hero, with drawn flags

Owner: "the region switcher must be more prevalent on all sites, on the main home page hero etc … and have
the flags as well". The home hero has a "Prices for" row of every active region as a flag chip, above the
search (`RegionChips` in `RegionPicker.tsx`, the same `setRegion` as the header), replacing the small select
in the stats line. The header menu shows the region's flag and code with the native select laid invisibly
over them; the in-page region tabs, the phone menu and /stores carry flags too.

- **Flags are inline SVG (`src/components/Flag.tsx`), never emoji and never image files.** Windows draws a
  flag emoji as two letters; image files would break the no-new-hosting rule. Japan's flag is in the set
  for "From Japan". The page stays fully static: the chips are a client component over prerendered HTML.
  The same file is in every Compare Empire repo that has a region switcher; keep the copies identical.

## 2026-11-02 — At most one production build every 12 hours, and no branch but production deploys

**Why.** The owner capped Vercel spend at $5–6 a day across every site. 1 November cost $11.82 (normally
$2–4), and Build CPU was the largest line ($4.26), followed by CDN requests and ISR writes, which every
build multiplies (a deploy empties the page cache, so the next crawl re-renders and re-writes every page).
The `[deploy]` gate itself held; its premise did not: sessions landed 7–14 `[deploy]` commits a day per site
(manual "release now" runs and `[deploy]` in merge subjects), RiftCompare, OP, MTG and DexCompare alike.
Compare Empire's site built on every push to its production branch (84 commits that day) and CamCompare on
every three-hourly price commit, because neither had the gate.

**What.**
- `scripts/vercel-ignore-build.sh` skips a production `[deploy]` commit when the last production
  deployment (`VERCEL_GIT_PREVIOUS_SHA`, set by Vercel in that step) is under 12 hours old; the commit
  rides the next release. `[urgent]` in the SUBJECT overrides it, and only when the owner says a release
  cannot wait. An unset or unreadable last deployment builds (fail open). `tests/deploy-gap.test.ts` pins it,
  and the file is the same in every Compare Empire repo.
- `vercel.json` `git.deploymentEnabled` starts with `"**": false` and enables only the production branch
  (Vercel: when a branch matches several rules, any `true` wins). No preview is built for any branch or pull
  request, `[preview]` included; the older per-branch `false` entries stay for orphan commits' own copies.
- So "push to prod" means land on the production branch; the release reaches visitors within a day.

## 2026-11-03 — Footers link only card sites to card sites; every other site lists no sisters

The owner asked whether linking every Compare Empire site together helps or is a risk for search and for how the
sites look. Verdict: a sitewide footer link between sites one person owns carries little ranking value (Google
discounts it), and a mesh of unrelated sites (camera, appliance and figure sites in a card site's footer) can read
as a link network and looks odd to a reader. The owner said do it.

- `footerSisters()` in `lib/family-network.ts` (same file in every repo) now returns the other card sites for a card
  site and nothing for any other site. Gundam's Gunpla side no longer pulls WargameCompare and FigureCompare into its
  footer; the engine footer's heading is "Other card games".
- WargameCompare, FigureCompare, CamCompare and Compare Empire show no sister list in their footers, only one
  "A Compare Empire site" link to compareempire.com/network (Compare Empire: its own /network), the one page that
  lists every site. KaeYoung still links none.
- Anchors stay the brand name only, and links stay plain followed links: they are honest links between sites with
  one owner, not paid, so no `sponsored`/`nofollow`.
- Kept: the "Other card games" / hobby / tech price blocks on deals, Black Friday and pre-order pages
  (`clusterSisters`). They sit on a few pages, show real prices a reader of that page may want, and are not sitewide.

## 2026-11-03 — The quick view shows the product's own link

**Why.** Owner: "quickview popup should have a link change as well for all sites, instead of using the same link". The
pop-up kept the list page's URL, so a copied or bookmarked link lost the product, and Back left the page instead of
closing the pop-up.

**What.** Opening a quick view pushes the product page's own existing URL (/figure/<slug>) with `history.pushState`
(`src/lib/quick-view-url.ts`, the same file on every site). Back closes it and restores the list's URL, Forward reopens it,
closing it (×, Escape, the backdrop) steps back, so the history never fills with pop-ups. "See price history and details"
only hides the pop-up and navigates to the URL already shown, which Next turns into a replace: Back from the product page
goes to the list. The entry copies Next's own history state (`__NA` and the router tree), so the app router passes the
push through and the page under the pop-up never re-renders.

**SEO.** No new URL exists: the link is the canonical product page, which a reload, a share or a crawler gets in full
server HTML. Never a `?view=` or `#` variant (duplicate URLs, extra CDN copies). Pinned by `tests/quick-view-url.test.ts`.

## 2026-11-03 SEO audit: homepage schema, breadcrumbs, llms.txt, 55-char title

Bill's network SEO audit found no JSON-LD on the homepage, 12 empty `alt`s and a 61-character title. The homepage now
carries Organization + WebSite + a printed FAQ with FAQPage and links every line hub; figure, line hub and series pages
show a breadcrumb trail with a matching BreadcrumbList (`src/lib/seo.tsx`). The eBay strip and family cluster photos are
named. Product/AggregateOffer already existed on figure pages. `/llms.txt` is a static route. The sitemap (about 4,000
URLs) stays one file. hreflang is deliberately absent: every page is ONE URL for all regions. `tests/seo.test.ts`.

## Rate us and "What people say", run by RiftCompare (2026-11-03)

The owner wanted RiftCompare's rating pop-up on every site, each site's reviews public, and every written review approved in
RiftCompare's admin; star ratings count at once. This site stores nothing and gains no function: the corner card
(`components/site-reviews/RateCard.tsx`, in the root layout) posts cross-origin to `https://riftcompare.com/api/site-reviews`,
and the homepage's "What people say" reads the score and approved reviews from `https://riftcompare.com/api/site-reviews/figure`
in the browser (public JSON, CDN six hours), so every page stays a static file. The card copies RiftCompare's corner card, not
its rating drive: never on arrival, after 4 pages and 3 minutes or on return from a store tab, at most three times 14 days
apart, always closable (no pop-up policy breach: it is a small corner card, not an interstitial); "Rate us" in the footer opens
it. While no ad script is on the page it says "We don't run banner ads, so if this helped, please leave us a review." No email
asked for, never review markup. RiftCompare's DECISIONS.md, "Every site's reviews, approved in one queue".

## 2026-11-03: A Creators page and a homepage bubble, like RiftCompare's

Owner: "having the creators page for all of these sites as well is really, really good. Like just a bubble and then a
really nice formatted creators page, just like how RiftCompare does it." Word of mouth from creators and visitors is the
sites' main growth channel, so every site gets one.

`/creators` is RiftCompare's page in FigureCompare's theme, without the parts that need a database: the list is the
static array in `src/lib/creators.ts` (empty until the first creator agrees; the grid shows "Your channel here" spots,
never an invented creator), applying is a pre-filled email to `SITE.email`, and there are no creator codes. "Buy them a
coffee" is the creator's own Ko-fi, Patreon or tip page: the site never handles the money. No emoji or character art
(the design rules): the marks are the logo's star and a coffee cup, drawn inline. `CreatorsCornerBadge` is the bubble in
the homepage hero (top-right from sm, a pill above the kicker on a phone); the sidebar's "More", the footer and the
sitemap link the page. Prerendered like every page, with the usual eBay strip at the foot. Not called "partners"
anywhere: that word means the affiliate links.

## 2026-11-04: 14 stores from the big-store gap research (probe round 2)

Owner: "ensure all big stores are captured with no gaps … I don't have domain knowledge outside of Australia". A
research pass per region (Good Smile's partner-shop list, the r/AnimeFigures trusted-store list, Kotobukiya's and
Bandai Spirits' stockist lists, the country guides) named 86 figure shops not on the list. The probe
(`probe/results.json`) read them the way the import does; 14 read ten or more of our lines by JAN in their region's
currency and were added: Australia Animeworks, MegaCulture, One Stop Anime; Canada Navito World (3,900 JAN-matched
listings), Doki Doki Land; Europe Finanime (WooCommerce), Manganim, AniMuchuu, Amuzzi; Singapore Candytoyo, Toy Or
Game, Ani Mecha, Chronicles INC; US Books Kinokuniya USA. Left out: Shopify shops whose feed carries no JAN
(Nakama Toys, Otaku Pop US, Anime House NZ, Aniverse NZ, Unifig, Tistaminis, The Mad Shop, Global Gear, Good Smile
Europe's feed, Animefigures UK and the other Woo shops with 0 matched).

**The biggest names cannot be read**, and stay off until an adapter exists: BigBadToyStore, Entertainment Earth,
Tokyo Otaku Mode, Crunchyroll Store (US/AU), Kinokuniya aside; UK Forbidden Planet (forbiddenplanet.com), Zavvi, HMV,
Gamersheek; Figuya, Yorokonde, Archonia, Anime Island (EU); Anime Kaika, Mighty Ape, Popcultcha, Sugo Toys, Gamesmen
(AU); Mighty Ape NZ: custom platforms, no Shopify or WooCommerce feed, several behind bot walls. PrestaShop shops
(Mangatori, Myth Factory, Nekonokoe) have no feed either.

## 2026-11-04 — List your store: stores come to us

The owner stopped cold email outreach ("not really doing anything") and set the aim: be popular enough that stores
ask us, and encourage the ones that do. Every Compare Empire site now has `/list-your-store` (shared
`ListYourStore.tsx` + the `ListStore` form in `ReportForms.tsx`), linked from the footer, `/contact` and the stores
page: what a store gets (free, no contract, never pays to rank), what we need (a readable shop, own currency,
established), and what happens next (checked within a few days, reply through the store's own contact details).
The request is filed as a `suggest-store` report with `issue: "owner"`; RiftCompare's daily reports triage puts
those first and asks for a reply within two days. No email is asked for (the reports branch is public); no pop-up,
no cold email. RiftCompare and OP Compare keep their `/stores/suggest` page (now the owner pitch) and redirect
`/list-your-store` to it.

## 2026-11-05: Amazon's own price on the Amazon row, from the Creators API, by barcode

The owner's US Associates account was approved today and he asked for Amazon's API prices as price rows on every
site ("especially Compare Empire"; until now only CamCompare and Compare Empire had the machinery, and both wait
on Amazon granting access). Ported from KaeYoung the same day. Here it is the simplest shape the barcode allows: `scripts/fetch-amazon-prices.ts`
runs first in every Vercel build and asks the Creators API `getItems` for each product BY JAN (ten a call, one
call a second, `AMAZON_BUILD_CALLS` calls a region, 30 by default: the 300 products with the most stores), in
every region we have a tag for (US, UK, CA, AU, EU). No title matching and no ASIN finder: the barcode is the
match, as it is for the stores. The result goes to the git-ignored `data/amazon-live/<REGION>.json`; nothing is
committed (Amazon's licence lets a price be kept 24 hours and shown with its time). The product page's Amazon
row (`PriceTable.tsx`, through `lib/amazon-live.ts`) then shows Amazon's new, in-stock, buy-box price with "as of
<time> <region clock>" and the licence's disclaimer, links to the item's own `/dp/` page instead of a search, and
the browser hides the price after 24 hours (`AmazonPrice.tsx`) since the static page may be served that long.
A price under 60% or over 160% of the region's store median is dropped (a re-release, a bootleg, a fantasy
seller). Never a sort, the cheapest badge, deals, history, the alert feed, metadata or the quick view
(`tests/amazon-api.test.ts` pins the reader to the price table and the client to the build).

One credential serves every store: `AMAZON_CREATORS_AU_CLIENT_ID` / `_CLIENT_SECRET` / `_VERSION` as Vercel
Production variables (the same values as Compare Empire's and KaeYoung's; `AMAZON_CREATORS_<REGION>_*` would override for
one store). Access is per marketplace and opens by itself once that store's account has qualifying sales
(about 10 in 30 days); a refused store is skipped and the row keeps its search link, so the feature costs
nothing until then and switches on without a code change. The ops monitor cannot see a Vercel build, so a
failed fetch is silent by design: the fallback is the row as it was.

## 2026-11-06: Good Smile US is read whole, not through its collections

A visitor asked why Good Smile (US and Global), AmiAmi and BigBadToyStore were not compared. Good Smile US was
listed since 2026-10-28, but the collection finder (`pickCollections`) read 75 of its products: its
`/collections.json` has 250+ franchise collections, the ones named "good-smile-…" are small, and the whole
catalogue (1,614 published products, 570 of our lines, 538 with the JAN as the SKU) sat in collections it never
picked. A store can now say `allProducts: true` (`src/content/stores.ts`) and the reader pages `/products.json`
instead: the maker's own shop is the one place every line is, and the title filter keeps the rest out. Checked
by hand on 2026-11-06: 156 orderable Nendoroid / figma / POP UP PARADE products, all with a JAN.

The others stay out, and why: Good Smile's global shop (goodsmile.com, priced in yen; under maintenance on the
day, and the JP region is hidden because prices are never converted), AmiAmi (yen, a script-drawn shop with a
private API, never worked around), Good Smile Europe (its storefront feed publishes one product and SKUs are
internal codes), BigBadToyStore and Entertainment Earth (custom platforms; BigBadToyStore's product pages carry
a price in JSON-LD but no barcode, and the rule is the barcode or nothing: see the next entry if that changes).

## 2026-11-06: BigBadToyStore, matched by catalogue number: the one exception to "the barcode or nothing"

The same visitor asked about BigBadToyStore, the largest US figure shop, and the owner wants US listings ten times
Australia's. BigBadToyStore runs its own platform: no product feed, grids drawn by script, its search pages disallowed
by robots.txt, and no barcode on a product page. What it does have is schema.org JSON-LD on every product page (name,
price in USD, stock, photo) and the Nendoroid or figma catalogue number in every slug and title. So this ONE store is
matched by number, not barcode (`src/lib/import/bbts.ts`, `platform: "bbts"`), under rules that keep the barcode rule's
promise:

- Nendoroid and figma only; POP UP PARADE has no number and is never matched.
- The number must belong to exactly one JAN in the day's catalogue (built from the barcode stores' listings after
  they are read, `indexByNumber`). 409 of the catalogue's 3,690 numbered figures share their number with another JAN
  (re-releases, DX versions, a store's mislabelling): those are dropped, not guessed.
- The store's title must share a name word with the catalogue's name, so a mistyped number never attaches the wrong
  character; the title still goes through `readTitle`, so dolls, Nendoroid More, parts, pre-owned and bundles are
  refused as everywhere else. Several packaging grades of one product ("Mint", "Mint Pro") are one offer, the cheapest
  orderable.
- Read last, from the product sitemaps robots.txt names, one page a second, at most `BBTS_PAGES` (2,500) a run: about
  2,000 pages on the 2026-11-06 sample (69% of its numbered Nendoroid and figma slugs are in the catalogue).
- Every public line that said "only by barcode" (the figure page's note and FAQ, the stores page, List your store,
  CLAUDE.md) now names the exception. Never extend number matching to another store without the owner.

Checked and left out the same day: AmiAmi (yen, a script-drawn shop with a private API, never worked around), Good
Smile's global shop (yen; the JP region is hidden because prices are never converted), Good Smile Europe (its
storefront feed publishes one product and SKUs are internal codes), Entertainment Earth, Crunchyroll Store and Tokyo
Otaku Mode (custom platforms, no feed, no number in a slug to match on).

## 2026-11-06: Japan stores, shown in every region converted from yen

The owner, on the same visitor's question: "even if it's priced in yen, you can convert it ... as long as you can
ship to that country, it's fine ... we want to cover." Until now no price was ever converted and the JP region sat
empty. Now:

- Japan stores are region JP, priced in yen (their offers stay in yen in `figures.json`). Every other region's
  figure page and quick view shows them under "Or import from Japan", each price as "≈ US$40.80" with "¥6,182 ·
  ships from Japan" beside it, converted at the day's European Central Bank reference rate. The import writes the
  rates to `data/public/fx.json` (Frankfurter, no key); a failed fetch keeps yesterday's, and rates older than seven
  days are not used (the rows fall back to yen). The ops monitor shows the rates' age (amber only).
- A converted price is never the region's "Cheapest" headline, a deal, an alert price, an eBay or Amazon reference,
  metadata or JSON-LD: it excludes international shipping and import tax, and the rate moves. Where a region has no
  store at all, the headline box says "From Japan: ≈ US$40.80 at HobbyLink Japan (¥6,182, plus international
  shipping)" with a link, never "cheapest in the US".
- One local store plus one Japan store now qualifies a figure page (`mergeListings`); a Japan store alone does not.
- First Japan store: HobbyLink Japan (`platform: "hlj"`, `src/lib/import/hlj.ts`). No feed or sitemap, but every
  product page has JSON-LD with the barcode (gtin13), the yen price and the stock, so it is matched by JAN like the
  Shopify stores. The list comes from its search pages for the three lines (robots.txt allows them); only titles
  `readTitle` accepts and HLJ marks in stock, pre-order or back-order are opened, one a second, `HLJ_PAGES` (2,500) a
  run. Its affiliate reference (`HLJ_AFFILIATE_REF`, whole `key=value` pairs) is added to its rows; its pinned
  "search by barcode" row stays only on figures HLJ has no offer for.
- Still out: AmiAmi (a script-drawn shop behind an anti-bot layer; its private API is not ours to call), Good Smile's
  global shop (offline since 23 October 2026 after a security breach; recheck when it reopens). Yen-priced Shopify
  shops in Japan were sent through the store probe the same day (`probe/candidates.txt`, round 3).

## 2026-11-06 — Awin: a store that accepts us pays from the next build, with no step by hand

**Decision (owner: "check if we are making the most of Awin, and if it's not there, just do it"):** the family's Awin
account (Compare Empire, publisher 3144410) is read each morning by Compare Empire's `scripts/awin-sync.ts`, which
publishes the programmes that accepted us, with their tracked domains, in its public `data/awin/programmes.json`. This
site copies that file first in every build (`scripts/fetch-awin.ts` → `src/lib/awin-programmes.json`; the committed copy is
an empty list, so a failed fetch only leaves links untracked). `storeUrl` turns a link to a joined advertiser's own domain
into its Awin deep link to the same page (`clickref=<site>-<store>`), and `storePays` marks the row "Paid link". A store's
own affiliate variable, when set, still wins. Order and prices never change; eBay and Amazon are never wrapped.

## 2026-11-06 — Store thumbs up and down, one tally shared by every site

**Decision (owner: "a little mini area where you can rate a shop … thumbs up a store or thumbs down a store … across all
the sites you can now see that these stores are trusted"):** every store row carries two tiny thumbs beside the store's
name (`src/components/StoreVote.tsx`, the same file on every Compare Empire site), with counts once a store has votes and
a green "Trusted" mark from 3 thumbs up and 80% of the votes. RiftCompare keeps the votes and serves one public tally
(`riftcompare.com/api/store-votes`, CDN six hours), keyed by the store's host without "www.", so a shop listed on several
sites shares its thumbs; this site stores nothing and fetches the tally in the browser only (no function, no build
step). One vote per browser per store, a few per network, marketplaces (eBay, Amazon, TCGplayer…) get none. Votes never
order prices, hide a store or decide the cheapest. RiftCompare's DECISIONS.md, 2026-11-06, has the rules; change the
component there first and copy it.

## 2026-11-06 — Buy links open the store's checkout

**Decision (owner: "for all the sites that we can, send them directly to the checkout page, with the item in the
basket"):** an orderable listing at a Shopify store that pays us nothing opens that store's checkout with the figure in
the cart, through Shopify's cart permalink (`/cart/<variant id>:1`), as RiftCompare (#340), OP Compare (#99) and
KaeYoung (#58) do. The import names the variant on an orderable Shopify listing's URL (`?variant=<id>`, still the
product page), and `storeUrl` turns it into the cart link at build with `utm_content=checkout`. A store with its own
affiliate code or on Awin keeps its product page (its tracking runs there); eBay, Amazon, BBTS, HLJ and WooCommerce
stores are unchanged. `buy_click` stays retailer + placement (two properties). `lib/checkout-link.ts`,
`tests/checkout-link.test.ts`.

## 2026-11-06 — A cart list on every site

**Decision (owner: "I really like the cart feature … all of our websites"; built on RiftCompare first, TCGEmpire
#346):** every store price row gets an "Add to cart" button, and the header a cart with its count on every width.
`/cart` (static, noindexed, out of the sitemap) groups the lines by store with ONE "Check out at <store>" button per
store: Shopify's cart permalink `/cart/<variant>:<qty>,…`, which fills that store's cart and opens its checkout. The
list lives in the visitor's browser only (`localStorage` `ce_cart_v1`): no account, no database, no function. The page
re-checks each line's price and stock from the store's own `/products/<handle>.js` in the browser (Shopify serves it
with CORS open) and leaves a sold-out line out. A line is cartable only when the row's own buy link already is a cart
permalink (the single-click checkout links), so Awin and partner stores, and rows whose variant we don't know, stay
"manual" lines on their own tracked links; eBay, Amazon, TCGplayer and Cardmarket are never lines. Shared files, the
same in every site (port fixes by hand): `src/lib/cart-list.ts`, `src/components/cart/*` (`cart-config.ts` is the
one per-site file; styles imported once from the root layout), `tests/cart-list.test.ts`.

## 2026-11-06: Amazon prices find ASINs by JAN first (ported from ScentCompare #20)

The 2026-11-05 build fetch asked getItems with `itemIdType: "EAN"`. The Creators API documents ASIN as the only
itemIdType, so it could never have priced anything, even once Amazon opened access. Now `scripts/amazon-asins.ts`
runs in the daily import: per region, products with the most stores first, one searchItems by the JAN and,
failing that, one by the figure's name, kept only when the result's own `externalIds` list our JAN (a wrong match is worse
than none). Up to 300 calls a region a day (`AMAZON_SEARCH_BUDGET`), misses retried after 30 days,
`data/amazon/asins-<REGION>.json` committed (ASINs may be stored, prices may not). The build prices those ASINs, ten
a call, still within 60–160% of the store median. Credentials are per country (the AU credential answers US and UK
calls with 400 InvalidAssociate, found on Compare Empire), and InvalidAssociate / AssociateNotEligible now stop a
region at once. Until each Amazon account has 10 qualifying sales in 30 days the rows keep their tagged searches.


## 2026-11-06 — eBay and Amazon rows are full price rows, on top, outlined

**Decision (owner: "eBay prices and Amazon prices should function exactly like a normal store price row. So you can also
add to cart … if it's in stock … it just sits on the very top. And it has a different colored outline"):** the eBay row
is always the first row, with a green outline, and Amazon the second, with an amber one. Both carry everything a store
row has: the stock line, the store thumbs (one tally per eBay / Amazon domain, `ebay.com.au`, `amazon.com`…) and the
cart button. They are "manual" cart lines on their own tagged links (`src/lib/cart-list.ts`), never a Shopify checkout;
an Amazon line's price is dropped from the visitor's list after 24 hours (Amazon's licence), and the cart then says to
see today's price on Amazon. With no Amazon price the row reads "Also check on Amazon", a tagged link. Unchanged: neither
is counted as a store, "Best price", a deal, an alert price or the reference price; TCGplayer and Cardmarket stay
references (no thumbs, no cart line); no Amazon link in a pop-up.
FigureCompare: the Japan table's eBay and Amazon rows get no cart line (yen is shown converted), as its store rows.

## 2026-11-06: Tiles name the figure once, one eBay block per page

Underperformer review (owner: "fix everything"). Tiles showed the line twice ("POP UP PARADE" chip, then "POP UP PARADE
Frieren …"): the tile's name now drops the leading line label (`withoutLine`, the full name stays in the alt text and for
screen readers). Pages that carried an eBay strip at the top AND the bottom (series, deals, pre-orders, new, line hubs)
and the home page's second strip now keep one, the bottom strip with figures, so a shopper sees store prices first.
The Christmas look stays: the owner approved it on 1 November (season.ts window).

## 2026-11-06: The quick view carries the tagged Amazon link (owner)

Since 2026-11-02 the quick view showed no Amazon link (or, on KaeYoung and ScentCompare, an "Amazon" row that opened our
own product page), read as Amazon's ban on links in pop-ups. The owner noticed the quick view sends nobody to Amazon and
chose (2026-11-06) to put the product page's own tagged Amazon link there. Amazon's Participation Requirements, item
(o): "You will not post or serve any Special Links … within any pop-up or pop-under windows, transitional page ads, or
layer ads, except for pop-up windows in conjunction with your Site promoting Products closely associated with the
materials on your Site." A quick view the visitor opens for one product, showing that same product, fits the exception;
the owner accepted the remaining risk. The quick view shows the link only (the item's own page where the ASIN is known,
else the tagged search), never Amazon's price: that stays on the product page under the 24-hour licence. Uninvited
overlays (a phone ad dock, a corner card, an exit pop-up) still never carry Amazon, and an Amazon page is never framed
(item (n)).

## 2026-11-07 — Good Smile Global read again; maker's price, last check and the stores we can't compare (Reddit)

r/Nendoroid asked why Good Smile Global/US, AmiAmi and BigBadToyStore weren't compared. Good Smile US (#55) and
BBTS (#56) were already added on 6 Nov. Good Smile's global shop (goodsmile.com/en, offline since its October breach)
partly reopened on 6 Nov: product pages carry Product JSON-LD with the JAN (`gtin`), the yen price and the stock, and
its list pages come from a keyless same-origin HTML fragment (`/en/search/list`, 60 a page). No robots.txt, no key
from page JS, one request a second. So it is read like HobbyLink Japan (`src/lib/import/goodsmile.ts`, region JP,
only pre-order and in-stock items of the three lines, ~240 on 7 Nov), shown converted under "Or import from Japan".

Also: a store row over the maker's own price for that JAN (Good Smile US in the US table, Good Smile Global in the
Japan table) by 2% and $1/¥100 says "Above Good Smile …'s price" (never a re-rank); the figure page states the last
check time and links `/stores`, which now lists the big stores we can't compare and why (AmiAmi, Good Smile Europe,
Entertainment Earth, Crunchyroll Store, Tokyo Otaku Mode), with the store count and last check.

## 2026-11-07: The sitemap lists a lean core

The owner's Search Console and Bing audit (2026-11-07) found FigureCompare's sitemap at 4,182 URLs on a domain Google
was still processing. The family's young domains are stuck in "Discovered – currently not indexed": with few links,
Google samples a few templated pages instead of indexing thousands. The sitemap now lists the hubs, series and guides as
before plus the 300 most widely stocked indexable figures (`sitemapFigures`, `SITEMAP_FIGURES`); line page 2+ left it.
Nothing was noindexed, removed or moved: every other figure stays live, indexable and linked from its line, series and
the lists. Widen `SITEMAP_FIGURES` once Search Console shows the core mostly indexed (recheck ~25 Nov).
## 2026-11-07 — Black Friday strip and Cyber Monday page (owner: "capture all of the Black Friday SEO")

Black Friday is 27 November 2026 and Cyber Monday 30 November. Three additions, this site:

- **`/cyber-monday`**, its own URL for its own searches ("nendoroid cyber monday deals"), kept every year like
  `/black-friday`, listing the same real store deals. In the sitemap and footer; the two pages link each other.
- **The holiday strip**: one line under the header on every page, in the server HTML, linking `/black-friday`
  from 1 November to the Saturday after it, then `/cyber-monday` to the day after Cyber Monday, then nothing
  (`saleStrip` in `lib/black-friday.ts`, tested). The same link leads the nav while it shows. A link, never a
  pop-up (pop-up policy: no uninvited interruption on a visit's first page), never a countdown or "ends soon".
- **More on both pages, nothing taken away**: the URL, title and h1 of `/black-friday` are unchanged; below the
  existing tiles come four visible questions (the dates, whether stores have sales, shipping, how often it updates). No FAQ rich-result markup:
  Google shows those only for government and health sites since 2023, so the text is what ranks.
## 2026-11-07 — The low-traction cull: a figure needs two stores that can sell it today

Owner, 2026-11-07: apply Compare Empire's focus cull to every site. The merge's two-stores rule counted stores listing a figure
sold out (27,376 of 46,610 offers on 2026-11-07). `lib/focus.ts`, applied by `scripts/import.ts` after the merge, lists a figure
only when the same rule holds counting stores that can sell it today (in stock or pre-order), or when Search Console shows a click
or 10+ impressions on its page (the `demand` branch). ≈4,660 → 2,880 figures, so every build prerenders ~40% fewer pages.
history.json keeps every merged figure and slugs are kept forever, so a figure that qualifies again returns with its chart. The
site has no functions, so a culled figure's page is gone (404) rather than redirected; 2 figure pages had any search demand and
both stay. The half-size guard compares the merge's count before the cull (`meta.merged`).
## 2026-11-07 — The big European shops on their own platforms: Figuya, Kurogami, Yorokonde (Archonia not yet)

Owner, 2026-11-07: "you're definitely missing Archonia … and other European shops". Every EU store we had was Shopify or
WooCommerce; the large ones run their own platforms, which the 2026-10-29 probe could not read. Checked by hand that day:

- **Figuya** (Berlin, ~5,900 Nendoroid/figma/POP UP PARADE pages), **Kurogami** (Spain, ~610) and **Yorokonde**
  (Germany, ~1,600) publish product sitemaps and print the JAN on every product page (JSON-LD `gtin13`; Yorokonde's
  Shopware 5 `itemprop="gtin13"`). Added as `platform: "sitemap"` (`src/lib/import/sitemap-store.ts`): URLs only from
  the sitemaps robots.txt names, kept when the URL names a line, then the page's own JAN and title decide, as for every
  store. No search or filter page is read (all three disallow them). One page a second.
- **The page cache.** Figuya's pages are too many for one run, so `data/state/page-cache.json` keeps what each page said;
  a run (`SITEMAP_PAGES`, 1,500 pages a store) re-reads pages that were orderable first, then pages never read, then the
  rest oldest first, and a page read in the last 7 days lists from the cache with the stock it had. Its prices are public
  store prices, so the file may be public. Figuya's backlog fills in about four runs.
- **Archonia** (Belgium) is readable (product sitemaps, JSON-LD with price and stock) but shows NO barcode and its titles
  carry no catalogue number ("Nendoroid Sunna"), so it would need title matching, which the barcode rule forbids. Left
  out and listed on /stores under "Stores we can't compare yet"; the owner was asked.
- Not yet looked at closely: Mangatori (FR, PrestaShop, JANs appear on its category pages) and Anime Import (IT,
  WordPress with the Store API off). Next round.
## 2026-11-07 — Mangatori added; Anime Import and Archonia block GitHub's runners (owner: "add all of them in one pass")

- **Mangatori** (France, PrestaShop: JSON-LD `gtin13`, the JAN also ends each product URL) joins the sitemap reader,
  inside the barcode rule. A runner read 15 pages: 4 listed, the oldest pages carry no JAN.
- **Anime Import** (Italy) answers GitHub's runners 403 on product pages, and **Archonia** (Belgium) 403 on its
  sitemap, though both load in a browser. That is bot protection, which we never work around, so both stay out and
  are on /stores under "Stores we can't compare yet". For Archonia the owner had also approved matching by whole
  name (it prints no barcode); the matcher was written (commit ed0f26b on this PR's branch: line + number + both-ways
  name words + one figure only + 60–160% of the EU median) and removed unused. Bring it back from there if Archonia
  ever lets the runners in.

## Black Friday indexing push (2026-11-07)

Owner: get every Black Friday page indexed. The daily IndexNow ping sent only the hubs it named, so the sale pages
(`/black-friday`, `/cyber-monday`, the other seasonal pages) and the blog posts never went out; they are named now
(the sitemap already listed them). A Black Friday blog post goes live on 8 November (on 7 November for Figure; Scent's,
written for the 14th, moved up because it is only useful before the sales) and the two sale pages link to it once it is live. Every price in it is a live table of
the day's prices; no countdown, no "was" price.

## 2026-11-08 — One Our sites page instead of footer cross-links

From the owner's Search Console audit of DexCompare: its only links from other sites were ~9,000 site-wide footer
links from our own sites, all to its home page, with the brand or a keyword as the anchor. They pass no authority,
and a network of same-owner sites linking each other from every page is the pattern Google's link-spam policy warns
about. CamCompare indexes well with more of them, so they are not what holds a site back, but they buy nothing.
DexCompare's footer went first (CompareEmpire #153); every other site now does the same: the footer links one
internal page, `/our-sites`, and that page links each other family site once, by its plain name, from
`FAMILY_SITES` (`lib/family-network.ts`, unchanged; `footerSisters` stays for the shared test). Every other footer
link, page URL and title is unchanged. Cross-traffic still comes from the price blocks on the deals and pre-order pages.

## 2026-11-08 — Christmas is one quiet line, not a costume

Owner: "some of the christmas themes on our websites are a bit too much - the theme must match the domain". The
2026-11-01 Christmas look (falling snow, a strand of lights, trees, presents, candy canes, stockings, a Santa hat on the
logo, candy-cane stripes and seasonal palette swaps) is gone, with its art in `public/xmas/`. The season keeps at most ONE
touch, and here it keeps none: the hero loses its snow, lights and メリークリスマス kicker, the header its candy-cane
stripe, the logo its hat, and the lilac no longer turns pine green. `tests/season.test.ts` pins that none comes back. Black Friday and Cyber Monday (strip, pages, nav) are
unchanged. The same rule went to every sister site: the site's own identity first.

## 2026-11-08 — The alert form asks, unticked, for a weekly price drops email

Owner, on the 2026-11-08 competitor scan: "implement all of this" (gap #5, a weekly email of the biggest price drops).
The shared `PriceAlertForm.tsx` (byte-identical on every sister site) gains one UNTICKED box, "Also email me this site's
biggest price drops once a week", sent as `weekly` beside the alert. RiftCompare's alert service does the rest
(TCGEmpire DECISIONS.md, "A weekly biggest-drops email for the sister sites"): it rides the same double opt-in, builds
one edition a week from this site's own `/alert-feed.json`, links only to this site's pages (no eBay or Amazon), and
every email has a one-click stop. This site still stores no address and holds no mail key, and nothing new pops up.

## 2026-11-08 — Store badges, free price data and My collection (competitor scan)

The owner approved the competitor scan's ideas (Collectr and PriceCharting keep people coming back with "what is my
collection worth"; Scryfall grew on free data credited with a link; price sites earn links from the stores they list).
- **Store badge.** `/list-your-store` ends with "Already listed? Add our badge": a plain-HTML (`lib/store-badge.ts`) "prices compared on"
  badge (an ordinary link: no iframe, script, image or tracking) and its code to copy. `ListYourStore.tsx` takes it as the
  optional `badge` prop and stays the same file in every site. Stores see it when they come to us; nobody is emailed about it
  (cold outreach stays stopped).
## 2026-11-08 — Character hubs: every figure of one character

Owner approved the competitor scan's search-by-need hubs (2026-11-08). Fans search "Gojo Nendoroid" or "Frieren figure", and
the series hubs (/series, 2026-11-01) are a level up. `/character/<slug>` lists every figure of one character, with
`/characters` as the index (`src/content/characters.ts`, `src/lib/characters.ts`). Like a series, a figure joins a
character by its NAME only, which is fine for grouping and never for matching a listing (that stays the JAN's job). Each
pattern is the full name or one nobody else carries; namesakes from other shows (Oshi no Ko's Aqua, To Love-Ru Darkness,
Power Rangers) are kept out and pinned in `tests/characters.test.ts`.

- A character has a page only with 3+ figures (`CHARACTER_MIN`, owner: 3+): ≈58 today, all prerendered at the release
  build and listed in the sitemap.
- A character page links its series and its series' other characters; a figure page shows up to two character chips
  beside its series chip. The nav has "By character".

## 2026-11-08 — "Is this a good price?": paste a store link

Owner, 2026-11-08 (the competitor scan's gap #7, "implement all of this"; the same feature runs on MTG Compare, DexCompare and the
card sites): a visitor pastes a store's product link at `/is-this-a-good-price` (`components/LinkChecker.tsx`,
`lib/link-check.ts`) and sees whether it is a good price.

- `/check/<host>`: one static JSON per store we read, written at the release's build like every page (force-static,
  `dynamicParams = false`; any other host is the static 404). No function runs and the pasted page is never fetched. Each of the
  store's listings comes with the product's cheapest and median in-stock store price in the store's region (Amazon, eBay and
  partner retailers never count).
- A link is keyed by host and path (`linkPath`: a Shopify product is `/products/<handle>` from any collection or market prefix); two
  products under one path need the `?variant=` to tell them apart, or there is no answer (a wrong product is worse than none).
- Verdict (`priceVerdict`): within 1% of the cheapest in stock is the best price; under the median fair; within 3% of it typical;
  above it "you can pay less", with the saving. A listing that was out of stock says so instead. Amazon, eBay, marketplaces, stores
  we don't read and unmatched pages offer a search with the link's words.
- A link pasted into the header search opens the checker (`#link=` in the fragment). Linked from the footer and the sitemap.

## 2026-11-09 — Navigation audit (Bill): series and characters one tap away

Bill: a collector deep in one space must reach it fast. A figure buyer picks the line (Nendoroid, figma, POP UP PARADE; the maker is
the line, so there is no separate maker page), then the series or the character they collect.

- The header's chip row (below xl) is now the three lines, Series, Characters, Deals, Pre-orders, New. The forum chip left it (it
  stays in the sidebar, the phone menu and the footer).
- The sidebar and phone menu have a "Series & characters" group (the eight biggest live series, All series, All characters) instead of
  two links buried under "Deals & stock".
- Each line's hub lists its biggest series and characters (3 or more figures in that line) with counts, and "All series" /
  "All characters". Rows are read from the series and character lists already loaded; nothing new is fetched.
- The search box's short placeholder names what it finds (figure, character, series).
- Unchanged: URLs, titles, canonicals, h1s, BreadcrumbList. Not done: a filter bar on line hubs (the KY engine's `Browse`),
  and the footer's one /our-sites link (the owner's 2026-11-08 call).

## 2026-11-09, Header mega menus replace the side panel (Bill)

Bill: navigation is very important, prefers dropdown menus, wants the best modern pattern across the family.

- **`components/HeaderMenus.tsx`** (lg up): Figure lines (Nendoroid, figma, POP UP PARADE), Series, Characters, Deals & more. Panels are plain
  links in the server HTML (closed ones only hidden by CSS), opened by hover with a ~90 ms intent delay, click or tap, and keyboard
  (ArrowDown/Enter open, Tab walks, Escape closes and refocuses); `aria-expanded`/`aria-controls`; no library, no layout shift.
- **One source**: `headerMenus()` in `lib/nav.ts` takes the same `navGroups` the phone menu draws, plus `menuFacts()` (`lib/menu-facts.ts`,
  data already loaded): 14 series and 14 characters with figures (`lib/menu-facts.ts`). Each link carries the markets that have products and is
  drawn with the engine's `rp rp-XX` classes, so a visitor sees only what their market lists; a link with none anywhere is dropped.
- **Sidebar kept** from xl: it carries the owner-approved eBay box (2026-10-28), so removing it is the owner's call. The quick chips below lg
  are now drawn from the same groups (they were a second hand-written list); the phone menu is unchanged.
- Unchanged: every URL, title, canonical, h1, JSON-LD. No new fetch, no revalidate change.

## 2026-11-10: Category page 2 and later are noindex, follow (site review X4)

Search Console showed the paginated hubs competing with their own hub: kaeyoung.com/serums/page/23 had 806 impressions
and /serums/page/11 had 262 in 56 days, both with 0 clicks. Page 2+ was self-canonical and indexable. It is now
`robots: { index: false, follow: true }`: the page and its links stay crawlable, so every product it lists is still
found, but only the hub (page 1) competes for the category's searches. Page 2+ was already out of the sitemap. The
canonical stays self (pointing page 23 at page 1 would claim they are the same content). Pinned in `tests/seo.test.ts`.

## 2026-11-10: The nearest paid price under the cheapest store (hero and phone buy bar)

The zero-earnings diagnosis (10 Nov) found 27 buy clicks in 30 days, 11 of them to a link that can earn. RiftCompare's
paid-alternative rule (owner 2026-10-27; KaeYoung and ScentCompare the same day) is ported to the figure page's hero and
phone buy bar: when the cheapest orderable store is not a paid link, a line names the cheapest paid row of the same
table within 20% of its price ("or US$54.99 on Amazon +6% →", "Paid link"). eBay is left out of it because its button,
with its price, already sits beside the store's Buy button there; the candidates are Amazon's own listing (its price
hidden in the browser after 24 hours, as the table does) and any store on a joined programme. It is the row's real
price, never called cheaper, never the best price, never a reorder. Clicks are `buy_click` placement `hero_alt` /
`buybar_alt`. On 10 Nov no store pays, so it shows only where the build fetched an Amazon price.

## 2026-11-10: eBay calls split by region, the US at least half (owner)

The planner was one rotation over every (figure, region) pair, oldest check first, so each region's calls followed how
many figures its stores sell, not who visits: measured 8-10 Nov, US 1,013 / CA 600 / EU 463 / AU 254 / UK 170 of 2,500.
The owner approved the split brief (`strategy/ebay-region-split-brief-2026-11-10.md`): about US 1,250 / CA 400 / EU 350 /
AU 250 / UK 250, cap unchanged.

`EBAY_REGION_SHARE` in `lib/ebay.ts` (US 0.50, CA 0.16, EU 0.14, AU 0.10, UK 0.10) gives each region its share of the
day's budget, filled in the old order (never-checked first, oldest check, the US's a day older); calls a region cannot use
(fewer pairs than its share) go to the rest in the same order, and the US is searched first so a quota stop never cuts
it. The run logs its calls by region. Dry run on today's data: US 1,250 / CA 400 / EU 350 / AU 250 / UK 250.

## 2026-11-12: The home page features the dearer figures (owner)

A bigger ticket pays a bigger commission, so the home page's shelves (biggest savings, pre-orders, most stocked, just
spotted, and the eBay strip) now draw from figures whose lowest orderable price in that region is at or above the
region's MEDIAN (`featureFloor` in `lib/data.ts`; own currency, never converted; on 2026-11-12 data about US$53, A$99,
£53, €64, CA$86). Deals are ranked by money saved instead of percentage, so a 15% off a US$150 figure beats 40% off a
US$30 one. A region where fewer than four figures qualify falls back to the old list. Cheaper figures are not removed:
they stay on /deals, /new, /preorders, the line hubs, search and their own pages, and every URL, title, metadata, the
alert feed and the price order inside a figure's table are unchanged. Nothing ranks by commission.


## 2026-11-12: a tasteful festive layer on the Christmas season (owner)

Bill asked on 2026-11-08 to strip the over-the-top Christmas theme ("the theme must match the domain"), and on 2026-11-12 asked for it to be
more festive again. We chose tasteful accents, not a return of the costume.

**What.** Behind the existing season window (`data-season="christmas"`, 1 November to Boxing Day, the visitor's date, `?season=` preview) and
ONE off switch, `CHRISTMAS_FESTIVE_LAYER` in `src/lib/season.ts` (it sets `data-festive` on `<html>` and gates the card's markup): (1) a one-line
"Christmas gift guide" card on the home page, an inline SVG gift in `currentColor`, linking the existing `/black-friday` deals page (the site has no gift page), in the site's own surface and
text colours with a cranberry 3px left border and a pine icon; it is a link in the server HTML, not a heading, so every title, meta, h1 and h2 is
unchanged; (2) a 3px two-tone hairline (cranberry then pine, flat, no stripes) at the very top of the page, drawn by `body::before` from CSS
alone, with lighter tones in the dark theme for contrast; (3) the same two colour tokens (`--xmas-red`, `--xmas-pine`) on the gifts pill's border and the
Black Friday strip's bottom border, no new elements. FigureCompare has no season-gated markup (every page is a static file), so the card is in the static HTML all year and CSS-hidden outside the window; there was no gifts pill here, so the pill accent has nothing to colour.

**Still gone, and pinned.** No snow, lights, Santa hats, candy-cane stripes, palette swap, sparkles, animation, image, webfont, extra request,
pop-up, floating rail or layout shift; no client JavaScript. The test pins both the new pieces and the absence of `@keyframes`, snow, flake,
canvas and repeating gradients in the Christmas CSS.

**Taking it off.** Set `CHRISTMAS_FESTIVE_LAYER = false` after New Year, or let the window end on 26 December: the card, the hairline and the
accents all go together. Off, the markup is not rendered at all.


## 2026-11-12: the festive layer is released urgently (owner)

The owner said to deploy the festive layer urgently once every site had it, so this merge carries `[deploy] [urgent]` in its subject: one production build now, instead of waiting for the next release. No other change.


## 2026-11-12: a calmer price table (owner)

The owner opened DexCompare and its quick view and said there was too much going on: too many colours, a colour per row. DexCompare's
rule now applies here too: the accent is for the one thing to press, green is for money (the best price), everything else is neutral.

The pinned eBay and Amazon rows lose their coloured outlines (`PIN_OUTLINE` is empty): they keep their place above the stores, their "Ad" tag and a filled button. The best in-stock store row keeps its filled button; every other store button is a neutral outline, so a table has one green row and at most three filled buttons instead of a colour per seller.

Order, labels, links, tags, URLs, titles, metadata and headings are unchanged; commission still never decides order. Measure outbound
clicks per placement on 19 November against the week before: if the pinned eBay row's clicks fall, strengthen its button before
bringing any outline back.

## 2026-11-12: Amazon's row only with a real price

Owner: "we just want eBay and TCGplayer as the paid links at the top. That is why our revenue is declining." The pinned Amazon row is
drawn only when this build's Creators API lookup found the figure's price (never the search row, never in the quick view).
`tests/paid-rows.test.ts` pins it.

## 2026-11-13: urgent release

Owner asked for every site to be released now: the unpriced-Amazon fix, Fetch as an ordinary store row and the blue TCGplayer button had been merged without a deploy marker. One build, via this commit's subject.


## 2026-11-13: what r/Nendoroid asked for (83 upvotes, 9 comments)

The 11 November r/Nendoroid post drew nine comments. Read against the site, they came to four things.

**"I couldn't find any Nendoroid that ships from Japan."** True, and a bug: HobbyLink Japan's search takes `Page=` with a capital
P and ignores `page=`, so since 6 November the reader had opened page 1 of each line 400 times and listed 75 products of the
6,324 its Nendoroid search returns (66 figures had a Japan table). `searchUrl` now asks for `Page=`, the loop stops on a page
that repeats the one before, and the ops monitor warns when HLJ sees fewer than 1,000 products (`MIN_SEEN`). The "before
international shipping and any import tax" line under the Japan table already answers the shipping and tariff comment.

**"The search needs a see-all-results option."** The dropdown showed eight rows and Enter opened the first. The dropdown now ends
with "See all N results", Enter opens `/search?q=` unless a row was picked with the arrow keys, and `/search` lists every match
(300 at most) with its line and price. Still one static index file; no function.

**"Most of my Nendoroids are missing, why?"** `/stores#missing` says it plainly (two stores in one region, the barcode, three
lines, no scale figures yet), linked from an empty search and from the results page.

**Stores people named.** Probed 2026-11-13 from a GitHub runner and by hand:
- Kappa Hobby (US, Shopify, USD, barcodes): added.
- Gamersheek (UK, Good Smile's UK partner; its owner asked to be listed, the top comment at 15 upvotes): its own platform, product
  sitemaps and schema.org Offer microdata, but no barcode anywhere, only its own "GSUK" code, and no Nendoroid number. Added
  under the rule the owner chose for Archonia on 2026-11-07 (that code never shipped because Archonia blocks runners): matched by
  its WHOLE name against the day's barcode catalogue, both ways, only when exactly one figure fits, the same line, and the price
  within 60 to 160% of the other UK stores' median (`matchByName`, `inBand`). New here: DX, 2.0 and POP UP PARADE L / XL / SP are
  words of their own (`variantMarks`), so a DX never borrows the plain figure's page. A dry run of 40 of its 563 titles against
  the catalogue's own names matched 24, all correct. It is the second store outside the barcode rule, after BigBadToyStore;
  reverse it by deleting its line in `stores.ts`.
- Nin-Nin-Game, Hobby Genki, Meccha Japan: custom platforms the probe could not read as Shopify or WooCommerce; not checked
  further yet. Ichiban Japan, Japan Plaza and Just Press Play did not answer the runner. AmiAmi stays unreadable (bot
  protection), Mercari is a marketplace (never), JumpIchiban, Solaris Japan, Good Smile US and Global and BigBadToyStore were
  already in.

Not built: scale figures (a new product line with no shared numbering; one comment, 3 upvotes) and picking two regions at once
(the Japan table under every region covers the case the commenter described once HLJ reads properly).


## 2026-11-14: The sitemap stops churning (sticky core, truthful lastmod, series hubs that do not flicker)

A sample of sitemap URLs checked in Google found 29 of 31 indexed on 7 November and 10 of 20 on 14 November. Replaying the
committed `figures.json` of each day through the sitemap code gave four causes.

- **The 7 November cull and lean sitemap were the big one-off.** The sitemap of 6 November listed 4,050 figure pages. On
  13 November 1,129 of them (28%) are a 404 (the low-traction cull, 4,663 → 2,909 pages that day), 2,620 are live and
  indexable but no longer listed, and 300 are listed. Line page 2+ left the sitemap the same day and went noindex on
  10 November. A URL sampled from the old sitemap had roughly a one in four chance of being gone. This was decided
  (two entries of 2026-11-07) and is not reversed here: a culled figure is still a 404.
- **The 300 listed figures were re-ranked every day.** Ranked afresh by store count, the list swapped 5 to 32 URLs a day:
  352 different figure URLs filled the 300 places from 7 to 13 November and only 247 were listed on all seven days. None of
  the pages was gone (1 of the 300 became a 404 in the week), they just kept leaving and re-entering the sitemap.
- **Every URL carried the import's time as its lastmod, every day**, including `/about` and `/contact`. A lastmod that is
  always today is ignored.
- **Two of the twenty series hubs flickered.** `/series/sword-art-online` (11 or 12 figures) was a 404 for one day and
  `/series/delicious-in-dungeon` for five, both listed in the sitemap at priority 0.8 before and after.
- Also in the current sitemap: 59 character hubs that only exist since 8 November, too new to be indexed by the 14th.

Checked and fine: canonicals (one host, no trailing slash, no region in the URL), robots.txt (unchanged; `/search` and
every query URL disallowed, the new "See all results" page is noindex too), slugs (kept forever in `state/slugs.json`),
no accidental noindex (0 to 1 of the listed figures was noindex on any day). After the cull, ordinary page churn is small:
16 of 2,909 figure pages gone in six days, 7 of them back again.

What changed:

- **A sticky core.** The import writes `data/public/pages.json`. Its `core` is the sitemap's figures (JANs): a figure stays
  while its page is indexable, and only an empty place is filled, by the same ranking as before (`nextCore`,
  `sitemapFigures` in `lib/index-tiers.ts`). Replayed over the same week: 301 URLs for the 300 places, 299 listed all
  seven days. Without the file (a fixture, the build before the first import that writes it) the ranking alone decides.
- **lastmod is the truth or it is left out** (`figureLastmod`). A figure page carries the day its lowest orderable price
  last changed in any region (the newest point in `history.json`, which is written only on a change), else the day we
  first saw it. A series or character hub carries the newest of its figures' days. A blog post carries its publication
  date. The lists rebuilt from the day's prices (home, lines, deals, pre-orders, new, the sale pages, stores, the price
  report) keep the import's time. Pages of fixed text carry none. On 13 November's data 148 of the 300 core figures
  changed price that day and 152 carry an older date.
- **A series hub that has a page keeps it down to 9 figures** (`SERIES_KEEP`, `seriesIsLive` in `content/series.ts`; the
  live hubs are `pages.json`'s `series`). A new hub still needs 12. Replayed: 20 hubs on each of the seven days instead
  of 18 to 20. Character hubs keep the owner's 3+ rule as it is: none flickered.

Not done, on purpose: bringing culled figures back as pages, or keeping a figure listed after it stops meeting the cull's
rule (that changes which products are listed, the owner's call), and widening `SITEMAP_FIGURES` (recheck ~25 November as
the 7 November entry says). No URL, title, description, canonical or heading changed. `tests/sitemap-churn.test.ts`.

## 2026-11-14: The price rows' cart button says "Add to cart"

The owner, opening the price rows: "there needs to be an add to cart button ... right now, it just sends it to the site". The
cart button was already on every store row, but as a bare grey cart icon on a computer (lost on the tinted best-price row) and
as small coloured text on a phone, so it read as decoration. `CartAddButton` now carries its words by default ("Add to cart",
"In cart" once added; "Add" beside the icon below 640px where a row has no room), with a firmer neutral border, and the phone's
text button (`inline`) is drawn as a bordered button (`cart.css`). Neutral, never a new colour: the buy button stays the one
filled action and the calm three-colour rule holds. Nothing else moved: which rows can be added (open store rows, eBay and
Amazon with a live price; never a marketplace or a search row), the line's buy link and its affiliate tag, the row order, the
buy button and every placement are unchanged. A caller can still ask for the bare icon (`label={false}`).

## 2026-11-14: Every page brought up to the home page (a small polish pass)

The owner asked for the pages behind the home page to look as good as it. FigureCompare is low priority, so this fixes real faults
and inconsistencies only; nothing was added to any page but a helpful empty search state.

- **Filled buttons are readable in both themes.** White words on the filled red read 4.3:1 in the light theme and 2.9:1 (the
  header's "Find", the region pills, page numbers, "Back home") or 3.9:1 (buy buttons) in the night theme. Every filled button now
  uses `--buy` (214 48 66: 4.8:1 under white in both themes); the light `--pink` is the same red, so red words on the page pass too
  (4.5:1). The night `--pink` stays the bright red, for words only. One red, a shade deeper; no new colour.
- **Articles (posts, about, contact, the legal pages and the store guides)** are set on the page like the home hero's words
  instead of boxed in a card: a measure of about 65 characters (it ran to ~110 on a computer and ~37 on a phone), one heading scale,
  numbered lists that count (the Black Friday post's "Five checks" showed bullets), visible underlined links, and the data tables
  at the same width as the text, scrolling in their own box. `.prose-fc` in `globals.css`; `Prose` uses it.
- **Two words ran together** in the bootleg post ("Nendoroid hublists"); the pre-orders link no longer underlines a leading space.
- **Product page on a phone:** the photo box is 240px instead of the full width, so the name and the prices sit on the first
  screen with the photo; the sticky buy bar shows the cheapest store's whole name on two lines instead of cutting it off.
  The phone's "Add to cart" text button is neutral like the computer's (it was drawn in the accent red, against the 14 November
  entry's intent) and 40px tall.
- **Search:** a search with no match says so in plain words and offers the three lines and every series (drawn in the browser,
  like the results; the server HTML is unchanged); the empty bordered box under "0 figures match" is gone; the results area holds
  its height so the list arriving no longer pushes the page (layout shift 0.49 → 0 with results).
- **404:** the three lines under "Back home", as a way back in.
- Prices and counts use tabular figures; the tile photo's hover zoom is 200 ms; the footer's "Is this a good price?" link is drawn
  like its neighbours.

No paid link, ad block, pinned eBay / Amazon row, placement name, button word, row order, URL, title, description, canonical,
robots, Open Graph, JSON-LD or heading changed: the server HTML of 12 sampled pages, before and after, has the same metadata,
h1, internal links, paid links in the same order and the same words (the 404 gains its three line links). The 19 November
clicks-per-placement recheck is unaffected.

## 2026-11-14: Review of the polish pass: the search page's eBay block stays where it was

A second look at the day's polish pass (#101) found one rule broken and one old fault, and fixes both. Nothing else changed.

- **Search (`/search`):** #101 reserved 60vh under the search box from the first paint, so the list arriving would not push
  the page. On the empty search page (and on a search with no match) that blank reserve pushed the page's eBay block
  (placement `search`) from 432px to 938px down a 390×844 phone, below the first screen: a paid placement moved while money
  is frozen for the 19 November clicks-per-placement recheck. The reserve is gone; the block is back at 432px on the empty
  page and 594px with results, exactly as before #101. The no-match message is now one short paragraph with inline links to
  the three lines and every series (568px, against 538px before #101), not a bordered box, so the shift on a no-match search
  stays at the old level (0.07 on a phone, 0.055 before #101; 0.16 with the box). A search loaded from `?q=` shifts as it did
  before #101 (0.09 on a phone); reserving space without moving the ad would need the URL read before first paint, which is
  new JavaScript on the critical path, so it waits until after the recheck. `/search` is noindex.
- **Green that passes:** the light `--mint` is a shade deeper (17 124 78): green words on the page read 4.9:1 (3.99:1 before),
  "In stock" on its pale chip 4.6:1 (3.78:1) and the tiles' "save" chip 4.9:1 (4.26:1). The night "save" chip drew white words
  on the bright night green at 1.9:1; it now uses the page's own dark colour, 9.7:1. Same green, same job.

No paid link, ad block, pinned row, placement name, button word, row order, URL, title, description, canonical, robots, Open
Graph, JSON-LD or heading changed: the server HTML of 22 pages matches the pre-#101 build in all of these (the 404 keeps its
three line links). The 19 November clicks-per-placement recheck is unaffected.

## 2026-11-16: A small unpriced "Also on Amazon" line under each region's price table

The 2026-11-12/13 rule (Amazon row only with a real price) took Amazon buy clicks to zero on every site from 13 Nov (Amazon's own reports fell
with them), because almost no row has a live API price. Not a row: `AmazonAlso`, one line under a region's table on the product page, only where
Amazon's own listing was matched to this exact JAN (committed ASINs), unpriced, labelled paid, hidden when the priced row shows, never the
quick view, never ranked, best, a deal or an alert. Placement `also_amazon`. Read Amazon clicks per day against 7-12 Nov.

## 2026-11-16: urgent release of the "Also on Amazon" line

Amazon clicks were about 0 a day since 13 Nov. The owner approved one urgent production build (subject carries the urgent marker) so the unpriced matched line goes live now instead of waiting for the next daily release. One build, no previews.

## 2026-11-17: "Check on Amazon" is a row again, an ordinary last one

Owner: "even if there are no Amazon prices available, we should have an option to check on Amazon in our price rows." With no live
Amazon price `priceRows` adds an unpriced Amazon row (brand amazon, `check`: the item's own page where the daily ASIN pass matched this
barcode, else the tagged search) at the END of the store rows, on the product page and in the quick view. Never pinned, ranked, the best
price, a deal or an alert; a priced Amazon row still pins. It replaces the 2026-11-16 line under the table (`AmazonAlso`, removed).

## 2026-11-17: URL freeze, and two sides of the network, one footer link

Owner, from the Grok growth report (items 5 and 9): stop the sitewide cross-links between the sites, and freeze URLs.
The network now has two sides (`TCG_SIDE`, `sameSide`, `isTcgSide` in `src/lib/family-network.ts`, the same file in every repo): the
card-game and wargame sites on one, perfume, K-beauty, car parts, cameras, figures, sports cards and tech on the other. `clusterSisters`
and `footerSisters` return same-side sites only, so deal and pre-order tiles, the data jobs' copied feeds and the `/our-sites` (or
`/network`) list never cross. The footer keeps its single link to `/our-sites`; the "Every Compare Empire site" link to
compareempire.com is gone from the card sites. SportsCardCompare is on the other side from the card sites (its search results no
longer offer their searches). Where this repo had a repeated block of sister links (a blog "Also from us" aside, "Compare other TCGs"
on every card page, non-card sisters in `SITE.sisterSites`) it is removed. A contextual link from a guide to another game stays.
DexCompare's links read dexcompare.io (the old host is still accepted in a feed until Dex republishes). Not changed: price alerts,
`alert-feed.json`, the family feeds and the sister data reads: they are data, not links. Also a "URL freeze" rule in CLAUDE.md:
no mass path change without a redirect map, agents never flip hosts, no pop-unders or surprise navigation (this repo had none).

## 2026-11-17: Four stores that matched nothing are no longer read

The 16 November import's `meta.json` shows four stores that were read whole and matched not one figure: OCARE (2,004 listings, all
"not-a-line"), Collecteebles (1,433), Spanky's Loot Stash (6,745) and ENV Collectible (9,536). Three read an `all` collection, so each
daily import made hundreds of requests to a shop for no price, no page and no offer. They are removed from `src/content/stores.ts`; no
figure loses an offer (0 matched), the import has about 20,000 fewer listings to read, and the shops get fewer requests. Put one back
only when its own feed shows a line we cover (probe its `/collections.json` first). Not changed: stores with a few matches out of
thousands (Toynk 16 of 20,000, Sugoi Mart 9 of 15,090, Sin City Comics, Geek & Co, Raptor Games, Wonderland Games, Nabema, Spieda):
left for a narrower collection or removal after a second look at their matches.

## 2026-11-17: Fiverr first-time-shopper review of DexCompare, applied here (owner)

The owner bought a professional first-time-shopper QA review of DexCompare and asked for every finding that generalises to reach every site.
Applied here (the full reasoning is in DexCompare's DECISIONS.md, same date):

- **Cart hand-off:** the cart drawer opens with "You pay each store on its own site. We never take payment." (normal-size text, first thing in the
  drawer); "Total before postage" became "Estimated total (before postage)"; the add button's tooltip says you pay at the store. The label stays
  "Add to cart" (owner, 2026-11-14: a literal "Add to cart" on every row).
- **The quick view sets the tab title and description while it is open** and restores them on close (the tab used to keep the list's title).

## 2026-11-18: cart checkout opens every store or none (owner)

Checkout (`openAll`, `src/lib/cart-checkout.ts`) opens one blank tab per store inside the click, and only when every one opens does it send each to its store's own tagged link. If the browser refuses any, it closes the ones that opened, visits nothing, and the drawer shows the allow-pop-ups steps and a "Try again" button. Before, the first store opened and the rest were refused, which left the visitor with one tab. Chrome 157 on dexcompare.io and on url-opener.com (the owner's model, which does the same close-and-ask) both give one tab until pop-ups are allowed for the site; with them allowed, all open. No browser API grants that permission from a click, so the steps stay.


## 2026-11-18: Home pages rank items by demand (owner: "the most popular items should be on the homepage in that order")

The owner wants every site's home page to lead with the items most likely to earn a click, revenue and a purchase. Each home list
(shelf, grid, picks, deals, pre-orders, popular cards) is now ordered by `src/lib/home-rank.ts`, the same pure file in every repo:

- **Demand**, real numbers only: each item's product page views and buy clicks, last 28 days plus the last 7 again (recent counts
  twice), from Vercel Web Analytics through RiftCompare's public `/api/demand/<site>` (`src/lib/analytics/item-demand.ts` there; top
  100 product pages a window, `buy_product` events by product where a site sends them). A buy click weighs 20 views. Log scale, so
  one runaway item cannot take the list.
- **Value**, from the item's own facts: in stock and at how many stores, a paid row with a price, the price (commission is a share of
  it, on a soft curve), a release in the last 30/90 days or an open pre-order, a price under its usual.
- `score = value × (1 + log(1 + views + 20 × clicks))`.
- **Safe fallback:** under 30 views and clicks across a list, demand is ignored and value alone decides; equal scores keep the list's
  old order. `NEXT_PUBLIC_HOME_RANK=off` (Vercel variable) turns it off without a code change.
- **No feedback loop:** the 4th slot, and every 8th after, goes to the best-valued item with no demand yet, so a new item is seen
  before it can be clicked; the 7-day weight lets a leader fall when it stops being clicked.
- **Data path, no database:** the daily data job runs `scripts/pull-demand.sh <site> <file>`, which commits the demand file to
  `main` with no deploy marker (it rides the release). That file's git history is the log of what the ranking saw each day.
- Heroes stay words, search and ways in (owner, 2026-11-13): the ranking orders the lists, it adds no product to a hero.
- Measure: buy clicks per visitor sitewide and on home pages, the week before (11-18 Nov) against the two weeks after the release;
  a demand file under 30 views for a list means that list ran on the fallback and is read apart.
- Here: the home page's savings, pre-order and popular rows rank a 24-figure pool by `/figure/<slug>` views and value and show 8; "new" stays newest first. Site key `figure`, written into the daily import's data commit.

## 2026-11-18: Phone bottom nav, opt-in first (owner)

The owner tried TCG Prices' bottom nav on his phone ("looks good … a bit of lag") and asked for it on every site, smoother.
This is that bar (`src/components/BottomNav.tsx`, the same file on every site that has it; this site's tabs and switch in
`src/lib/bottom-nav.ts`): Home, Search, Deals, Cart, Menu. Below 768px only, browser only (nothing in the server HTML, so SEO, the first paint and CLS are
untouched). It sits flush at `bottom: 0` and moves on `transform` alone; it never measures the address bar (the cause of
RiftCompare's deleted bar, 2026-09-18). The scroll handler reads `scrollY` and writes two attributes, nothing else: no layout
reads, no React re-render, no backdrop blur (each repaints every scroll frame on a phone). It hides on scroll down, returns on the
first 4px upward flick, and stays away while zoomed, typing, over a dialog, the menu or the open cart, over a buy bar, and over
any Add to cart button in its strip. The phone ad dock yields while it shows (`html[data-bottomnav]`): one bar at a time.
The menu tab clicks the element marked `data-bn-menu`. `BOTTOM_NAV` is the switch: "optin" (only `?bn=1`, kept in
localStorage) until this site passes the phone tests, then "on"; "off" is the rollback. `?bn=0` always opts a visitor out.
`tests/bottom-nav.test.ts` pins all of it.

## 2026-11-18: Phone bottom nav on for everyone (owner)

The opt-in build passed the phone tests (iPhone SE, Pixel 7, Z Fold cover: flush to the bottom, hides on scroll down, returns on
scroll up, hidden while typing, zoomed, over the cart or menu, never over Add to cart, CLS 0, no slower scrolling) and was checked
live with `?bn=1`, so `BOTTOM_NAV` is "on" (the owner asked for the bar on every site). `?bn=0` still opts a visitor out, and "off"
is the rollback. It ships with the next daily release, not its own build.

## 2026-11-18: Feedback asks: "Was this page useful?" in the footer, a /feedback page, counted by the daily triage (owner)

The owner: "We need more feedback so can we find a way to get more". One RiftCompare visitor's note (sort the movers by %
gain or loss) became a feature the same day, but across the network three weeks brought about 58 star ratings and fewer than
ten written notes. Rift's own record also holds "too many popups asking for my opinion", so every ask here is inline.

- `components/FeedbackAsk.tsx` (the same file on every site): one line at the top of the footer, "Was this page useful?
  Yes / No". The tap is sent at once (a vote alone counts); only then does an optional "What would make it better?" box
  open. Never a pop-up, nothing fixed or floating, hidden for the rest of the visit on a page already answered, and in no
  quick view (the Dex / MTG quick-view A/B, 20 Nov to 3 Dec, is untouched).
- `/feedback`: the full form (an idea, something wrong, something missing) and "You asked, we built it", the changes
  visitors' notes have led to; add a line there when a note leads to a change. noindex, linked from the footer and the menu.
- Both post to `/api/report` as kind `feedback` (`lib/reports-github.ts`). A note is an inbox file like any report; a bare
  vote is `votes/<site>/<day>/<time>-up|down-<rand>.json`, counted from its file name by RiftCompare's daily *Reports
  triage*, which now prints a 7-day feedback table per site and flags every note for a look. No email address is asked
  for or kept: the thanks shows the site's inbox for anyone who wants a reply.
## 2026-11-18: an eBay or Amazon row may carry the lowest price (owner)

The owner withdrew "eBay and Amazon are never the best price": a row that is genuinely the cheapest says so, whichever row it is. In
`priceRows` (`components/PriceTable.tsx`) a priced eBay or Amazon row strictly under the cheapest in-stock store, and not more than 25% under it
(`BEST_MAX_UNDER_STORES`: that is a wrong product, not a deal), takes the highlight and "Lowest price"; the cheapest store then loses its tint
and keeps "Lowest store price". Row order is unchanged (eBay, Amazon, other affiliate rows, then the stores). The alert feed, deals, JSON-LD and
list tiles still use the cheapest STORE price (alerts and structured data are not promises about an ad's price). Unpriced "Check" rows never win.
`tests/best-price-paid-rows.test.ts`. Disclosure and "How we pick stores" copy updated.

## 2026-11-18: the Amazon button is amber, and the quick view's "See full page" is a real button (owner)

Decision (owner): the Amazon row's button, priced and the unpriced "Check Amazon" search row alike, in every price list and quick view, is
Amazon amber (`.btn-amazon` in `globals.css`: #F5A524, hover #DC8A0B, 1px #B7791F border, dark #111 text in both themes) so it reads as
different from the site's own buy button and from eBay's. Only the colour changed: link targets, `rel="sponsored"`, tracking, the "Ad" and
"Paid link" labels, row order, prices, badges and the Cheapest logic are as they were. The quick view's pinned bottom link is now a button at
least 44px tall reading "See full page: price history and details" (it was the same link, slightly smaller, with shorter copy); it stays one
button, not two. `tests/amazon-button-quickview.test.ts`.
## 2026-11-18: Share for a deal (owner)

Owner: "share this link and get a free deal … it's all free, but we'll give you something else to look at if you share", for every
site. `ShareThanks.tsx`: half of browsers (`share_arm` in localStorage, `pickShareArm`) see "Share · get a deal" on the share
button; after a share completes (share sheet or copied link) a small card opens under the button, on the visitor's own tap and
closed with ✕, pointing to `/deals`. Nothing is withheld or gated; the other half is the control. Events `share { medium, arm }`
(two properties, Vercel's limit) and `share_unlock { medium }`. Read the share rate per arm after two weeks; keep it only if it
raises sharing.

## 2026-11-18: the amber of the Amazon button is not Amazon's own orange

The first cut used #FFA41C, which is Amazon's brand orange. Amazon's Associates agreement bars styling that could pass for Amazon, so the button is now a distinct, calmer amber (#F5A524, hover #DC8A0B, border #B7791F, dark text #111): still clearly different from the site's normal buy button, not Amazon's colour.
## 2026-11-18: The cart A/B: half of the visitors see no cart

Owner, 2026-11-18: "I never intended the cart to be like a very big feature … we cannot sustain click leaks." On OP Compare the
share of visitors who clicked a buy link fell from 20-31% (1-13 Nov) to 11-12% on 14-15 Nov, the day a labelled "Add to cart" went
on every price row, with visitors flat (Vercel); OP Compare and Compare Empire have the cart switched off. Here it is a test:
`cartArm()` in `lib/cart-list.ts` puts each visitor in localStorage `cart-arm` "on" or "off" (50/50; storage that fails is "off").
The "off" arm sees no Add to cart button, and no header or bottom-nav cart unless its cart already holds lines. Every `buy_click`
carries `cart_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm (the arms are equal halves of visitors). Keep the cart
only if the "on" arm is not lower; otherwise `cartArm()` returns "off" for everyone. Not on Dex or MTG Compare (their quick-view
A/B runs to 3 Dec).

## 2026-11-18: A plain store's best price gets a small "Best price" tag, not the loud highlight

Owner, 2026-11-18: when the cheapest row is just a store that pays us nothing, do not highlight it (the pink outline and sticker
shadow, bold pink sub line, pink price, buy-coloured button): the loudest row on the page should not be the one that earns nothing.
`priceRows` (`PriceTable.tsx`) now marks that row `plainBest`: a small neutral "Best price" chip (`BestTag.tsx`) and the price in the
normal ink, with an "i" hint (title, aria-label, tap-to-show line on a phone) reading "Prices and stock change: also check eBay",
shown ONLY when the list has an eBay row, and naming only rows it has; it never says eBay is cheaper. When the cheapest row is an
affiliate or paid row (eBay or Amazon winning, or a store that pays us) it keeps the full highlight exactly as before. The Japan
table (converted yen) loses the highlight on a plain store but keeps its "Cheapest in Japan" words and gets no tag, since a
converted price is never called the best price. Same on the figure page and the quick view (one `PriceRows`). Unchanged: row order,
sorting, `rel="sponsored"`, tracking, labels, the hero price box, deal badges, JSON-LD, the feed, alerts. `lib/best-tag.ts`,
`tests/best-price-tag.test.ts`. Verdict: paid clicks per 100 buy clicks before and after (`buy_click` events, paid or not), because
the loud highlight on a non-paying store was pulling clicks from our paid rows.

## 2026-11-18 — The bottom nav is a floating pill, and closing the cart gives it back

Owner, 2026-11-18: "after you open the cart and then you close it, the little bottom navigation disappears", and the nav should be
"the little football field kind of shape … floating above the bottom a little bit" (Catchback's), with the eBay / TCGplayer ad dock
sitting on top of it.

- **The bug.** A header that mounts the cart button twice (desktop and phone copies) mounted two `CartDrawer`s. Only one draws, but both
  ran the scroll-lock effect: the second saved the first's `overflow: hidden` as "previous" and put it back on close, so the page stayed
  locked and `BottomNav` (and the ad dock) read it as an open dialog forever. Now only the drawer that draws locks scroll or checks
  live prices (`mounted` in both effects). Sites with one header button never hit it, but carry the same guard.
- **The pill.** Geometry only, colours stay the site's own: 12px from each side (at most 460px wide), rounded ends, a soft shadow, and
  `bottom: var(--bn-gap)` where `--bn-gap` is `max(8px, safe-area − 14px)`, so it floats above the home indicator without the old full
  safe-area band. `--bn-h` (54px) and `--bn-space` (height + gap) are on `:root`; the stacked ad dock, nudges and toasts sit
  `var(--bn-space)` + a small gap up, and the body's bottom padding follows it. Hidden, it slides fully off-screen (transform only, CLS 0).
- **Measured** (local build, dock stacked): Pixel 7 412×915 nav + dock take 129px (14.1%); iPhone 15 393×852 with a 34px safe area
  143px (16.8%); iPhone SE 375×667 129px (19.3%); the old flush bar took about the same plus the full safe area.

## 2026-11-19: a failed store's prices are carried for 72 hours, not forever

A store that failed to read kept its previous offers so one timeout would not drop a product under the two-store rule.
That carry had no end: each run copied the last file's rows forward, so a store blocked for days kept showing its old
prices "in stock" (ScentCompare, 18 Nov: 104 offers from two stores failing for up to 6 days, 13 of them the cheapest row)
under a page that said "Checked today". Now every store records its last good read (`lastOkAt` in `meta.json`), and its
offers are carried only while that read is under 72 hours old (`src/lib/import/carry.ts`, `tests/carry.test.ts`), the
same limit the card sites use. A store with no known good read is never carried. The import also pushes a store's
listings with a loop, not a spread: a store with 100k+ variants overflowed it ("Maximum call stack size exceeded",
three MotorCompare stores unread since at least 14 Nov). The home page's "Checked … ago" is now corrected in the browser
(`LiveAgo`): worked out at build, it froze for the whole release.

## 2026-11-19: Index only the core and what search already finds; fewer links; who runs the site

Google's November 2026 core update took FigureCompare from ~102 impressions a day to 0-2 (from 11 Nov). On sister sites
URL Inspection showed formerly ranking pages "Crawled - currently not indexed" with no technical fault: a quality verdict.
2,949 figure pages asked to be indexed; the sitemap listed 300.

- A figure page asks to be indexed only when it is in the sitemap's core (`pages.json`, 300) or Search Console shows
  people finding it (`search-demand.json`, written by the import from the `demand` branch: a click or 10+ impressions in
  56 days) (`asksToBeIndexed`, `figureIndexed` in `lib/data.ts`). Every other figure page stays live, linked, noindex, follow.
- The footer drops the seasonal sale pages, forum, creators, report, widget, feedback, rate-us and list-your-store links
  (~30 to ~12); the menus show 8 series and 8 characters (was 14) and no forum, creators or feedback link. The pages stay.
  The cross-site cluster tiles are off (`CROSS_SITE_BLOCKS = false`).
- The about page names the co-founders (Bill and George), says AI tools help with code and guides while prices are read
  by a program, and gives the running cost (about A$790 a month for the group, our books to 15 Nov 2026).

## 2026-11-19: fonts through next/font with display "optional", and a hero that slides instead of fading

Speed pass before Google's core update ends (owner, 2026-11-18: "speed and mobile"). Lighthouse mobile on the live pages
measured layout shift 0.07 to 0.13: the text was laid out in the fallback face, @fontsource's `font-display: swap` then
dropped the web font in, the lines re-wrapped and everything below moved. The fonts are now the same latin variable files
bundled in `src/app/fonts` (OFL) and loaded through `next/font/local`: preloaded, drawn first in a fallback sized to
match, and `display: "optional"`, so a face that is not there in time is never swapped in under a reader. The card
sites made the same choice for the same reason. Only the latin subset ships: other scripts use the fallback face.
The home hero's entrance (`.mo-enter`, where the site has one) also no longer fades from opacity 0: a browser does not
count an element as painted while it is invisible, so the fade held the largest paint back ~1.1 s
(`tests/hero-lcp.test.ts`).

## 2026-11-19: The phone eBay dock comes to FigureCompare (owner)

The owner wants the phone strip ad that sits just above the bottom nav (RiftCompare's and the sister sites' dock) "for every
single site … eBay as a strip banner there". FigureCompare never had a dock, so `PhoneDock.tsx` ports the sisters' AdDock in
its stacked form, and `PhoneEbayDock.tsx` builds its tiles at the daily build: per region, the most popular figures with a
believable new Buy It Now eBay listing (the eBay pass's own picks, no extra call), else eBay searches for the three lines.
The visitor's region (`html[data-region]`) picks one list in the browser. Rules kept from the sisters: browser and phones
only, never on the first screen, hidden near the footer, a price table, a dialog or the keyboard, eBay only (never Amazon),
labelled Ad, rel sponsored, ✕ for the visit, moved on transform only (CLS 0). It stays up above the bottom nav
(`html[data-bottomnav] [data-dock-stack]`). Placement `dock` in the earnings reports.
## 2026-11-19 — A calmer home page on a phone

Owner, 2026-11-19: "way too much going on in the mobile version of the home page" (KaeYoung first; the same pass on every
site). Below sm the hero is the headline, one line and the gift guide; the creators pill, region chips, second search and
counts show from sm up (the header already carries the search, the region and the three lines, so the three line tiles
show from sm up too). Each region's savings, pre-order and most-stocked shelves are ONE sideways row on a phone (`rail`
on `TileGrid`, `.phone-rail` in globals.css); "Just spotted", "How it works", the browse links and the guide cards show
from sm up. The eBay strip moved from above the shelves to under them, at every width: on a phone it was the first thing
after the hero. Measured on a 390px phone: 11,244 px tall before, about 4,250 after. Layout and order only: URLs,
titles, headings, metadata and JSON-LD are the same, the server HTML is the same at every width.

## 2026-11-19: Search-engine-first audit after the November 2026 core update

Google's core-update guidance asks whether a page exists mainly to help people or mainly to catch a search, and names
content "spread across a large network of sites" and re-dating pages to look fresh as warning signs. What changed here:

- **Seasonal sale pages.** The same template put Boxing Day, January sales and Lunar New Year (and Valentine's Day where
  a site has it) pages on every Compare site, indexed all year, each listing the same deals as the Black Friday page.
  `saleIndexable` in `lib/sale-seasons.ts`: Lunar New Year and Valentine's Day pages are never indexed, Boxing Day and
  January sales only from three weeks before the homepage links them until a week after they end; out of season they are
  noindex, follow and out of the sitemap (`withoutOffSeasonSales`). The URLs stay live all year (URL freeze).
- **Product FAQ.** "Where is X cheapest in <region>?" was one question per region, the same sentence reworded for each
  country. It is now one question whose answer names every region.

Black Friday and Cyber Monday pages are unchanged (in season). Judge the effect on 1 to 8 Dec against 3 to 9 Nov.

## 2026-11-19 — Idle: one import and one release a week

Owner, 2026-11-19: "figure compare and motorcompare have earnt 0 dollars maybe they were bad ideas". The Monday report of
16 Nov: A$0.00 earned in 30 days (eBay, TCGplayer and Awin tags all empty), 353 visitors and 99 buy clicks in a week, 9
pages in Bing, A$24.12 of Vercel over four weeks. The site stays live and unchanged (hosts, URLs and pages untouched); its
agent loop was already off (18 Nov), and now `import.yml` and the fallback `production-deploy.yml` run on Mondays only, so it
builds once a week and spends its eBay calls once a week (WargameCompare's half of the shared keyset is untouched; the
freed calls are the owner's to move). The ops monitor's age checks allow a week and a day before amber and nine days before
red; the yen rates are amber after eight days. The family feed is written weekly, so sisters that read it (4-day limit) show
none of it for part of each week. This replaces the 26 Jan fold-into-Gundam plan: nothing is folded. Undo by restoring the
two daily crons and the old thresholds in `scripts/ops-monitor.ts`.

## Amazon API allowance: mostly ScentCompare, card sites at zero (owner, 2026-11-19)

Amazon's Creators API limit is per Associates account (one a country), shared by every site on it: 1 call a second and
8,640 a day for the first 30 days (the US until about 8 Dec 2026), then 1 a day per US$0.05 of shipped revenue the API
referred in 30 days. The owner: "be very frugal", no Amazon calls for card sites ("people aren't buying on Amazon"), and
half or more for ScentCompare, the best performer. Each site's daily calls (environment variables can only lower them):

| Site | searchItems a day (US / other) | getItems at build (US / other) |
|---|---|---|
| ScentCompare | 2,000 / 600 | 200 / 100 |
| KaeYoung | 600 / 300 | 100 / 60 |
| DexCompare | 300 | 30 |
| MTG Compare, WargameCompare | 100 | 20 |
| Compare Empire | 100 | 30 |
| CamCompare | 150 (AU only) | about 30 (AU only) |
| Rift, OP, YGO, Lorcana, Cyberpunk, Gundam (and kits), Bandai, SportsCardCompare, TCG Prices, Figure, Motor | 0 | 0 |

US total at most about 3,600 calls a day (ScentCompare about 61%, ScentCompare and KaeYoung together about 81%), against
8,640 until about 8 Dec 2026 and a revenue-based limit after it (1 a day per US$0.05 of API-referred shipped revenue).

Here both defaults are 0: no search, no price call; the Amazon row keeps its tagged search link. Raising them is the owner's call.

## 2026-11-19: [urgent] needs eight hours too: a network ceiling of 57 builds a day

[urgent] in a commit subject used to skip the 12-hour gap altogether. On 17 and 18 Nov the network built production 94
and 137 times a day, almost all of them [urgent] (about eight builds per site per day), and Vercel reached $10.27 a day
against the $6 cap: every build rewrites the ISR cache and burns build CPU. `scripts/vercel-ignore-build.sh` now builds an
[urgent] commit only when production last built at least `URGENT_MIN_GAP_HOURS` (8) ago; a plain [deploy] still waits 12.
So one site builds at most three times a day, and the 19 production projects at most 57 a day (normally about 25).
Batch urgent changes into one release instead of one per merge. Pinned by `tests/deploy-gap.test.ts`. The same change
went to every Compare site's gate.

## 2026-11-20: A Santa hat on the logo and lights under the header

**Owner, 2026-11-20:** "change the logo for all of our websites so that it's Christmas themed now. Put a Santa hat on top
of the logos … and add some decorations here and there, like some Christmas lights … and yeah, Santa Claus." The owner
asked for hats and lights by name, so they come back after the 2026-11-08 tone-down, kept to the header.

- The logo mark wears a Santa hat (class `xmas-cap` on its wrapper), a string of lights hangs under the sticky header
  (`xmas-garland`), and the home page's gift-guide line, where there is one, gets a small Santa. All of it is the
  `xmas-logo` block in `globals.css`, the same block on every Compare site (RiftCompare's DECISIONS has the history).
- CSS only: three inline SVG data URIs (~2.5 KB of stylesheet), no request, no script, no animation. Every piece is
  `position: absolute` and `pointer-events: none`: no layout shift, no tap caught, nothing in the server HTML changes
  but two class names, so titles, metadata and structured data are untouched. Favicons and share images are unchanged.
- Off switch: `CHRISTMAS_FESTIVE_LAYER` (`lib/season.ts`, the `data-festive` attribute on `<html>`); the Christmas window
  also ends it on 27 December by itself. Remove after New Year: delete the block and the two classes.

## 2026-11-23: A header dropdown's label is a link

Owner, 2026-11-23: "every time I click on the drop downs, I expect it to be a link and … take me somewhere … when I click on
one of the drop downs, it doesn't do anything. It just drops it down." Each label of `HeaderMenus.tsx` is now a `<Link>` to the menu's own "all" page (`m.all.href`, the link at the foot of its panel). Hover still opens the panel after the same
intent delay; the chevron beside the label is now the button that toggles it (click, tap, Enter, Space, ArrowDown), with
`aria-expanded` and its own label. The panels stay in the server HTML. `tests/site.test.ts` pins it.

## 2026-11-26: The header's string of Christmas lights is removed (owner)

Owner, 2026-11-26: "I don't really like the Christmas lights on the very top." The string of lights hanging under the header
(2026-11-20) is removed on every Compare site: the `.xmas-garland::after` rule is gone from the `xmas-logo` block in `globals.css`
and the class is off the header. The Santa hat on the logo stays, and nothing else of the Christmas layer changes.

## 2026-11-28 — The deals card: real Amazon and eBay products in a corner pop-up (owner)

Owner, 2026-11-28: "the sites without TCGplayer … can we have some eBay or Amazon pop-ups, especially with Black Friday deals
… with actual products … it might use a bit of the quota, but that's fine." This overrides, on the owner's explicit word, the
family's no-pop-up line for this site. `components/DealsPopup.tsx` is a small corner card (not a modal) with up to four real
products from our own catalogue: Amazon items the build priced (`lib/deal-picks.ts`, the same live file the product page's
Amazon row reads), each with its price's time, dropped in the browser after 24 hours (Amazon's licence) and with Amazon's own
deal badge only before Amazon's own end; eBay's delivered Buy It Now price from the daily import to fill. Links are the item
itself (/dp/ or /itm/), tagged `deals-popup-amazon` / `deals-popup-ebay`, rel sponsored, labelled Ad. Never a deals or
category page, no "was" price, no saving of ours, no countdown.

Amazon's Participation Requirements (o) bar Special Links in pop-ups "except for pop-up windows in conjunction with your Site
promoting Products closely associated with the materials on your Site": the card shows only products this site compares,
and the owner accepted the remaining risk (as for the quick view, 2026-11-06).

Prompt rules kept: once a visit, sharing the visit's one prompt slot with the rate-us card (`srv_rate_seen`); never before
nine seconds on the page, never while typing or over another dialog; ✕ and Escape close it (for the visit during Black
Friday, for a week after). Premium members never see it where Premium exists. Released urgently on the owner's word.

## 2026-11-30 — The offer calendar knows the year's named shopping days (owner)

Bill (2026-11-30): "make sure we are prepared for these". `offerPhase` (lib/offer-calendar.ts, the same file in every site) now
names the shopping days that have a fixed rule: Black Friday to Cyber Monday (from 2027, the day after the fourth Thursday of
November; the year BF_MODE runs TCGplayer's own sale it keeps the slot), Green Monday (second Monday of December), Boxing Day,
Lunar New Year (published dates in `LUNAR_NEW_YEAR`), Valentine's Day (9 to 14 February) and Singles Day (11 November). The
chip and the TCGplayer card's headline follow it; the words still claim only TCGplayer's standing offer. A sale whose dates its
organiser announces each year (Prime Day, Click Frenzy, EOFY, a partner's own promotion) is never guessed: a standing weekly
watch adds it as a site's OfferEvent or a new BF_MODE once it is published.

## 2026-12-01 — FigureCompare pivots to Funko Pop and Pop Mart (owner)

Bill (2026-12-01): "we can pivot figurecompare into the most popular funko pop and pop mart and all that sort of products". This
overrides the earlier note that the trend agent skips Pop Mart. It is a pivot of an existing site, so the "no new site before
18 January" rule holds; the host (figurecompare.com) does not change.

- **Two new lines**, `funko-pop` and `pop-mart` (`site.ts` `LINES`, first in the menus). Nendoroid, figma and POP UP PARADE stay
  live and unchanged: public URLs are frozen, so nothing is redirected or removed.
- **Matching is still the barcode or nothing**, but for these two lines the barcode is any retail UPC-A or EAN-13 with a correct check
  digit (`isProductGtin`: not a store's own 02/04/2x code, a book, a coupon). A 12-digit UPC is stored padded to 13, as before. The
  figure lines still take only a Japanese JAN; a Chinese EAN on a "Nendoroid" is no match. The page shows "UPC", "EAN" or "JAN" by line
  (`barcodeLabel`). A Funko or Pop Mart product is a line by its title or its Shopify vendor (`readTitle(title, hint)`); a title with
  the brand only in the vendor gets the vendor prefixed on the listing so the merge reads it the same way.
- **Refusals**: pins, tees, keychains, Pocket and Bitty Pop, protectors, plush, bags, charms, apparel; pre-owned, loose, damaged; store
  bundles, "whole set", lucky and grab bags. A blind box IS the Pop Mart product, so "blind box" and "random" are not refused there.
- **A focused catalogue, not a copy** (`focus.ts` `LINE_CAPS`): at most 400 Funko Pop and 300 Pop Mart products, ranked by search
  demand, then viewed pages, then the stores stocking it today; yesterday's list stays while it ranks inside cap × 1.25
  (`pages.json` `listed`), so pages do not appear and vanish. Each still needs two stores that can sell it today.
- **Stores**: the first Funko / Pop Mart probe (round 5, 444 shops, run on this branch and not merged: probe output stays out of pull requests) found 165 shops with listings; 49 new ones with
  10+ listings and 5+ in stock are added (`stores.ts`). The ~110 existing stores discover Funko and Pop Mart collections from
  `/collections.json` with no change. No store is added without the probe having read it.
- **Money unchanged, no new keys**: eBay stays campaign 5339155912 with the per-site customid, searched by GTIN (a UPC without its
  padding zero) inside the existing 2,500-call share; no eBay price is estimated beyond the family's labelled estimate. Amazon stays
  API-price-only on its row (`barcodeMatches` already reads UPCs). No ad or spend added.
- **Sitemap core** 300 → 500 pages so the new lines can enter; the ranking still favours widely stocked pages and thin pages stay noindex.
- **Page copy**: home title "Funko Pop, Pop Mart & Labubu: Cheapest Price | FigureCompare"; the home, footer, search, about and
  list-your-store copy name the new lines and the UPC/EAN rule.
- First import runs from the daily workflow; counts and the store list are reported then.

## 2026-12-01 (later) — Pop Mart coverage: what real store data allows

Bill: "please chase Pop Mart coverage, including Labubu, from real store data only". After the first import Pop Mart had 10 products (Funko
400). Cause: shops rarely print a barcode for a blind box in their list feed, and the shared barcode-lookup budget (2,400 a run) was spent
on Funko's unbarcoded Pops first. Fixes: Pop Mart gets its own pool of 1,200 product-page barcode lookups a run
(`POP_MART_LOOKUPS_PER_RUN`), so every Pop Mart title in any store is looked up first and the barcode is cached for good; two Pop Mart
specialists from the round 6 probe are added (Labubu Australia, ToyQube). Pop Mart's own regional shops (au., uk., sg., nz. and
popmart.com/<country>) are not Shopify and answered the probe with nothing readable; they are not scraped. Matching stays barcode-only;
a title match for Pop Mart would be the owner's call (as BigBadToyStore's and Gamersheek's were).

## 2026-12-03: Christmas colours on the sale bar and deal pop-up

Owner, 3 Dec: Black Friday is over, so the deal pop-up drops the black and yellow for Christmas colours: white card, green
top edge, red "Merry Christmas" chip, light-blue tiles, green link. Words, links, Ad labels and the one-prompt rule are
unchanged. Released urgently on the owner's say-so (its first urgent build was superseded by the weekly data commit, so
this entry carries the release).

## 2026-12-03 — Pop-up ads off on every site (owner)

Bill (2026-12-03): "are the pop up ads getting any clicks on our websites? if not then get rid of them as they cause annoyance".
Measured in Vercel Web Analytics and the earnings tags. Since TCGplayer's sale ended (2 Dec 06:00 UTC to 3 Dec 21:00 UTC) the
corner card brought 9 buy clickers across Rift, OP, MTG and Dex together (Rift 0, OP 2, MTG 2, Dex 5) against about 640
buy clickers on those sites; the eBay vs TCGplayer test (from 3 Dec 03:00 UTC) showed the card to about 500 visitors for 5
clicks (1%: TCGplayer arm 3, eBay arm 2), far too few to ever read by 10 Dec. In 30 days, pop-up tags carried 5 TCGplayer
sales (A$52.54, nearly all in the Cyber Weekend sale) and no eBay sale; the deals pop-ups (KaeYoung, Scent, Figure, Compare
Empire, Cam, Motor, Wargame, Wax) and BrickCompare's corner promo send no click event and carried no tagged sale. Threshold:
a pop-up stays only if at least 2 in 100 visitors who see it click, or it earned A$20+ in tagged sales in the last 7 days
outside a sale. None passed, so the switch (`CORNER_CARD_ON` / `DEALS_POPUP_ON` / `PROMO_POP_ON`) is false. The sale bar,
in-page offers and price rows stay. The test ends early with no winner. Turn one back on only for a real sale, and measure it.


## 2026-12-03: Ad placements that get no clicks are switched off (owner)

Bill (2026-12-03): "can we also remove any of the other ads that aren't getting clicks pls", after the pop-ups went the same day.
Measured over 19 Nov to 3 Dec in Vercel Web Analytics (buy_click by placement) and over 30 days in the earnings tags. The banner
pairs, gutter columns, phone docks and strips drew about 1 clicking visitor per 1,000: DexCompare 21 of 20,352 visitors for its
banner pair and 15 for its gutters, MTG Compare 23 of 41,525 and 5, RiftCompare 18 of 6,473 and 4 (dock 3). Their 30-day earnings
across every site were about A$70, most of it in the Cyber Weekend sale; most sites' blocks earned nothing. The bar is the pop-ups'
one: a placement stays only at 2+ clicks per 100 viewers or A$20+ a week outside a sale. None of these passed, so each has an
`*_ON = false` switch at the top of its component (mounts left in place, so turning one back on is one line). What stays: the price
rows with eBay and TCGplayer at the top, the sale bar, the quick view's eBay and TCGplayer pair where it earns (DexCompare: 186
clicking visitors and about A$100 in 30 days), and the heavy-ad test's own placements until it is read on 10 Dec. Ads that stay are
shown to everyone, Premium included.

## 2026-12-05, owner (Bill): paid rows blend in as ordinary price rows at the top

Owner: paid rows blend in as ordinary price rows at the top; only the Best price tag and a small Ad tag remain; no coloured or larger pinned rows. Pinned eBay, Amazon and TCGplayer rows use the same row size, price size and button as a store row. The "Best price" tag marks the cheapest row; "Ad" or "Paid link" is fine print.

## 2026-12-07: No left sidebar; phone figure page shows the name, price and a working buy bar first

Owner (2026-12-06, and the 7 Dec ask to bring every non-flagship site to RiftCompare's and DexCompare's simplicity): "top
navigation only (no sidebar) … nothing clunky or hard to use".

- The left sidebar (`SideNav.tsx`) is no longer mounted (`layout.tsx`); the header menus (from lg) and the phone menu carry
  the same groups. Its eBay box (placement `sidebar`) goes with it; the gutter ad cards and the menu's eBay box stay.
- Phone figure page: the photo is a small plate floated beside the name (it filled the first screen before), the maker and
  barcode chips show from sm, so the cheapest price is on the first screen. From md nothing changes.
- The phone buy bar now carries `data-buybar`, so the bottom nav yields to it (as on KaeYoung and ScentCompare). Before, the
  nav pill sat on top of the bar and hid the price and both buttons. The bar is one line each: store, price, the eBay button
  (Ad), the buy button; nothing wraps under the buttons.
- Phone home: a smaller headline and sentence, so the first shelf starts sooner.


## 2026-12-09, owner (Bill): SportsCardCompare is paused, so /our-sites no longer links it

Owner: "cut the sites that aren't earning us money and pause our spend on them in vercel". SportsCardCompare's Vercel project is paused, so its link landed on Vercel's 503 page. `/our-sites` now skips paused sites (`PAUSED` in `src/app/our-sites/page.tsx`); `lib/family-network.ts` is unchanged because it is the same file in every repo. To unpause: remove `"wax"` from `PAUSED`.
## 2026-12-09: Lighter pages: a switched-off ad builds nothing, and the 404 page carries no eBay strip

Owner, 9 Dec: "can we improve figurecompare" (profit = revenue minus costs). Measured over 30 days: 774 visitors, 182 buy clicks,
Vercel US$4.12, of which ISR reads (US$1.69) and Fast Origin Transfer (US$2.02, 34 GB) are about 90%: both scale with the
uncompressed size of every page a crawler or visitor pulls past the CDN. A figure page was 540 KB and the home page 1.15 MB, and
about 100 eBay links in every page were never drawn:

- The phone dock has been off since 3 Dec, but `PHONE_DOCK_ON` lived in a `"use client"` file. Imported into the server component
  that builds the dock's tiles, it is a client reference (truthy), so the server kept building every region's tiles into every
  page's payload. The flag now lives in `lib/phone-dock.ts` and the builder returns before it reads eBay data.
- The root `not-found.tsx` is serialised into every page's payload by Next 14, so its eBay strip (56 links) weighed on every page.
  The 404 page keeps its links home and to each line; the strip goes.
- The deals card (off since 3 Dec) no longer fetches `/deal-picks/<region>` on every page view.

Against the test fixture every page is about 77 KB lighter (search 215 → 138 KB, a line hub 183 → 105 KB, a figure page 479 →
402 KB). Nothing a visitor sees changes. `tests/site.test.ts` pins it.

## 2026-12-09: Lead with what is hot now; Amazon prices for Funko Pop and Pop Mart (owner)

Owner, 7 Dec, network-wide: lead with the hottest products only; 9 Dec: "can we improve figurecompare", and the decision card "Give
FigureCompare a small Amazon API share for Funko Pop and Pop Mart?" answered "Yes, small US share".

- **Hype** (`lib/hype-score.ts`, ported from KaeYoung): the import reads each Shopify store's own best-seller collection
  (`lib/import/bestsellers.ts`, two at most, the first 120 products, the same pace and block rules as the price read) and keeps
  its order through the barcodes it matched today, in `data/public/hype.json` (a list lives 7 days). Collection words here allow
  figure, Funko, Pop Mart and pre-order words, never "toys" (Hot Toys is a maker) or a game word: the stores read on 9 Dec carry
  `best-sellers-figures`, `our-best-sellers`, `best-sellers`, `best-selling-preorders`; most are whole-shop lists, and only the
  figures we match in them count. A short dated seed (`content/hype-seed.ts`) adds Funko's own best-seller list read by hand (9
  Dec: KPop Demon Hunters, Jiji, Shinobu, Baek Yoonho); a seed lapses after 60 days.
- What it orders: the home page's new first shelf, "Hot right now" (shown with 4+ figures; it replaces "Just spotted", still at
  /new, so the page does not grow) and the line hubs (hot first, then most stores). Never a match, a price order, the cheapest,
  the Best price tag or the alert feed (`tests/hype.test.ts`).
- **Amazon** (`lib/amazon-share.ts`): Funko Pop and Pop Mart only, US only: 450 searchItems a weekly import (about one per product
  the first time, barcode-matched as before), 30 getItems a build (300 products). Before this the share was 0 (2026-11-19). The
  ASINs already found for the figure lines stay on file but are not priced.

## 2026-12-09: Review of the lighter pages and the hot shelf (Fable review)

Read after both merged. Built against the committed data: no dock tile in any page, a figure page is 397 KB at the median (540 KB
live before), search 144 KB (273 KB). The home page is still 894 KB uncompressed (63 KB gzipped): every region's shelves are in the
HTML. Hype reaches only the home shelf and the line hubs; the Amazon share cannot be raised by a variable.

- Added the ops check "Hype lists" (`judgeHype`, amber at worst), which the port from KaeYoung left out: with no best-seller list
  read, the seed alone decides what is hot, and the owner would not have known.
- Known and left: until the first weekly import writes `hype.json` the shelf is the seed alone (seven of its eight US tiles are
  KPop Demon Hunters). An Amazon price shows for 24 hours after a build and the site builds once a week, so the Amazon share buys
  one day of prices in seven unless releases become daily (the owner's call).


## 2026-12-11: "Lowest price in N days" on the figure page (competitor review, owner: "do it all")

Ported from ScentCompare (`Specifxx/Scentcompare`, same day): a small chip under the big price, read only from
`history.json` by `lib/low-badge.ts` (`tests/low-badge.test.ts`). Today's lowest orderable price must equal the
history's last point; N is 90, cut to the days tracked, never under 30; today's price is at or under every price in the
window and at least 5% under its highest; the drop happened in the last 30 days. Hidden when the big number is an
eBay or Amazon price, which the history does not record. On the 11 Dec data: 851 of 16,815 figure-regions. No new URL, title, sitemap or
link; never a sort, a deal, an alert or structured data.

## 2026-12-18: Back on, on trial, on the Dex engine's look; takeover pop-up; daily import; eBay stays off

Owner (18 Dec): "move figure compare … to the dex engine too", then on the card: "Port it and unpause for 4 weeks" (paused again
if it earns under A$5 by 15 Jan 2027; it earned A$1.04 against A$4.23 of Vercel in the four weeks before the 9 Dec pause).

- **What "the Dex engine" means here.** The site already ran the family's flat neutral look (tokens, sticky header with menus,
  quick view, paid rows on top, bottom nav, side rails). What it lacked were the engine's card foot and the takeover: the tile now
  shows the stock pill ("In stock · N stores" / "Pre-order"), "From <best price>" and "Compare N prices →", like DexCompare's and
  WargameCompare's cards. URLs, titles, metadata, JSON-LD and headings are unchanged.
- **Takeover pop-up** (`lib/takeover-kit.ts`, the family's file; `lib/takeover-tiles.ts`; `components/SiteTakeover.tsx`): up to
  five Funko Pop and Pop Mart figures first, then the other lines, in the home demand order, orderable in the region, with a store
  photo. Each tile is a tagged eBay SEARCH (customid `figure-<region>-takeover-ebay-<jan>`), no price, because this site reads no
  eBay listings now. Tiles are one static JSON per region (`/takeover/<region>`, force-static), fetched only when the pop-up is
  due, so no page carries them. Never Amazon. No Premium here, so no Premium line. The corner deals card stays off.
- **eBay stays off.** The API4 keyset's calls went to TCG Prices on 9 Dec (its account-deletion endpoint too). The import skips
  eBay unless the variable `FIGURE_EBAY` is "on" (owner only). Stored picks older than 14 days, or undated, are no longer shown
  (`ebayPickFresh`, `EBAY_PICK_MAX_DAYS`): without it a pick from 7 Dec would show for ever. Rows fall back to the tagged search.
- **Daily import with `[deploy]`** (`23 5 * * *`), the family's daily price release; the ops monitor's freshness check is daily
  again (amber 30 h, red 54 h) and its eBay check reads "off" as ok.

## 2026-12-19: calmer pop-ups (owner)

A visitor wrote that a site of ours was "really annoying … mandatory pop up ads, with countdown timers … avoid it". The owner: "make
the pop-ups less mandatory … like 3 seconds". The takeover pop-up now locks its close button for 3 s (was 5), shows at most every
second page, never comes back on a page after it was closed (the 45-60 s same-page repeat is gone), and shows at most 6 times a visit
(was 8-12). Holdouts, Premium exclusion and the window are unchanged. Events carry a new settings version so the old and new periods
read apart.

## 2026-12-19: Ads and pop-ups wait for traffic (traffic gate)

Owner, 19 Dec 2026: "tone it down, the pop-up ads and like even ads in general on our growing websites, until it reaches ...
consistently 100 visitors a day ... the usual ads. And then pop-ups should be like 200 visitors a day consistently. Whereas our
flagship sites ... can have those pop-up ads." Flagships (RiftCompare, DexCompare, MTG Compare, TCG Prices) are not gated.

- RiftCompare's daily job (TCGEmpire `traffic-gates.yml`, `scripts/traffic-gates.mjs`) reads each growing site's Vercel Web
  Analytics visitors, China left out (script-running bot traffic, no market there), and publishes on/off per site (no counts)
  to TCGEmpire's `traffic-gates` branch. "Consistently" = the median of the last 7 full UTC days at or above the line; once on,
  a switch stays on until the 14-day median falls under 80% of the line.
- This repo reads it once per build in `next.config` (`traffic-gate.cjs`) into `NEXT_PUBLIC_TRAFFIC_ADS` /
  `NEXT_PUBLIC_TRAFFIC_POPUPS`; `src/lib/traffic-gate.ts` gives `ADS_ON` / `POPUPS_ON` (pop-ups never without ads), falling back
  to the committed `src/lib/traffic-gate.json`. Every ad switch (strips, rails, in-content blocks, docks, banners) carries
  `&& ADS_ON`, every pop-up switch `&& POPUPS_ON` (`tests/traffic-gate.test.ts`). The gate only turns things off: a switch that
  is false stays false. Paid price rows, buy buttons and Premium are not ads here and are never gated.
- The site switches on by itself at the first build after it crosses a line. Never hand-edit the JSON to force ads on.

## 2026-12-22: Crawl audit: pages Google can read whole, and reach

Bill: "I want fully optimised for crawling", and visitors first. From a crawl of the network's sites as phone and desktop Google.

- **Long lists are sent once.** A list drawn by a server component goes out twice: as HTML, then again as React's data. Google reads only the first 2 MB (uncompressed) of a page. /preorders was 2.8 MB and is now 1.47 MB; the sale and deals pages shrank the same way. The rows are now a `"use client"` component fed plain values: the server still writes the same HTML, but the data is only the values. Keep long lists that way; `tests/long-lists.test.ts`.
- **The seasonal pages have a way in.** /boxing-day, /january-sales and /lunar-new-year were in the sitemap with no followed link to them. The deals page and the menu links whichever is in season (`salesInSeason`), as one quiet text line. The deals page also links /is-this-a-good-price.

## Guides high on the home page, with real figure photos (owner, 2026-12-18 and 2026-12-20)

Bill, 20 Dec: "blogs and guides are our biggest lever to get visitors ... I see a lot of sites putting it on the homepage." The
home page's Guides row moves from near the bottom (and hidden on phones since 2026-11-19) to right after the figure shelves,
before the eBay strip, as a sideways row on a phone. FigureCompare was paused when the 18 Dec photo rule rolled out, so its three
posts still showed drawn text covers; now every post's card, header, og:image and JSON-LD image are real store photos of the
most-stocked figure of each line it is about (`lib/blog-photos.ts`, `components/PostThumb.tsx`, `tests/blog-photos.test.ts`).
The old covers stay in public/blog, unused.


## 2026-12-22: The phone buy bar waits until the price table has scrolled away (owner: "make it better")

After "I want all the intrusive stuff removed", the owner took our recommendation for the buy bar stuck to the bottom of phone
product pages: it no longer covers the hero or the price table. `BuyBarReveal` slides it up only once the price table has gone
above the top of the screen; hidden, it is `data-buybar="hidden"`, aria-hidden and inert. It is one line and one button (the
cheapest price, the store, its button): the paid-alternative line and any second eBay button left the bar (they stay in the hero
and the price table). `tests/buybar-reveal.test.ts`.

## The eBay strip obeys the traffic gate (2026-12-22)

Bill, 19 Dec: ordinary ad blocks only once a site has a steady 100 visitors a day; 22 Dec: growing new and returning visitors comes
first, and annoying ads go. `EbayStrip` (one on nearly every page) was the one ad block not behind `ADS_ON`. It is now, so it draws
nothing until the gate opens. Paid rows in price tables are unchanged.

## 2026-12-22: Released the same day, on the owner's yes

The owner asked for one urgent release of everything merged on 22 December ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is that release; no code changes with it.

## 2026-12-22: The home, line, compare, deals, pre-order and sale pages open with a price, a store and a day (AI answers)

Free ChatGPT answers from a page's title and about the first 200 characters from its heading on. Those held no price and no day on
any of these pages. The same change went to every sister site on 22 December; this is ScentCompare's version (its #220).

- **The line** (`src/lib/answer-lines.ts`, `AnswerLine.tsx`): "Cheapest Funko Pop! One Piece - Luffy Gear Five in the US on
  21 December 2026: US$12.99 at Toy Temple." One sentence a region, all in the HTML, CSS shows the visitor's, like every price here.
- **Which figure:** the first of the page's own order whose price is safe to say: in stock at its cheapest store, with a second store
  at most a fifth dearer. Never the lowest number on the page: the likeliest wrong one. No figure passes (Labubu today, Funko Pop in
  Europe): no line for that region. The home page follows its heading: a Funko Pop or a Pop Mart first, then the anime lines.
- **"in the US", never "in US stores":** Solaris Japan ships from Japan and is in the US list because it charges US dollars.
- The pre-order page names a pre-order and calls it one. The deals and sale pages name the two most wanted deals, never the widest
  gap; on a sale page the day follows in one short sentence, and what the sale is stands under the figures.
- The figure page's "Cheapest in the US" says the day of the check beside it.
- eBay, Amazon and converted yen are never the price. No title, heading, description or link changed (Google freeze to 25 December).

## 2026-12-23: The home page's link picture shows real figures

Reddit, Discord, X and WhatsApp show this picture with a link to the home page and with every page that has no picture of its own. It was a
typed price table from October: no figure on it, only Nendoroids, and prices that had gone out of date. Now it is one product of each of the
site's five lines on a white shelf, Funko Pop and Pop Mart first (owner, 2026-12-18: a real product photo, never a text cover).

- One fixed file (owner, 2026-10-14). TCG Prices' `docs/share-image/` draws it, as it does for the card sites; its README says how to draw it
  again. `scripts/og/` is gone.
- No price on it. The one count is rounded well down: 135 shops have a figure in stock today and it says "over 100".
- Reddit keeps the picture a link had when it was posted, so old posts do not change.
- `tests/home-picture.test.ts`: the declared shape, sharp enough, and under the 600 KB WhatsApp shows.

## 2026-12-23: Boxing Day sales take over from Christmas Eve

The owner, 23 Dec: "We need to start re theming the site for boxing day", "I don't think any of the Christmas theme is going to
convert to any money as none will be buying at this time", "We want to leverage as much boxing day promotions as possible".

- **The sale calendar (`lib/offer-calendar.ts`, the same file on every site):** `boxingDay` now runs 24 to 26 December in the
  visitor's own time (Amazon AU and many AU and UK shops open their Boxing Day sale on Christmas Eve), labelled "Boxing Day
  sales"; 27 to 31 December is "Boxing Week" (`afterChristmas`). The bar under the header (`OFFER_BAR_PHASES`) now shows on
  Boxing Day, through Boxing Week and in the January sales' first week (`newYear`, 1 to 7 January), still without the paid button.
  On a site with a Boxing Day page the bar links it on Boxing Day too (`hrefs.boxingDay`).
- **The Christmas look ends on 23 December** (`lib/season.ts`): the hat, the red and green line and the gift card go on Christmas
  Eve, three days early. No palette, snow or new decoration replaces them: the winter look test (wt1, 21 Dec) lost buy clicks.
- Copy says only what is true: Boxing Day sales, our own prices today, TCGplayer's standing offer. No invented discount.
- Undo: `if (d >= 24 && d <= 26)` back to `d === 26`, `OFFER_BAR_PHASES` back to the three sale days, the Christmas window back to
  26 December. Pinned by `tests/offer-calendar.test.ts` and the season tests.

## 2026-12-25: One full-screen hero, scroll motion and a lit stage

Owner, 25 Dec: the hero should be "just one massive screen, and it filled up the entire screen", with "more scroll animations", graphics
instead of one flat colour, and never a red block. The home page's hero (`components/home/Hero.tsx`) now fills the first screen: the
same headline, answer line, search and regions, then the five hottest figures of the visitor's region on a lit turntable, fanned in 3D
and opening as you scroll, and six ways in. Ads, the price check, shelves, guides and every heading are unchanged.

All of the look is one block at the end of `globals.css` (`show:start` to `show:end`): delete it and Hero's use to undo. Motion is CSS
scroll timelines only: transforms, nothing fades in or hides, no script, and all of it is off for reduced motion.

## 2026-12-25: Bronze, Silver, Gold and Diamond, and a Premium drop-down (owner)

Bill, 25 Dec 2026: "It should be bronze. Bronze is free tier. Bronze, silver, gold, and then diamond ... diamond is the LGS functionality, and it
should be quite a lot more expensive", "silver should start at our lowest price currently", "a drop-down menu of premium ... for all of our websites".

- **Plans.** Silver is what Premium was (US$4.99 a month or 39.99 a year, 5.99 / 49.99 for new subscribers from 1 January 2027); Gold US$9.99 / 79.99;
  Diamond, for stores, US$79.99 / 799.99. The shared account bills them; a member keeps what they pay for. Passes give Silver.
- **/premium** is the shared plan page (`components/plans/`, the same files on every site; `lib/plan-config.ts` is this site's own words).
- **Eleven tools** at `/premium/<tool>` (noindex): nine for Gold, two for Diamond. Everyone sees the first five rows.
- **Data: independent stores' own prices only.** eBay's and Amazon's terms do not allow a paid tool built on their data, so their rows never reach
  these files (`tests/gold.test.ts`). `scripts/gold.ts` folds each price update into `data/gold/store-history.json` and writes
  `data/gold/gold-<MARKET>.json`; `lib/gold-source.ts` is where this site's products and stores come from. Seeded from the daily data files in git. A member's browser reads the day's file from `main` through the rewrite `/api/gold/<MARKET>`, so no function serves it. Japan's yen prices stay out.
  The ops check "Premium tool files" is red when they are over four days old.
- **The header and the phone menu** carry the Premium drop-down with every tool. The cheapest price and every price row stay free.
- **Accounts here are the full ones now:** `lib/premium-member.ts` is ScentCompare's, `/watches` lists a member's alerts, and `/account` no longer sells anything: the plans are on `/premium`.

## 2026-12-25: The sitemap offers fewer, better pages with true dates (owner: "completely redesign the way we get SEO"; "make sure we redesign the other sites too")

- **Pages for shops, partners and lawyers are not offered** (contact, creators, widgets, embed, advertise, list your store, legal), nor the Black
  Friday and Cyber Monday pages outside 1 October to 7 December. They stay live, linked and allowed. One list: `lib/sitemap-rules.ts`,
  `tests/sitemap-rules.test.ts`.
- Dates were already true here (2026-11-14); nothing else changes.

## 2026-12-25: The lists: the photo is the tile (owner)

Bill, 25 Dec 2026: "the other pages can be designed so it's much nicer ... probably a better one for SEO as well ... we got to redesign all the other
pages". On every line, series, character, deals, new and pre-orders page a figure is its photo on a lit plate, no box around it, the plate's floor in the
colour of its line. The home page's shelves use the same tile (`FigureFace.tsx`).

- **One bar over the list** (`components/list/FigureWall.tsx`): find by name, in stock, pre-order, save 10% or more, order, pictures or a price list. Before
  this a line's 1,656 figures could only be paged through. On a line's pages the first use of the bar fetches `/line-faces/<line>/<region>`, a static JSON
  made at the build (like the search index), so it looks through the whole line. No function, no `searchParams`; the server's HTML is the full list as before.
- **Lines are pills with a small drawing** (`LineArt.tsx`: ours and generic, never a character or a maker's box). Series and characters are one row each.
- **48 figures at first on every list, "Show more" for the rest.** Pre-orders and series pages carried up to 96 for each of eight regions.
- **/series and /characters** show each by the photo of the figure most stores have.
- The card's markup is short class names: it is on a page up to 400 times.

All of the styling is one block at the end of `globals.css`, `wall:start … wall:end`. Unchanged: URLs, titles, h1 and h2, JSON-LD, page links, quick view,
ads and paid links.

## 2026-12-25: /premium is a member's dashboard (owner)

Owner: "for users who are already premium ... Can we design the premium dashboard a bit better? And like when they click premium, they
immediately enter the dashboard, and then within the dashboard, they have the option to like change the plan as well."

- **A member's /premium is their home** (`components/plans/MemberHome.tsx`, the same file on every site): their plan and its next date, four
  counts and a board from today's Gold file, their own watches, and every tool their plan opens. A visitor and a free member still see the plans.
- **Premium goes straight there.** In the header the word is a link for a member (hovering still opens the list of tools); the phone menu
  opens with "Premium dashboard".
- **"Change plan" opens the plans in place.** Up to Gold, over to yearly, down from Gold to Silver, and keeping a plan that is set to end all
  happen on the subscription the member already has, behind a second press that says what happens to the money. Never a second checkout.
  the shared account service's `/api/sister-premium/plan` does the step and says which steps are open; a step it does not offer is not shown.
- A Silver member sees the free top rows of the Gold tools, labelled so. Only shops' own prices and shop counts, as in the tools.

## 2026-12-25: Product, set and guide pages: the photo leads

Bill, 25 Dec: "Now we've got to focus on our other pages ... So yeah, we got to redesign all the other pages of our websites now
that we got the homepage right."

- **Product page.** The photo stands on a lit plate. On a phone it is beside the name, so the photo, the name and the price share the first screen.
- **Lists** (brand, army, category, series and theme pages) were rebuilt earlier today.
- **Guides.** The product photos stand as white cards on a soft gradient, under the title.
- **Unchanged:** addresses, titles, headings, structured data, price tables, paid rows and their order, ads.
- Styles are one block, `stage:start ... stage:end`, near the end of `globals.css`.

## 2026-12-26: No star rating on the home page (owner)

Bill: "I think we can get rid of our rating from our website homepages - i think its pointless for now. 39 is too few and a rating
under 4.5 isnt particularly good". The home page no longer shows the score or the reviews beside it. Visitors can still rate the site
from the footer, and the scores keep being collected, so the block can come back when the number helps.


## 2026-12-26: One lost script file no longer blanks the page

Google's live test of a DexCompare page (same Next.js version, 25 Dec) came out as an empty `<body>`: two script files did not load and React
wiped the page the server had sent. Broken on purpose, 19 of 26 files blanked a YGO Compare page and 11 of 15 a FigureCompare one.
`src/lib/keep-page.ts`, an inline script first in `<head>`, keeps the page as sent when a `/_next/` script fails and puts it back if it is wiped.
Every browser gets the same; it does nothing while nothing fails. Not proven to be why Google leaves pages out. `tests/keep-page.test.ts`.

## 2026-12-26: the Premium button on a phone

Owner: "the premium button on mobile is still a bit glitchy". Tapped on every site in an iPhone browser. Rules that came out of it:

- **An open menu survives a small scroll.** It used to shut after 3px, which is a thumb resting on the screen. It shuts after 80px of page scroll, a tap outside, Escape or a second tap on the button.
- **On a phone the menu is a sheet from the header to the foot of the screen.** Its own list scrolls, never the page under it, and "See Premium plans" stays in reach above any bottom bar.
- **A star button opens the same menu;** it does not jump to the plan page. The button never sits on another control or disappears on a common phone size.
- Check it by tapping and scrolling at 360, 393 and 430px, not from a photo. `tests/premium-menu-phone.test.ts` pins the parts a test can read.

## 2026-12-28: Filters are all in view on a phone

A RiftCompare visitor on a phone could not get at the card filters ("il est plutôt difficile d'accéder aux différents filtres des cartes en
haut"). Checked on every site at 360 and 390px: the rows of pills over the lists scrolled sideways with a hidden scrollbar, so only two or three of them showed and nothing said there were more (on a mouse, some could not be reached at all). Bill asked for the fix on every site at once.

A row that does not fit now ends in a "More" button that opens all of it, wrapped (`src/components/MoreRow.tsx`); a row that fits has none.
Nothing moves on load, every link stays in the HTML, headings and addresses are unchanged. Not chosen: wrapping every row from the start,
which pushed the products down up to 400px. A new row of pills goes inside `MoreRow` (`tests/filters-in-view.test.ts`).

## 2026-12-26 · The phone header is one row, and Premium is one steady button

Owner: "Premium is still super glitchy on mobile phones and also I don't want two rows for the header. Fix pls".

- One row on a phone: the search is a button that lays its box over the row (`PhoneSearch`, also what the bottom bar's Search opens),
  the section strip shows on tablets only (the menu has the same links), and the hero shows its search.
- What glitched: the button was a `<button>` until the account answered, then a wider link in its place, so it moved under the finger
  and a tap in between was lost; and its panel was fixed inside a blurred header, which is the box such a child is placed in.
- `PremiumMenu` is now ONE link for everyone, the same width before and after the account answers (this browser remembers the last
  plan). For a visitor a tap opens the list; a member goes to the dashboard. A tap before the scripts arrive still leads there. The
  list hangs from `<body>` and on a phone is a sheet under the header with its own scroll. `tests/premium-menu-phone.test.ts`.

## 2026-12-27 · Boxing Day look off

The owner, 27 Dec: "boxing day is now over so the sites should now go back to default theme with smarter ad placements".

- **Look:** the Boxing Day and Boxing Week dressing ends on 26 Dec (it was set to run on to 31 Dec, then a January sales bar). The offer bar at the top is gone.
  The `/boxing-day` and January sales pages keep their addresses and plain text links: Reddit posts point at them.
- **Ads:** unchanged here; the in-page fix of the same day was for the card sites' TCGplayer block.

## 2026-12-28 · Links to our other sites stop counting for Google

The owner's card, 28 Dec: "Yes, one site per game" (YGO, SWU, Fab, Gundam cards and release-date product pages hidden from Google only;
links between our sites stop counting; all stay open, and it can be undone). Why: a dozen of our sites carry the same prices of the same
products and mostly link to each other, and Google has taken most of them out whole. That this is the cause is our best reading, not proven.

- **Links between our own sites are `nofollow`** (`/our-sites` and the two mentions of Rift Compare in the alert form and the privacy page). They look and work the same for people. Rift Compare's change waits for
  February (its release push). Undo: take `nofollow` off again; the tests that pin it say where.
- Nothing else here changes.

## 2026-12-28 · Premium, quieter (owner)

"i feel like premium has too much now and looks way too flashy. I want it more subtle and the same vibe as mtgstocks". Newer than, and in
place of, the gradients, medals and graphics of 25 Dec. The same change on every site.

- **Header:** plain "Premium" text with a small arrow. The menu is one column of about ten names, a line, then "See Premium plans". The other
  tools are one press away, on the plan page, the dashboard and along the top of every tool.
- **Plan page:** a headline, two lines, the billing switch and four flat cards. Only Gold has a solid button. The full comparison is folded under
  the cards, and the questions are down to four. The art, the photo fan, the ribbon, the medals and "What's inside" are gone.
- **Home page:** one tool, two real rows and two faded ones, one button. No tabs.
- **Dashboard:** a plain heading, and the tools as a list of names.
- Plans, prices, what each plan includes, checkout, and every address are unchanged. `tests/premium-quiet.test.ts` keeps the look.

## 2026-12-28: Louder ads on the sites that are not about trading cards

Owner: "For our non-TCG websites, I think we need to go hard on the ads. Go much, much harder on all of the ads ... So much more pop-ups, much more everything.
Whereas for our TCG websites, let's not do that", and the same day "we don't want to hurt the Google ranking ... Or like ChatGPT ... we probably shouldn't have a
timer on it. And they should also look much nicer". The same change is on Compare Empire, ScentCompare, BrickCompare, FigureCompare, CamCompare and WargameCompare.

- **Top shelf** (`TopShelf.tsx`, tag `top-ebay`): one eBay row under the header on every page. 112px on a phone, 90px on a computer, reserved in the server HTML, so
  the page's own heading still starts on the first screen and nothing moves.
- **"Suggested for you"** (`SuggestPanel.tsx`, tag `suggest-ebay`): products like the ones the visitor opened, else the popular ones. A tab at the side on every page; it
  opens itself on pages 2, 5, 9 and 14 of a visit, and on a computer's first page after a screen of scrolling. Minimise holds for the visit, "Don't show again" for good.
- **Where the limit is:** it never opens itself on the first page of a phone visit, because Google marks down a page that covers itself for people arriving from
  search on a phone. Most visitors see one page, so there the shelf does the work. No timer, no backdrop, never over a buy button or while typing, never Amazon
  (its terms), never for Premium members. Account, legal and contact pages have neither.
- The traffic gate (ads only from 100 visitors a day, 2026-12-19) no longer holds this site: `NOT_TCG` in `lib/traffic-gate.ts`. Back on: the eBay strip and, from 1600px, the side rails. The tiles are tagged searches without a price: this site's eBay pass is off. No eBay calls were added.
- The older takeover, corner deals card and phone dock stay off: the panel took their place.
- Reading it: `suggest` events (k: shown, open, minimise, close, click) and the two tags in eBay's report. No earnings are promised: these sites' audiences are small.

Off switches: `TOP_SHELF_ON` and `SUGGEST_ON` in `src/components/MoreAds.tsx`. Tests: `tests/more-ads.test.ts`.

## The quick view opens on eBay (2026-12-28)

Bill, 28 Dec: the listings "should be at the very, very top of the quick view … on the right side, and they should be above the price rows …
and then you have all the price history, and then you have the price row". Quick view only.

- **Computer:** photo, name and the cheapest price with its store on the left; on the right eBay, the price history as a plain 110px line, the
  price rows, then Share. A phone stacks the same order with a small photo beside the name.
- The eBay pass is off here, so today every figure shows the slim tagged "Search eBay" row, no price claimed; a stored listing would show as a tile.
- The static `/q/<slug>` file now also carries each region's tagged eBay search and its price history (the product page's own data). No
  eBay call, no Amazon in the block, no change to any page's server HTML. Same placement, `quickview_tile`.

## Pre-order or wait, and scroll-driven blocks in posts (2026-12-29)

Bill, 29 Dec: new-year guides on every site, "make them really cool, dynamic, like have some scroll animations". The post answers one question
from our own data (28 December's figures.json): price by Nendoroid number, how many of each 500 numbers are still in stock, pre-order against in
stock. The counts are dated and written out in `PreorderBody.tsx`; today's prices stay on the pages it links to.

- The blocks (`src/lib/story.ts`, `src/app/story.css`) are plain HTML and CSS scroll timelines: no script, readable without motion, still for
  reduced motion.
- `POST_FIGURES` lets a post show the figures it names; the most-stocked figure of its line fills any gap.
- Trap: some stores list a figure as in stock months before its release (Rin NT, June 2027), so "in stock" for the newest numbers is not proof.

## 2026-12-29 · The home page shows what the site does while you scroll, and the search box can be tried with a tap (owner)

"when you scroll down, it visually like shows you like what our website does ... like the price rows and everything in a very, very like very cool
dynamic visual way", and "some suggestions in the search bar for people to click on ... it kind of auto fills it".

- `components/home/PriceStory.tsx`, right after the ads under the hero: one still stage, four steps set by the scroll (`use-moving-stage.ts`). A
  search is typed, the shops' prices arrive, they fall into order with the cheapest on top, then the price line draws. It answers "is this a shop?"
  by showing: you buy from the store, never from us.
- Every figure is real and in the shop's own currency: a product four or more independent shops have in stock today, five of them spread from the
  cheapest up (none over 1.6 times it, so the gap is not flattering), and its recorded daily prices. No eBay or Amazon price is in it. No
  such product in a market: no section.
- Only opacity and transform move (the line is revealed by a clip). Nothing is pinned under reduced motion or in a window it does not fit: the steps
  are buttons then. The scene is hidden from screen readers; the four steps and the link to all the prices are words in the HTML.
- `components/home/SearchTries.tsx`: up to four searches under the hero's box. A tap types one letter by letter, as keys would, so the box's own list
  opens. It never sends the search. On a phone the box is not focused, because the keyboard would cover the list.
- Counted as `home_moving` `story:step:N`, `story:open` and `story:try:N`. The shared files are the same on every site; `story-site.tsx` and
  `HomeStory.tsx` are each site's own. `tests/price-story.test.ts`.
- Here: one figure a region, all in the HTML, the visitor's shown (`useRegion`). The search list now opens over the hero's cards, and loads when typed into
  without a focus.
- The "Suggested for you" card does not open itself over the story's prices, as over a buy button (`.ps-scene` in `SuggestPanel.tsx`, the same file on the six
  non-card sites); it opens right after, and its tab stays.

## 2026-12-29 · The scroll story sits after the ads and the products (owner)

"the scroll through demo should come after and all the ads and everything should still be the main focus on the homepage"

- `HomeStory` moves from right under the hero to below the ads, the moving prices, the product rows and the guides, just above the page's closing
  text and questions. This replaces the place given in the entry above. The story itself and the searches under the search box are unchanged.
- Never put it above an ad, a price row or a product row again. `tests/home-story-place.test.ts`.

## 2026-12-29 · Amazon's API is shared out by buy clicks (owner)

Bill: "We should give the API based on the ratio of buy clicks a site gets." Every site shares one Amazon allowance per country, and
since about 8 December Amazon sizes it by what the API's links sell. The 28 days to 28 December set each site's share of about 3,300
US calls and 1,000 calls in each other country (searches in one import plus price calls in one build). Here: US 10 searches and 15 price calls, nothing elsewhere (was 450/30).
The numbers are ceilings: an environment variable can only lower them, and prices, matching and links work as before. This replaces the
splits of 2026-11-19 and later. To change it, take fresh buy-click totals for all sites and change every site together.

## 2026-12-30 · Price charts: 1 and 7 days free, the full history is Premium (owner)

Bill: "for non-premium accounts, they can only see like a 1-day change and a 7-day change. Whereas for premium users, they get the full
price history data. So the site should default to a 7-day change", and a press on 30 days, 3 months or All should "show like, get premium now".

- Every chart opens on 7 days, for members too. 30D, 3M and All are shown with a small padlock; a press opens one quiet line in place with a
  link to `/premium?from=price_history`. It never opens by itself. A range the record cannot fill yet is not offered (3M needs more than 91
  recorded days), and a product with a week or less has nothing locked. Rules: `src/lib/history-access.ts`, `components/HistoryRanges.tsx`.
- Pages and the quick view's data are one CDN copy for everyone, so they carry only the last week and the number of recorded days. A member's
  browser asks for the rest from its own CDN-cached route. The lock is on the page, like the Gold tools: the record itself is no secret.
- **The paid ranges draw the shops' own prices only**, never eBay's or Amazon's: their terms do not let us sell their data.
- Market index charts, a member's own collection chart and guide texts are not changed.

## 2026-12-30 · The item page follows the quick view (owner)

"I want that structure for our item pages as well. Right now we have the best price on the item page. I don't like that ... We don't need to
have that there. Yeah, have the same format, please."

- Left: the photo and the name, TCGplayer's listings, the price alert. Right: eBay's live listings, the price history, then the price rows. A
  block with nothing in it is not drawn. A phone reads one column: product, eBay, TCGplayer, history, alert, rows.
- The best-price box and the jump links are gone. The one-line answer under the name stays (search and AI assistants quote it), with one link
  down to the price rows.
- The listings are the quick view's own blocks and data: no new call to eBay or TCGplayer, never a price row, a rank or "the cheapest".
- Unchanged: addresses, titles, the h1, JSON-LD, the order of the price rows.
- Here: no TCGplayer. eBay is the day's stored listing or a tagged search, tagged `item_ebay`. The box's paid alternative line, its "lowest in N days" tag and its buy buttons went with it.
- A price row on a phone gives the store its own line: the name, the stock chip and the button were squeezed into one.
- `tests/item-page-order.test.ts`.

## 2026-12-30 · Premium opens at once, a dashboard anyone can see, and a 7-day trial (owner)

"if I hover over it, it should have the drop down, yes, but if I click on it, it should take me to the page"; "Let's give people a 7-day trial ...
we can just say like $0 today"; "a premium dashboard that even non-premium users can see ... a really cool scroll animation"; "it just says my
watches. It doesn't have any details there."

- The header's Premium is a plain link to `/premium` for everyone. A mouse over it still shows the list; a visitor's Silver lines there open that
  feature on the dashboard, which says what it does and how to get it.
- `/premium` opens with the trial button, then every feature with its icon, then the scroll show (`components/plans/PremiumShow.tsx`): one feature
  at a time on a still stage, moved by opacity and transform (soft focus on a computer only), drawn plainly under reduced motion. Its figures are the shops' own prices.
- The trial is 7 days, card required, one per person, on Silver and Gold, given by RiftCompare's shared checkout, which also tells us when an
  account has had it. This replaces "no trials" (11 December).
- Locked controls lead straight to `/premium`. The signed-out alerts page says what alerts do, what is free and both ways in. One line about
  Premium follows a set alert (and the deals list, where there is one). No new pop-up.
- The collection is free, so it is no longer sold as a Premium feature. `tests/premium-open.test.ts`.

## 2026-12-30: Premium in the phone menu opens the page

The live check after the Premium release found that on sites whose phone header has no Premium link, pressing "Premium" in the phone menu
still only opened a list. The owner asked for the page ("if I click on it, it should take me to the page"), so the word is now a link to
`/premium` and only the arrow beside it opens the list (`PremiumMenuList`, `tests/premium-menu-phone.test.ts`).

## 2026-12-30: A free day of Premium for coming back (owner)

Bill: "we need a better loyalty system [...] there should be like a progress bar towards like 1 day of premium, and they can claim it".

- One slim row (`components/plans/DayBar.tsx`) shows the points toward a day of Premium, today's check-in and the claim: on the home page under the
  ads, on the account page and on the Premium pages. 28 points is a day (seven check-ins in a row), one a week at most. The rules live with
  the shared account service (TCGEmpire `lib/loyalty.ts`, DECISIONS.md same date); this site only draws them and keeps no balance.
- `DayBar.tsx` and `day-bar.css` are the same file on every site with accounts; only `day-bar-adapter.ts` differs. Change all of them.
- Nothing opens by itself and nothing is checked in without a press. The page is served with the signed-out row, and every state is as tall.
  The answer is kept in the browser for an hour, so it costs at most one request an hour and only for someone signed in. A dot on the
  account link says today's check-in is waiting.
- Points are never given for pressing an eBay, Amazon or TCGplayer link: Amazon's programme bans it and eBay has not approved it.
- `tests/day-bar.test.ts`.

## 2026-12-30 · No page spotlights the best price or the store that has it (owner)

"we should not have like an area saying like just specifically spotlighting the best price, like buy from, like cheapest at this site [...] It should be like
a non-biased price row where you have all the price rows, and we still just have eBay and TCG Play at the very top [...] I think it should be like global
standard."

- Gone everywhere: a box, sticky bar, button, tile line, answer sentence, FAQ answer, share text or link picture that names one store as the cheapest.
- In their place: "From $X · N stores" and a link to the price rows. On a phone the bar at the bottom says "See all prices" and goes to the rows.
- Kept: the rows themselves with the small Best price tag, paid rows on top, lists of deals on several products, carts and basket plans, price alerts.
- Expect fewer one-tap clicks to stores from the release date: the short cuts to one store are gone. It is not a fault.
- `tests/no-price-spotlight.test.ts`.

**Later the same day.** The compare pages' FAQ still named the store with the lowest price (`lib/compare-pages.ts`): it now gives the price and points to the
product's own page, where every store has a row.

## 2026-12-30 · The Premium page has one order (owner: "the scroll organisation is messy")

Every feature was told twice before the plans, and the plans started more than six screens down on a computer. The page is now, on every site:

- The offer with the price note; "What Premium does"; the four plans; "Not ready for a plan?" (the ways in without one); "Every feature, by plan" with the
  folded comparison under it; the questions. One heading each, one gap between them.
- The scroll show keeps the list of its features in view and changes only what is inside one still card. One feature leaves before the next arrives, and each
  takes about half a screen of scroll. A screen under 620px high, no scripts or reduced motion: plain cards one under the other.
- `PremiumShow.tsx` and `show.css` are the same files on every site (OP Compare's import differs). `tests/premium-open.test.ts` pins the order.

## 2026-12-31 · A fast scroll speeds the home page's scroll animations up and skips none (owner)

"if I scroll relatively or moderately fast then it skips a lot of the animations which sucks - it should just speed it up but not skip them".
Measured: even a steady 500 pixels a second showed step 1 and then nothing until the scroll rested, because a passing scroll was kept from
changing anything (2026-12-29) and then went straight to the last. That rule is gone.

- `components/home/use-moving-stage.ts` (the same file on every site): the steps follow the scroll one after another, up or down, none left out.
  When the scroll is quicker than they are, every animation on the stage runs quicker (its playback rate, at most 6 times, no step under 240 ms)
  and is back at its calm pace once it has caught up. A tap still goes straight there; reduced motion is unchanged.
- The stage stands still a little longer (56% of a screen for a step of the story, was 42; 44% for a board of moving prices where there is one,
  was 38), so that a quick scroll has room for all of them.
- The story's search results had been there before the search was typed (the CSS variable they wait for was out of their reach). They now arrive as
  it is typed, and the typing is a fifth quicker.
- Checked at 500 to 5,000 pixels a second, with thumb flicks on a slowed phone and with a wheel: every step shows up to about 1,500 a second and
  on repeated flicks. A single sweep of three or more screens a second can carry the stage off the screen before its last step.
  `tests/price-story.test.ts`.

## 2026-12-31 · Google reads a short list; every other engine keeps every page (owner: "less is more")

- Bill: "lets cut down on stuff to make our SEO better - less is more". We listed 596 addresses; Google showed two of them in 28 days, and in 90 days none
  of the 19 series pages and five of the 51 character pages.
- Google is asked to read the first 150 figures of the kept core (`GOOGLE_FIGURES`, `lib/index-tiers.ts`), every figure search already finds, the line
  pages, lists and guides. The other core figures, the series and the character pages say noindex to Google by name only.
- They stay live, linked and open to Bing and the others; IndexNow now sends the series and character pages too.
- The core keeps its order from day to day, so a page does not flip in and out. To undo: `GOOGLE_FIGURES = SITEMAP_FIGURES`, `HUBS_FOR_GOOGLE = true`.
  `tests/google-core.test.ts`.

## 2027-01-01: The region row is on the phone home page (owner)

Owner: "On mobile phone we should include the region switcher on the home page to pick a region".

- It replaces the phone rule that hid the row (26 November and 21 December, to cut clutter above the products): one line under the
  search, flag and code, every region in view, no second row and no sideways scroll.
- `globals.css` `region-strip` is the same block on every site; the header keeps its own region menu. Nothing changes at 640px and up.
  `tests/phone-region-row.test.ts`.

## 2027-01-01: 20% off the first year of Premium until 10 January (owner)

Owner: "lets give a new year discount for premium".

- 20% off the first 12 months of a new Silver or Gold plan, monthly or yearly, after the free trial. Silver US$4.79 a month or US$39.99 a
  year, Gold US$7.99 or US$63.99, then the normal price. Not Diamond, not passes, not a member's change of plan.
- It ends at midnight US Pacific after 10 January 2027 and switches itself off (`lib/premium-sale.ts`, the same file on every site). Pages
  are stored for hours, so the browser reads the clock (`components/plans/sale.tsx`).
- Why 20%: it brings back last year's yearly price without going under what members who joined before 1 January pay.
- RiftCompare's checkout takes it off for this site, so this must not go live before RiftCompare's. `tests/premium-sale.test.ts`.

## 2027-01-01: Silver's next price rise is 1 March 2027, and product pages say what Premium does (owner)

Owner: "lets get more people to pay for premium. Also the prices should have increased by now. Can we schedule the next price increase for
March 2027 please?" He set the month; the figures and the day are ours, and the 1 January rise (to US$5.99 / 49.99) did happen on time.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$6.99 a month or US$59.99 a year, and a Month Pass is US$7.99 (it must cost more
  than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- It happens by the clock, with no release that day: `lib/plans.ts` (the same file on every site). RiftCompare's checkout charges for this site by the same clock.
- The note about it shows from 1 to 28 February only. Two months of "going up soon" is noise, and January already has the New Year offer.
- Why so few paid: the plan page sells, but hardly anyone saw it (RiftCompare 42, MTG Compare 33, DexCompare 28 visitors in two weeks). Most
  visitors only see a product page, so one quiet line sits under its price rows (`PremiumLine at="item"`). Never above a price, no pop-up, gone
  for a member.
- `premium_press` in Vercel counts a press on any Premium link, with where it was. Google's count misses visitors who refuse its cookies.
- Read two weeks after it goes live: presses, visits to /premium, checkouts. No presses on the line, and it goes. `tests/premium-item-line.test.ts`.

## 2027-01-01: Hidden from Google no longer means hidden from Brave and Claude

Owner, 1 Jan: "we need to capture all of these AEO opportunities". A page held back from Google alone carried
`<meta name="googlebot" content="noindex, follow">`. Brave, one of the indexes Claude answers from, has no sitemap or IndexNow: it meets
pages through its own browser, and that code (`brave/web-discovery-project`) throws away a page when the letters "noindex" stand anywhere
in its `<head>`, without asking which engine they name. Read live the same day: seen on our other sites; this one builds the same tag.
The tag now says `none`, Google's documented short form of `noindex, nofollow`. Google's answer is the same, the page stays out; the only
difference is that it no longer follows that page's links, and the pages we want in Google are linked from the home page and the
sitemap. Not a header (`X-Robots-Tag: googlebot: noindex`): we could not confirm that Bing reads the name in it. Brave still has to meet
each page, so this opens the door and promises nothing. Undo: write `{ index: false, follow: true }` back.

## 2027-01-01: The March rise is 30%, and it is said now with what waiting costs (owner)

Owner: "we should make this price rise quite significant as well. We should make it like a 30% price rise. ... it's called cost of delay. So people are
more incentivized to pay for something now if there is a cost for the delay", and "maybe we should say like, we'll be increasing the price every 3 months,
every quarter". This replaces the figures and the February start in the entry above.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$7.79 a month or US$64.99 a year (30% more on both), and a Month Pass is US$8.99 (it must
  cost more than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- The note on the plan page shows from now until that day: today's price, the March price and day, and what waiting costs over a year (US$21.60 on the
  monthly plan). One quiet line, no countdown, no pop-up. Its figures are worked out from the prices (`RISE_HEADLINE`, `RISE_LINE`).
- It says the price for new members goes up every three months. That must stay true: the next rises are due 1 June, 1 September and 1 December 2027, and each
  is set before the one ahead of it happens. If a rise is ever skipped, take the sentence out the same day.

## 2027-01-02: The free day leads to a plan, and a padlock is one press from the free trial

Bill, 2 Jan 2027: "I like the retention idea ... check in to get like a day of premium. But we also want to try to get more people to pay for
premium because that's our stable source of income ... do everything in our power to, you know, get people to pay for premium."

- **A free day that ends somewhere.** While an earned day or a pass is on, the check-in row names its end and, once today's check-in is done,
  offers "Keep it" with the price after the free days, straight to checkout. When it is over one quiet link stays until the next one opens. The
  member's own Premium page has the same button at its top. Checkout already took these members, with the trial; no page had told them.
- **One press from a padlock.** The offer under a locked chart range starts the free trial itself (`plans/trial-start.tsx`), with "See plans"
  beside it. It used to open /premium, where the same button waited. An account that has had its free days is no longer told "7 days free" there.
- **Nothing more is given away.** The day still takes 28 points, one a week, never for a member on a plan. No pop-up, no email. Presses are
  counted as `nudge:free-day` and `gate:price-history`. `tests/keep-the-day.test.ts`.

## 2027-01-02: eBay and Amazon always open the price rows; one "View deal" button

Bill, 2 January 2027: "EVEN IF THERE ISNT A PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY
"CHECK ON XXX"", "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN", on all our sites. TCGplayer does not sell what this
site compares, so here it is eBay, then Amazon.

- Both rows are always drawn, each a tagged link; with no price the button says where it goes and no number is made up.
- eBay's calls are off here, so its row is a tagged search on every figure.
- One button, two colours, same words: `lib/buy-button.ts`, pinned by `tests/three-rows.test.ts`. Green is no claim of being cheapest: the small tags still say that.

## 2027-01-02: small region switches where prices are read

Bill: "there should be some more small areas that helps the users switch regions in our websites". The header and the home page had the switch; someone who
landed on a list, an item or a quick view had to scroll back up for it. `src/components/RegionLine.tsx` is one line, a flag and the region's name with the browser's own
menu behind it, and it now stands on lists, by the price rows, in the quick view and in the footer wherever one was missing. It is 4 files here.

- The choices are the site's own `ACTIVE_REGIONS`: a region added or closed changes every switch with no edit.
- It uses the header's own way of switching, so the pick is remembered and the page reprices or moves to the same page in that region.
- Never a pop-up, a banner or a heading, and no price is converted. 32px to the eye, 44px to a finger.

## 2027-01-02: Visitor counting starts when a person does something

Bill: "whats going on today? This is a huge issue can we fix please? I cant sustain this amount of cost"; "make sure you fix the other sites too". On 1 January a fleet of
robots running real Chrome opened some 200,000 TCG Prices card pages; each fired paid Vercel Web Analytics events, US$25 in a day. Of its sampled visits 73,000
loaded a page and 177 ever moved a mouse, scrolled, tapped or typed.

- `components/HumanAnalytics.tsx` and `lib/human-visit.ts` (the same files on every site) load Vercel's script only at the first real tap, key, scroll or mouse
  move. What came before (the page view, its source, test exposures) is held and sent then. A tab sends at most 300 events.
- Nobody is blocked and no link, tag, price or page waits for it. A person who leaves without touching anything is no longer counted, so visitor numbers step down
  on the day this goes live; buy clicks do not. Compare rates across that day with care.
- `tests/human-analytics.test.ts` fails a bare `<Analytics>`.

## 2027-01-02: the visitor counting fix went out at once

Owner, 2027-01-02: "make urgent releases just in case our other sites get flooded tomorrow". So the change that makes visitor counting
wait for a real person was released out of turn, with `[owner-now] [urgent] [deploy]`, instead of riding the next price release. That yes
covered this one release only.

## 2027-01-02: Vercel counts buy clicks only

Owner: "I only care about the buy-click events really. So can we remove all of the useless analytics across all of our websites so that it's only the
buy-click events that are showing through Versal analytics?" Vercel bills every page view and event, and buy clicks were under 2% of them.

- `lib/human-visit.ts` `KEEP_EVENTS` (`buy_click`, and `buy_product`, the same click with its product named) is the whole list. `guardCalls` stands in front
  of Vercel's `window.va`, so every other `track()` call is dropped in the browser and costs nothing; the calls themselves were left in the code.
  `COUNT_PAGE_VIEWS` is false: page views and visitors are no longer counted. Turning it on counts people who did something again.
- A server-side `track()` would skip that gate, so there is none (`tests/human-analytics.test.ts`).
- What stops: visitor and page view numbers, A/B test results (they need the "seen" event), visit steps, page speed, AI referrals, search words, ad views.

## 2027-01-02: Premium leads with the price lock

Owner: "Please make it clear that the prices are locked in for premium and it wont go up if you pay today when the prices go up"; "this is a big
selling point". The promise was the last clause of a small grey note.

- Under the plan page's main button there is now one plain box (`components/plans/PriceLock.tsx`): the lock first, then the March rise and what
  waiting costs. Each paid plan says its own price is locked in, and so do the padlock offers.
- It always names the normal price, never the New Year one: that 20% lasts a year, then the joined-at price applies.
- What is true in the billing: a running plan stays on the price it was bought at, monthly or yearly. Changing plan or billing, or cancelling and
  joining again, takes that day's price, and a pass is paid once and locks nothing. The page says so under "Will my price go up?".
- So never move a member's running plan to a dearer price: the page promises it. The dated box goes by the clock on 1 March 2027; the lock stays.
- `tests/price-lock.test.ts`.
