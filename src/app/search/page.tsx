import type { Metadata } from "next";
import { SearchBox } from "@/components/SearchBox";
import { PageHead } from "@/components/Section";
import { EbayStrip, SITE_QUERIES } from "@/components/EbayStrip";

export const metadata: Metadata = {
  title: "Search figures",
  robots: { index: false, follow: true },
  alternates: { canonical: "/search" },
};

export default function Search() {
  return (
    <div className="mx-auto max-w-2xl px-4">
      <PageHead emoji="🔍" title="Search figures" sub="Type a character, a series, a Labubu or Funko Pop name, a Nendoroid or figma number, or a barcode." />
      <SearchBox big autoFocus full />
      <EbayStrip className="mt-10" placement="search" queries={SITE_QUERIES} />
    </div>
  );
}
