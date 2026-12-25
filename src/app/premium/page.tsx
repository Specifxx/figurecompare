import type { Metadata } from "next";
import { SITE } from "@/site";
import { SitePlans } from "@/components/premium/SitePlans";
import { planPhotos } from "@/lib/plan-photos";
import { PREMIUM_PRICE_LINE } from "@/lib/premium-member";

// Premium (owner, 2026-12-25: Bronze, Silver, Gold and Diamond, one page of plans; DECISIONS.md). Static; the browser asks the shared
// account service who is signed in. Every price, the cheapest row and the deals stay free. Only what really ships is listed
// (lib/plan-config.ts).
const DESCRIPTION = `Premium for ${SITE.name}: 200 price alerts, a watch list, and Gold tools that show what is selling out. ${PREMIUM_PRICE_LINE}.`;
export const metadata: Metadata = {
  title: "Premium: Silver, Gold and Diamond plans",
  description: DESCRIPTION,
  alternates: { canonical: "/premium" },
};

export default function PremiumPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-4 sm:pt-6">
      <SitePlans photos={planPhotos()} />
      <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-soft">
        Free for everyone: price alerts and back-in-stock emails. Premium does not change which stores are shown or in what order. Questions?{" "}
        <a href={`mailto:${SITE.email}`} className="underline">{SITE.email}</a>
      </p>
    </div>
  );
}
