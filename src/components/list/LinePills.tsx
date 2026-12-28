import { MoreRow } from "@/components/MoreRow";
import Link from "next/link";
import { LINES, type LineKey } from "@/site";
import { LineArt } from "./LineArt";

/** Every line as a pill with its drawing; a plain link to its price list. `counts` keeps only the lines this page has, with how many. */
export function LinePills({ on, counts }: { on?: LineKey; counts?: { key: LineKey; n: number }[] }) {
  const lines = counts ? LINES.filter((l) => counts.some((c) => c.key === l.key)) : LINES;
  const row = (
    <nav aria-label="Figure lines" data-plain={counts ? undefined : ""} className="deck-row">
      {lines.map((l) => (
        <Link key={l.key} prefetch={false} href={`/${l.key}`} aria-current={on === l.key ? "page" : undefined} className="type-pill">
          <LineArt line={l.key} />
          {l.name}
          {counts && <small>{counts.find((c) => c.key === l.key)?.n}</small>}
        </Link>
      ))}
    </nav>
  );
  // A phone hides the plain row (its header has the lines).
  return counts ? <MoreRow>{row}</MoreRow> : row;
}

/** One quiet row of links under the pills (series, characters): one line of them, the rest behind "More". */
export function LinkRow({ title, label, items, all }: { title: string; label: string; items: { href: string; name: string; n?: number }[]; all?: { href: string; label: string } }) {
  if (!items.length) return null;
  return (
    <nav aria-label={title} className="link-row">
      <p aria-hidden="true">{label}</p>
      <MoreRow className="flex-1">
        <ul>
          {items.map((x) => (
            <li key={x.href}>
              <Link prefetch={false} href={x.href}>
                {x.name}
                {x.n ? <small> {x.n}</small> : null}
              </Link>
            </li>
          ))}
          {all && (
            <li>
              <Link prefetch={false} href={all.href}>
                {all.label} →
              </Link>
            </li>
          )}
        </ul>
      </MoreRow>
    </nav>
  );
}
