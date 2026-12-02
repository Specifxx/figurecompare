import type { Metadata } from "next";
import { CompareLanding } from "@/components/CompareLanding";
import { compareMetadata, loadComparePage } from "@/lib/compare-pages";

export function generateMetadata(): Metadata {
  const { title, description } = compareMetadata("compare-labubu-prices");
  return { title, description, alternates: { canonical: "/compare-labubu-prices" } };
}

export default function CompareLabubuPrices() {
  return <CompareLanding page={loadComparePage("compare-labubu-prices")} />;
}
