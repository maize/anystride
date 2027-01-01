# Founding creator pilot

The [admin-only workspace](https://anystride.com/account/review/creator-pilot) and the link from admin reviews are enabled by default in Vercel production. Sign in with an existing marketplace admin account, then reopen the link if sign-in returns you to the account page. To disable both, set `ANYSTRIDE_CREATOR_PILOT=0` and redeploy. Remove the override and redeploy to restore the production default. Previews and local environments require an explicit `1`. The pilot adds no migration, payment flow, scheduled job or public tracking.

## Run one cohort

1. The operator sets one UTC start date. Use C01–C10 for ten distinct eligible creators. Keep the invitation list in its existing private system. Count each permissioned invitation once, including people who never respond. Record later nonresponse without replacing a slot. Check audience fit, an original offer and the ability to deliver. A creator working with a coach needs one distinct approved storefront for this pilot.
2. Use the existing coach application and service review. Have the coach preview and publish their profile, confirm the actual price, inclusions, delivery and cancellation terms, and verify payouts in their storefront workspace. Manually deliver the package or consultation as agreed.
3. Select the chosen offer. The server lists only published storefronts with an approved coach and an approved, available service. The operator separately confirms current live payout readiness and the launch date. The workspace shows elapsed UTC days from invitation to launch. The link contains only the public storefront slug and fixed campaign tags. Share it with permission, then record when the creator actually promoted it. A copy or preview never counts as promotion.
4. Reconcile each launched offer using its own seller's authorized live ledger. Count each distinct paid order once, from launch through UTC day 30 inclusive. Check both creation and payment timestamps, exclude test or self orders, pending, fully refunded, reversed and disputed charges. A partially refunded payment counts once only if positive value remains. Recheck late reversals. Seller outcomes and voluntary promotion are separate measures. The link cannot establish which sale followed a particular click.
5. Count distinct buyers per offer and how many completed the promised first step within seven days of their first qualifying purchase. Enter one founder coordination time in minutes per net order, excluding coach delivery. Leave unknown values blank. Review actual net contribution separately in the accounting system, by currency. The 10% platform fee includes processing and does not establish profit.

## Read the results

The primary measure is invited creators earning at least one net-confirmed order divided by ten eligible invitations. Read after 30 full UTC days. Repeat with another cohort if three sellers have sold, at least three creators have promoted, median founder coordination is below ten minutes per order and no material issues remain. The stretch goal requires 30 orders and 70% activation across buyer–offer pairs after the final seven-day window. Insufficient evidence keeps results provisional. There is no randomized control or power calculation.

## Privacy and recovery

Work is held in the open tab. Use a private JSON backup before leaving or refreshing. Export only to a private location outside Git. The file contains slot IDs, public storefront and offer references, milestone dates, checkboxes and aggregate observations. Keep contact details, buyer identifiers, raw transactions and credentials out of it. Restore on the same admin route. An unavailable offer cannot generate a new promotion link. Check changed offers and the original authorization before resuming. Delete private backups when no longer needed under the project retention rules.

## Checks

Run `npm test`, `npm run lint`, `npx tsc --noEmit` and `npm run build`. In a controlled environment, check disabled, logged-out and nonadmin access, empty and unavailable catalogs, mobile layout, keyboard entry, export and restore, and the existing sandbox payment flow. Do not use production charges to test this pilot.
