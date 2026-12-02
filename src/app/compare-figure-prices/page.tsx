import type { Metadata } from "next";
import { CompareLanding } from "@/components/CompareLanding";
import { compareMetadata, loadComparePage } from "@/lib/compare-pages";

export function generateMetadata(): Metadata {
  const { title, description } = compareMetadata("compare-figure-prices");
  return { title, description, alternates: { canonical: "/compare-figure-prices" } };
}

export default function CompareFigurePrices() {
  return <CompareLanding page={loadComparePage("compare-figure-prices")} />;
}
