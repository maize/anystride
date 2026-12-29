import type { Metadata } from "next";
import { servicePrice } from "@/components/CoachStorefront";
import { CreatorExampleStorefront } from "@/components/CreatorExampleStorefront";
import { creatorExample } from "@/lib/creator-example";

export const metadata: Metadata = {
  title: "Example running creator storefront",
  description: "A fictional example of a creator storefront with training programs and a coaching review. Purchases are disabled.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/for-creators/example" },
};

export default function CreatorExamplePage() {
  return <CreatorExampleStorefront storefront={creatorExample} formatPrice={servicePrice} />;
}
