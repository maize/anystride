import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountActor } from "@/lib/account-data";
import { AccountHeading } from "@/components/AccountUI";
import { CreatorPilot } from "@/components/CreatorPilot";
import type { Offer } from "@/lib/creator-pilot";
import { marketplaceTransaction } from "@/lib/marketplace-store";
import { storefrontPaymentMode } from "@/lib/storefront-payments";

export const metadata: Metadata = {
  title: "Founding creator pilot", robots: { index: false, follow: false }, referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function CreatorPilotPage() {
  if (process.env.ANYSTRIDE_CREATOR_PILOT !== "1") notFound();
  const actor = await accountActor();
  if (!actor.admin) notFound();

  const live = storefrontPaymentMode() === "live";
  let offers: Offer[] = [];
  try {
    // Read only public offer fields. Seller payout readiness is separately confirmed
    // by the coach in the existing storefront workspace before promotion.
    if (live) offers = await marketplaceTransaction(async db => (await db.query<Offer>(`
      SELECT p.slug, c.name, s.id::text AS service, s.title, s.amount, s.currency
      FROM marketplace_storefronts p
      JOIN marketplace_coaches c ON c.user_id = p.coach_id
      JOIN marketplace_services s ON s.coach_id = p.coach_id
      JOIN marketplace_storefront_offers o ON o.service_id = s.id
      WHERE p.published AND c.status = 'approved' AND s.status = 'approved'
        AND s.deleted_at IS NULL AND o.available
      ORDER BY c.name, s.title, s.id`)).rows);
  } catch {
    return <><AccountHeading title="Founding creator pilot">Could not load published offers. Try again shortly.</AccountHeading>
      <Link href="/account/review">Back to admin reviews</Link></>;
  }
  return <>
    <Link href="/account/review" className="action-link mb-6">← Admin reviews</Link>
    <AccountHeading title="Founding creator pilot">Follow ten invited creators from their first offer to their first sale in 30 days.</AccountHeading>
    {!live && <p role="status" className="mb-4">Live payments are not configured. Promotion links are disabled.</p>}
    {live && !offers.length && <p role="status" className="mb-4">No published storefront has an approved, available offer yet.</p>}
    <CreatorPilot offers={offers} />
  </>;
}
