"use client";

import { MemberPlans } from "@/components/plans/MemberPlans";
import { useRegion } from "@/components/RegionPicker";

/** /premium on this site: the shared plan page, for the visitor's own region. */
export function SitePlans({ photos }: { photos: { src: string; name: string }[] }) {
  return <MemberPlans photos={photos} region={useRegion()} views={[{ href: "/watches", label: "My watch list" }]} />;
}
