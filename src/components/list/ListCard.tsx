import Link from "next/link";
import type { Figure } from "@/lib/types";
import { FigureImage } from "../FigureImage";

/** A series or a character by its most-stocked figure's photo. */
export function ListCard({ href, name, sub, figures }: { href: string; name: string; sub: string; figures: Figure[] }) {
  const f = figures.find((x) => x.img) ?? figures[0];
  return (
    <Link prefetch={false} href={href} data-k={f?.line} className="line-card">
      <div>{f && <FigureImage src={f.img} alt="" line={f.line} className="fig-img" />}</div>
      <span className="line-words">
        <b>{name}</b>
        <span>{sub}</span>
      </span>
    </Link>
  );
}
