import type { Metadata } from "next";
import { PageHead } from "@/components/Section";
import { AccountPanel } from "@/components/Premium";

export const metadata: Metadata = { title: "Premium", robots: { index: false, follow: true }, alternates: { canonical: "/premium" } };

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4">
      <PageHead title="Premium" />
      <AccountPanel />
    </div>
  );
}
