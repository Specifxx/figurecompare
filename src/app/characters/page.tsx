import type { Metadata } from "next";
import Link from "next/link";
import { EbayStrip, lineQueries } from "@/components/EbayStrip";
import { LinePills } from "@/components/list/LinePills";
import { ListCard } from "@/components/list/ListCard";
import { PageHead } from "@/components/Section";
import { fanOf } from "@/lib/line-list";
import { figuresOfCharacter, liveCharacters } from "@/lib/characters";

export const metadata: Metadata = {
  title: "Anime figures by character: Nendoroid, figma & POP UP PARADE prices",
  description: "Find every figure of your favourite character: Hatsune Miku, Frieren, Gojo, Rem, Anya, Makima and more, priced across real figure stores.",
  alternates: { canonical: "/characters" },
};

export default function CharactersIndex() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <PageHead region
        fan={fanOf(liveCharacters().flatMap((c) => figuresOfCharacter(c.slug).slice(0, 1)))}
        title="Figures by character"
        sub={
          <p>
            Every character with three or more Nendoroid, figma and POP UP PARADE figures to compare, most figures first. Or browse{" "}
            <Link prefetch={false} href="/series" className="font-medium text-ink underline underline-offset-4">
              by series
            </Link>
            .
          </p>
        }
      />
      <LinePills />
      <div className="line-up mb-12">
        {liveCharacters().map((c) => (
          <ListCard key={c.slug} href={`/character/${c.slug}`} name={c.name} sub={`${figuresOfCharacter(c.slug).length} figures`} figures={figuresOfCharacter(c.slug)} />
        ))}
      </div>
      <EbayStrip className="mb-10" placement="characters_index" queries={lineQueries("Nendoroid")} />
    </div>
  );
}
