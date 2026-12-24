import Link from "next/link";
import { accountActor, accountCoach } from "@/lib/account-data";
import { ownStorefront } from "@/lib/storefront-store";
import { CoachStorefront } from "@/components/CoachStorefront";
import { AccountEmpty } from "@/components/AccountUI";
import { StorefrontActionButton } from "@/components/StorefrontForm";

export default async function PreviewPage() {
  const actor = await accountActor();
  const [{ profile, offers }, coach] = await Promise.all([ownStorefront(actor), accountCoach()]);
  if (!profile) return <AccountEmpty title="Create your profile first" href="/account/storefront" action="Edit my profile">Save your introduction to see your public profile preview.</AccountEmpty>;
  const canPublish = coach?.status === "approved" && !profile.published;
  return <>
    {canPublish && <div className="mx-auto mb-6 flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted px-6 py-4">
      <p className="text-sm text-muted-foreground">This draft is private. Publish it to make /coaching/with/{profile.slug} available to runners.</p>
      <div className="flex flex-wrap items-center gap-4">
        <StorefrontActionButton action="publication" fields={{ version: profile.version, published: true }}>Publish my profile</StorefrontActionButton>
        <Link href="/account/storefront#visibility" className="text-sm font-semibold underline underline-offset-4">Back to editing</Link>
      </div>
    </div>}
    {coach?.status === "pending" && !profile.published && <p className="mx-auto mb-6 max-w-6xl rounded-xl bg-muted px-6 py-4 text-sm text-muted-foreground">Publishing becomes available after your coach application is approved. You can keep editing this private draft.</p>}
    <CoachStorefront preview storefront={{ profile, offers: offers.filter((offer) => offer.kind && offer.inclusions) }} />
  </>;
}
