import Link from "next/link";
import { Prose } from "@/components/Prose";
import { storyBars, storyFigures, storyTimeline } from "@/lib/story";

const Story = ({ html }: { html: string }) => <div className="max-w-[68ch]" dangerouslySetInnerHTML={{ __html: html }} />;
const fig = (slug: string, name: string) => `<a href="/figure/${slug}">${name}</a>`;

/** Pre-order or wait: every Nendoroid a US store would take an order for on 28 December 2026. Dated counts from that day's
 *  figures.json, written out so the argument cannot drift away from its numbers; today's prices are on the pages it links to. */
export function PreorderBody() {
  return (
    <>
      <Prose>
        <p>
          Pre-order a Nendoroid when you&rsquo;re sure you want it, but don&rsquo;t do it because you expect the price to climb. At US stores an old Nendoroid costs about the
          same as a new one. What changes with time is how many you can still find.
        </p>
        <p>
          We looked at the cheapest price of all 1,633 Nendoroids that US stores would take an order for on 28 December 2026, and sorted them by the number on the box. A low
          number means an early release.
        </p>
      </Prose>
      <Story
        html={storyFigures([
          { show: "$51.60", label: "typical price of a Nendoroid numbered under 1000" },
          { show: "$47.46", label: "typical price of one numbered 3000 or higher" },
          { show: "1,633", label: "Nendoroids compared at US stores" },
        ])}
      />
      <Prose>
        <h2>Do Nendoroids go up in price after release?</h2>
        <p>
          Not at stores, in the typical case. The bars below are the middle price in each group, and the four are within about $5 of each other. It holds in the UK, where
          Nendoroids from the 1000s were £49.95 and those from the 3000s £52.95, and in Australia, where both were about A$105.
        </p>
      </Prose>
      <Story
        html={storyBars("Typical cheapest US store price by Nendoroid number, 28 December 2026", [
          { label: "Under 1000", value: 51.6, show: "$51.60", note: "208 figures" },
          { label: "1000 to 1999", value: 49.12, show: "$49.12", note: "482 figures" },
          { label: "2000 to 2999", value: 51.99, show: "$51.99", note: "747 figures" },
          { label: "3000 and up", value: 47.46, show: "$47.46", note: "196 figures, many still on pre-order" },
        ], 60)}
      />
      <Prose>
        <p>
          This only counts figures a store still sells. A Nendoroid that has sold out everywhere is in the hands of resellers, and those prices aren&rsquo;t in our data. Some
          older ones cost more at stores too. On the same day the cheapest <Link prefetch={false} href="/figure/nendoroid-armin-arlert-attack-on-titan-435">Armin Arlert (435)</Link> in stock was $99.
        </p>

        <h2>What do you risk by waiting?</h2>
        <p>
          Not finding it. Good Smile Company numbers Nendoroids in order, so you can count how many of each 500 are still around. For numbers 2500 to 2999, US stores had 424. For
          numbers 1000 to 1499 they had 136, and for the first 499 numbers just 73.
        </p>
      </Prose>
      <Story
        html={storyBars("Nendoroid numbers listed in stock at US stores, out of each 500", [
          { label: "2500 to 2999", value: 424, show: "424" },
          { label: "2000 to 2499", value: 277, show: "277" },
          { label: "1500 to 1999", value: 302, show: "302" },
          { label: "1000 to 1499", value: 136, show: "136" },
          { label: "500 to 999", value: 120, show: "120" },
          { label: "1 to 499", value: 73, show: "73" },
        ], 500)}
      />
      <Prose>
        <p>
          Our count is on the low side, because we only list a figure once two stores in one country sell it. The pattern is still clear. You have a good chance with anything
          numbered 1500 or higher, and a poor one below that unless the figure has been re-released.
        </p>

        <h2>Is the pre-order price a good price?</h2>
        <p>
          It&rsquo;s a normal one. The typical Nendoroid on pre-order in the US was $52.90, and the typical one in stock was $51.20. Choosing the right store matters far more. When
          three or more US stores had the same Nendoroid in stock, the dearest usually asked 1.7 times the cheapest.
        </p>
      </Prose>
      <Story
        html={storyBars("Same figure, same day: cheapest US store against the dearest", [
          { label: fig("nendoroid-ranma-female-ranma-1-2-2691", "Ranma (Female), 2691"), value: 24.69, show: "$24.69", before: 79, beforeShow: "$79.00 at the dearest" },
          { label: fig("nendoroid-spy-x-family-loid-forger-1901", "Loid Forger, 1901"), value: 28.13, show: "$28.13", before: 84.99, beforeShow: "$84.99 at the dearest" },
          { label: fig("nendoroid-felt-re-zero-starting-life-in-another-world-1706", "Felt, 1706"), value: 29.1, show: "$29.10", before: 79, beforeShow: "$79.00 at the dearest" },
          { label: fig("nendoroid-no-1636-kakashi-hatake-anbu-black-ops-ver-1636", "Kakashi Hatake: Anbu Black Ops Ver., 1636"), value: 42.99, show: "$42.99", before: 128.04, beforeShow: "$128.04 at the dearest" },
        ])}
      />
      <Prose>
        <h2>Which 2027 Nendoroids can you pre-order now?</h2>
        <p>
          Nendoroid turned 20 in 2026, and Good Smile Company showed 58 new releases for it in early December. Seven opened for pre-order straight away. Its Japanese announcement
          closes those orders on 13 January 2027. Stores elsewhere set their own cut-off, so check the store&rsquo;s page.
        </p>
      </Prose>
      <Story
        html={storyTimeline([
          { when: "13 January 2027", title: "Pre-orders close in Japan", text: "For all seven of the first releases from the December show." },
          { when: "May 2027", title: "Snow Miku Color", text: "A blind-box Nendoroid Surprise set, ¥1,800 a box in Japan." },
          { when: "June 2027", title: `${fig("nendoroid-kagamine-rin-nt-3221", "Kagamine Rin NT")} and ${fig("nendoroid-kagamine-len-nt-3222", "Len NT")}`, text: "¥7,800 each in Japan." },
          { when: "June 2027", title: "Sakura Kinomoto 2.0 and the Persona 3 Reload protagonist", text: "¥8,000 and ¥6,800." },
          { when: "June 2027", title: fig("nendoroid-trickcal-chibi-go-spikyparo-3218", "Petite Speaki"), text: "¥6,800, from Trickcal: Chibi Go." },
          { when: "July 2027", title: fig("nendoroid-jujutsu-kaisen-naoya-zenin-3208", "Naoya Zen&#39;in"), text: "¥7,200, from Jujutsu Kaisen." },
          { when: "Not dated yet", title: "The other 51", text: "Still in development, with prices and months to follow.", soon: true },
        ])}
      />
      <Prose>
        <p>
          The dates and yen prices come from Good Smile Company&rsquo;s{" "}
          <a href="https://www.gamespark.jp/release/prtimes/20261203/333247.html" rel="nofollow noopener" target="_blank">3 December announcement</a> (in Japanese) and{" "}
          <a href="https://essential-japan.com/news/good-smile-company-celebrates-nendoroids-20th-anniversary-with-58-new-figure-announcements/" rel="nofollow noopener" target="_blank">Essential Japan&rsquo;s report</a>.
          Figure release months do slip, so don&rsquo;t count on one for a birthday.
        </p>
        <p>
          Take care with a store that says a figure like these is in stock. On 28 December some US stores already did, months before release. If the release month is still ahead, treat
          the order as a pre-order.
        </p>

        <h2>What we&rsquo;d do</h2>
        <ul>
          <li><b>A character you love:</b> pre-order it, at the cheapest store you trust. You pay about the same as you would later, and you don&rsquo;t have to hunt for it.</li>
          <li><b>One you only quite like:</b> wait. The typical price didn&rsquo;t rise with age, and there will probably still be one on a shelf in a year.</li>
          <li><b>Anything numbered under 1500 that you see at a normal price:</b> buy it. Few are left.</li>
          <li><b>A price far below every store:</b> read <Link prefetch={false} href="/blog/how-to-spot-bootleg-nendoroids">how to spot a bootleg Nendoroid</Link> first.</li>
        </ul>

        <h2>Can you cancel a Nendoroid pre-order?</h2>
        <p>
          It depends on the store. Some charge you when you order and some when the figure ships, and many won&rsquo;t cancel once their own order to the maker is in. Read the
          pre-order terms before you pay, above all when the release is six months away.
        </p>

        <h2>Do sold-out Nendoroids come back?</h2>
        <p>
          Popular ones often do. A re-release keeps its original number, and on 28 December US stores were taking pre-orders on 21 Nendoroids numbered under 1500. The{" "}
          <Link prefetch={false} href="/preorders">pre-orders page</Link> lists the ones open today, and a price alert on the figure&rsquo;s page tells you when a store has it for less.
        </p>
      </Prose>
    </>
  );
}
