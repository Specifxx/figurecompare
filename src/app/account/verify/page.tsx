import type { Metadata } from "next";
import { PageHead } from "@/components/Section";
import { VerifyLink } from "@/components/Premium";

export const metadata: Metadata = { title: "Signing you in", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4">
      <PageHead title="Signing you in" />
      <VerifyLink />
    </div>
  );
}
