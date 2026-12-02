import type { Metadata } from "next";
import { CompareLanding } from "@/components/CompareLanding";
import { compareMetadata, loadComparePage } from "@/lib/compare-pages";

export function generateMetadata(): Metadata {
  const { title, description } = compareMetadata("compare-funko-pop-prices");
  return { title, description, alternates: { canonical: "/compare-funko-pop-prices" } };
}

export default function CompareFunkoPopPrices() {
  return <CompareLanding page={loadComparePage("compare-funko-pop-prices")} />;
}
