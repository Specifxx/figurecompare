"use client";
// A list page's figures with one bar over them: find by name, in stock, pre-order, wide price gap, order, pictures or a price list.
// The server's HTML is the finished list (every card a plain link); the bar only narrows it. On a line's pages the first touch of the bar
// fetches that line's whole list for the visitor's region (one static file, app/line-faces), so it looks through every page, not just this one.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { LineKey, RegionCode } from "@/site";
import { FigureFace, type FaceRegion, type FaceView } from "../FigureFace";
import { useRegion } from "../RegionPicker";
import { norm } from "../SearchBox";
import { WallView } from "./WallView";

type Show = "all" | "in" | "pre" | "gap";
type Sort = "page" | "low" | "high" | "gap" | "stores";
const SHOW: { key: Show; label: string }[] = [
  { key: "all", label: "All" },
  { key: "in", label: "In stock" },
  { key: "pre", label: "Pre-order" },
  { key: "gap", label: "Save 10% or more" },
];
const STEP = 48;

const fits = (r: FaceRegion | undefined, show: Show) =>
  show === "all" || (r?.best != null && (show === "in" ? !r.pre : show === "pre" ? !!r.pre : (r.save ?? 0) >= 0.1));

export function FigureWall({ faces, region, line, total, only, order = "Most wanted", pages }: {
  faces: FaceView[];
  /** The list is this region's own (preorders, deals); without it every region's prices are in the cards. */
  region?: RegionCode;
  /** One page of this line: the bar searches the whole line. */
  line?: LineKey;
  /** How many the whole list has, when this is one page of it. */
  total?: number;
  /** Every figure here is already this (a pre-order page needs no "Pre-order" button). */
  only?: "pre" | "gap";
  /** What the list's own order is called. */
  order?: string;
  /** The page links, shown while the bar is untouched. */
  pages?: ReactNode;
}) {
  const mine = useRegion();
  const at = region ?? mine;
  const [q, setQ] = useState("");
  const [show, setShow] = useState<Show>("all");
  const [sort, setSort] = useState<Sort>("page");
  const [count, setCount] = useState(STEP);
  const [whole, setWhole] = useState<{ at: RegionCode; faces: FaceView[] } | null>(null);
  const touched = q.trim() !== "" || show !== "all" || sort !== "page";

  useEffect(() => {
    if (!line || !touched || whole?.at === at) return;
    let gone = false;
    fetch(`/line-faces/${line}/${at.toLowerCase()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((list: FaceView[] | null) => list && !gone && setWhole({ at, faces: list }))
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [line, touched, whole, at]);
  useEffect(() => setCount(STEP), [q, show, sort]);

  const list = useMemo(() => {
    if (!touched) return faces;
    const words = norm(q).split(" ").filter(Boolean);
    const here = (f: FaceView) => f.regions.find((r) => r.code === at);
    const found = (whole?.at === at ? whole.faces : faces).filter((f) => fits(here(f), show) && words.every((w) => norm(`${f.name} ${f.number ?? ""}`).includes(w)));
    if (sort === "page") return found;
    const by = (f: FaceView) => {
      const r = here(f);
      return sort === "gap" ? -(r?.save ?? 0) : sort === "stores" ? -(r?.n ?? 0) : r?.best == null ? Infinity : sort === "low" ? r.best : -r.best;
    };
    return found.sort((a, b) => (by(a) === by(b) ? 0 : by(a) < by(b) ? -1 : 1));
  }, [faces, whole, touched, q, show, sort, at]);

  const seen = list.slice(0, count);
  const n = touched ? list.length : (total ?? faces.length);
  return (
    <>
      <div className="deck-bar">
        <label className="deck-search">
          <svg aria-hidden viewBox="0 0 24 24"><path d="M11 4.500a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM16 16l4 4" /></svg>
          <span className="sr-only">Find a figure in this list</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find in this list" autoComplete="off" />
        </label>
        <div role="group" aria-label="Show" className="deck-steps">
          {SHOW.filter((s) => !only || (s.key !== only && (only === "gap" || s.key !== "in"))).map((s) => (
            <button key={s.key} type="button" aria-pressed={show === s.key} onClick={() => setShow(s.key)} className="deck-price">
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="deck-status">
        <p aria-live="polite">
          <b>{n.toLocaleString("en-US")}</b> figure{n === 1 ? "" : "s"}
        </p>
        <div>
          <select aria-label="Order" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="deck-sort">
            <option value="page">{order}</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
            {only !== "gap" && <option value="gap">Widest price gap</option>}
            <option value="stores">Most stores</option>
          </select>
          <WallView />
        </div>
      </div>
      {list.length ? (
        <div className="fig-wall">
          {seen.map((f) => (
            <FigureFace key={f.slug} {...f} />
          ))}
        </div>
      ) : (
        <p className="deck-none">
          Nothing here matches.{" "}
          <button type="button" onClick={() => { setQ(""); setShow("all"); setSort("page"); }}>
            Show every figure
          </button>
        </p>
      )}
      {list.length > count && (
        <p className="deck-more">
          <button type="button" onClick={() => setCount(count + STEP)}>
            Show {Math.min(STEP, list.length - count)} more of {(list.length - count).toLocaleString("en-US")}
          </button>
        </p>
      )}
      {!touched && pages}
    </>
  );
}
