import type { Metadata } from "next";
import { CompareLanding } from "@/components/CompareLanding";
import { compareMetadata, loadComparePage } from "@/lib/compare-pages";

export function generateMetadata(): Metadata {
  const { title, description } = compareMetadata("compare-pop-mart-prices");
  return { title, description, alternates: { canonical: "/compare-pop-mart-prices" } };
}

export default function ComparePopMartPrices() {
  return <CompareLanding page={loadComparePage("compare-pop-mart-prices")} />;
}
