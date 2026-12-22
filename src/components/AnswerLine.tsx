import { REGIONS, type RegionCode } from "@/site";

/** One sentence a region (lib/answer-lines.ts): every region's is in the HTML and CSS shows the visitor's, like every price here. */
export function AnswerLine({ say }: { say: (region: RegionCode) => string | null }) {
  return (
    <>
      {REGIONS.map((r) => {
        const line = say(r.code);
        return line && <span key={r.code} data-answer="" className={`rp rp-inline rp-${r.code}`}>{line} </span>;
      })}
    </>
  );
}
