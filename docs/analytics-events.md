# Analytics events

Google Analytics 4 is loaded on public pages, and on the service checkout page `/account/checkout/[serviceId]`, with measurement id `G-QHBHKRHCZJ` (property `539727341`). It is not loaded on sign-in, sign-up, the logged-in coach or athlete workspace, order pages, or `/coaching/payment-return`. The order page shows the signed-in email and, after payment, a contact email, so the tag stays off there. Signup, storefront and purchase events from pages without the tag are sent as single hits, with the same Do Not Track and Global Privacy Control checks as the public tag. Nothing in this list includes an email, name, user id, message, training detail or Strava field.

Events are sent only on `anystride.com` and `www.anystride.com`, and only in production. Preview and local hosts are ignored. PostHog, when configured, receives the same product events on public pages only. It does not receive `page_view`, `scroll_depth` or `engaged_time`.

## Automated browser filter

From 1 January 2027, client analytics skip a browser when `navigator.webdriver` is `true`, or when the user agent matches Internet Explorer (`MSIE ` or `Trident/`) or Camino (`Camino/`). Generic tokens such as Safari or Mozilla are not matched. The check runs only in the browser. Server rendering does not read `navigator`.

When the filter matches, the Google tag is not loaded, GA4 and PostHog events are not sent, and Vercel Analytics and Speed Insights drop events in `beforeSend`. Homepage CTA assignment still uses the same cookie and local storage rules.

Readings that span the 1 January 2027 deploy date should account for this filter. Session and event counts after that date exclude those automated browsers. Compare like-for-like windows, or treat 1 January 2027 as a break in the series.

`sign_up` and `purchase` are deduped in the browser. Reloading the success page does not send them again.

## Sign-up and login

The live account form is one email field. `/account/sign-up` redirects to `/account/sign-in`, which shows the email form directly. Coach entry is `/coaching/apply`. Both call Supabase magic-link sign-in with account creation enabled, so the form cannot tell a new address from a returning one. `sign_up` and `login` are chosen only after `/account/callback` completes the email link, either by exchanging a PKCE `code` or by verifying a `token_hash`.

Requesting a link sets a one-day HttpOnly cookie, `anystride_as`, with no email or account id. The callback refreshes the Auth user, then classifies the session. A signup is a just-completed sign-in whose email confirmation and sign-in timestamps fall within two minutes of each other, for an account created within the last seven days and confirmed in the last 15 minutes. A same-browser start cookie (`anystride_as=1`) also marks a signup when the account was created within the last day, which covers auto-confirm projects where confirmation is stamped at account creation. Every other confirmed callback is a login. The callback sets a five-minute cookie, `anystride_ae`, containing only `sign_up` or `login`, an entry (`coach`, `runner`, `checkout` or `invite`) and a random nonce. The next page sends the event once and then deletes the cookie.

| Event | When it fires | Params |
| --- | --- | --- |
| `sign_up_start` | First focus or submit of the email field | `method` = `email`, `entry` |
| `sign_up_abandon` | The field was used and the link request did not succeed before the page closed or the route changed | `method`, `entry`, `step_name` = `email`, `step_number` = `1`, `last_field` = `email` |
| `sign_up` | Callback classified a new confirmed account | `method` = `email`, `entry` |
| `login` | Callback classified a returning confirmed account | `method` = `email`, `entry` |

`entry` is the validated return path: `coach` for `/account/services` or `/account/coach`, `checkout` for a service checkout, `invite` for `/account/athletes`, otherwise `runner`. Guide CTAs that send a visitor to `/account/sign-up?next=/plans/<slug>` keep `entry` = `runner`. A `guide` entry is not added: `entry` is classified from the return path after sign-in, and the auth cookie only accepts the four values above.

## Coach storefront

The storefront editor is `/account/storefront`, for a pending or approved coach. It is one page, not a wizard. The checklist steps that exist in the product are the profile, a service offer, and Stripe payout onboarding. Publishing is a separate action and only appears after approval. Saving a private profile stays on the editor. The preview page also offers Publish my profile for an approved unpublished draft.

| Event | When it fires | Params |
| --- | --- | --- |
| `coach_storefront_start` | The editor is opened. Once per browser session | none |
| `coach_storefront_step` | A profile or service form is saved, or Stripe payout onboarding is opened | `step_name`, `step_number` |
| `coach_storefront_abandon` | A profile or service form was focused and left before a successful save | `step_name`, `step_number`, `last_field` |
| `coach_storefront_publish` | “Publish my profile” succeeds. Taking a profile offline does not fire it | none |

Step names and numbers:

| `step_name` | `step_number` | What happened |
| --- | --- | --- |
| `profile` | 1 | Profile saved |
| `service` | 2 | Service offer saved and sent for review |
| `payouts` | 3 | Stripe payout onboarding opened |

`last_field` is the field name only (`slug`, `headline`, `location`, `approach`, `title`, `price`, and the other storefront inputs). The value is never sent. Payout completion inside Stripe is not visible to the site, so step 3 is the handoff, not a confirmed connected account.

## Service purchase

Paid purchases are one-time coaching packages and consultations on a published storefront. The public offer is `/coaching/with/[slug]`. Its buy button opens `/account/checkout/[serviceId]`, then Stripe Checkout. Payment is confirmed only when the order status is `paid` or `partially_refunded` on `/account/orders/[orderId]`. The return URL alone does not confirm payment.

These events fire for live payments only. Test mode, unavailable offers, a coach viewing their own offers, and the separate sandbox workspace checkout are omitted so they are not counted as revenue.

| Event | When it fires | Params |
| --- | --- | --- |
| `view_item` | A signed-out or signed-in buyer opens a public coach page that shows a live, available offer that is not their own, or opens that checkout URL directly. Once per item per session | `currency`, `value`, `items` |
| `begin_checkout` | Stripe Checkout is opened from the checkout page. Once per order id per session. Sent with a beacon so the redirect to Stripe does not drop it | `currency`, `value`, `transaction_id`, `items` |
| `checkout_abandon` | A signed-in buyer leaves the checkout page without opening Stripe | `currency`, `value`, `items`, `step_name` = `offer`, `step_number` = `1` |
| `purchase` | The buyer opens an order whose server status is paid or partially refunded. Once per order, including later visits. Sent as a direct hit because the order page does not load the tag | `currency`, `value`, `transaction_id`, `items` |

`value` is the original service price in major currency units (USD, EUR or GBP), from 1 to 1,000. A partial refund still reports the original total. `transaction_id` is the order id. Each `items` entry is `{ item_id, item_category, price, quantity }`. `item_id` is the service id. `item_category` is `package` or `consultation`. Titles, coach names, emails and user ids are not included.

The public page sends one `view_item` for each offer that is available to buy. Opening checkout later in the same browser session does not send it again. Checkout loads the Google tag because that page repeats the public offer and does not show an email address. Its automatic page view uses the generic account title and the service id in the path. The workspace header, which shows the signed-in email, is not on checkout.

The order page does not load the tag. The purchase hit includes the page path without a query string, and it does not include the document title or referrer.

Leaving checkout to create an account does not fire `checkout_abandon`. That drop-off is `view_item` without `begin_checkout`, plus `sign_up_start` with `entry` = `checkout` if they use the email form. Drop-off on the Stripe page is `begin_checkout` without `purchase`. The site cannot see which Stripe field they last used.

## Public pages, bounce and engagement

The Google tag sends the first page view for a full document load on a public page and on `/account/checkout/[serviceId]`. After that, each new public pathname from the App Router sends one `page_view`. Rendering the same path again does not send another. Those later views set `page_path` and `page_location` without the query string. Other account paths and `/coaching/payment-return` are not page views.

| Event | When it fires | Params |
| --- | --- | --- |
| `page_view` | Each public pathname, once until the path changes | `page_path`, `page_location` |
| `scroll_depth` | 25, 50, 75 and 90 percent of a scrollable landing page | `page_path`, `percent_scrolled` |
| `engaged_time` | The landing page stayed visible for 10 seconds | `page_path`, `engagement_time_msec` = `10000` |

Scroll depth and engaged time run on `/plans`, `/guides`, `/racers`, `/coaches`, and `/coaching` except `/coaching/apply`. `/coaching` itself redirects to `/coaches`, which is the coaching landing page. Pages that fit in the window do not emit scroll events. Time spent in a hidden tab does not count.

GA4 enhanced measurement may also record its own `scroll` event at 90 percent. Use `scroll_depth` for the four thresholds. This code does not change enhanced measurement. If the property’s “page changes based on browser history events” option is on, a client navigation can receive that automatic page view as well as the one sent here. Turn that history option off in GA4 if the page-view count looks doubled.

## Free plan activation

Full schedules already start from the date form on the plan page (`plan_activated`). The same form is on `/account/free-plans/[slug]`. These events measure that form. Parameters are the public plan slug and, when this browser already has a leftover `plan_start_cta` assignment, the experiment id and variant. The start date, distance units’ selected value, mileage, names, email and Strava fields are dropped.

`plan_start_cta` ended after the 27 Nov–27 Dec 2026 read. The treatment start module is now shown to every visitor on `/plans/pfitzinger-18-55`. That page does not assign a variant. `plan_experiment_exposure` is no longer sent.

| Event | When it fires | Params |
| --- | --- | --- |
| `plan_activation_view` | Any part of the start module entered the viewport. Once per tab session | `plan_slug`, plus `experiment` and `variant` when this browser has a leftover plan assignment |
| `plan_activation_start` | The visitor first focuses the date or the distance-unit control, before a successful start | `plan_slug`, `step_name` = `start_date`, `step_number` = `1`, `last_field`, plus `experiment` and `variant` when a leftover assignment is present |
| `plan_activation_abandon` | That form was started and left before a successful start | `plan_slug`, `step_name`, `step_number`, `last_field`, plus `experiment` and `variant` when a leftover assignment is present |
| `plan_activated` | A valid start date was submitted | `plan_slug`, plus `experiment` and `variant` when this browser has a leftover plan assignment |
| `plan_calendar_download` | Calendar download requested after a start | `plan_slug`, plus `experiment` and `variant` when this browser has a leftover plan assignment |
| `plan_start_cta_click` | The above-the-fold “Start this plan” button is clicked on a public plan page that does not show the rolled-out start module | `plan_slug`, `cta_location` = `above_fold` |
| `plan_account_cta_click` | “Save it with a free account” is clicked, either on the above-the-fold card or after a plan is activated | `plan_slug`, `cta_location` = `above_fold` or `post_activation` |

`last_field` is `start_date` or `distance_unit`. It is the control name, not the date or the unit the visitor picked. When a leftover assignment is present, `experiment` is `plan_start_cta` and `variant` is `control` or `treatment`. A variant is kept only when the experiment id is present. If this browser has no leftover plan assignment, those two parameters are left off the hit. They are not sent as empty strings. New visitors are not assigned.

`cta_location` is `above_fold` or `post_activation`. These click events do not carry `experiment` or `variant`. `/plans/pfitzinger-18-55` shows the rolled-out start module and does not show the above-the-fold card. After activation, every public plan page, including Pfitzinger, can send `plan_account_cta_click` with `cta_location` = `post_activation`. The start date, email, names and Strava fields are dropped.

A leftover assignment is read when the event is sent. Local storage (`anystride:experiment:plan_start_cta`) wins, then the `anystride_xv` cookie (`plan_start_cta.control`, `plan_start_cta.treatment`, or a legacy bare `control` or `treatment`). A `homepage_cta` token in that cookie is ignored. This read does not draw or write a variant, so opening another plan does not enroll the visitor. The plan page no longer writes that local storage key.

That read keeps a start attributable for a browser that was assigned while the test was running. Starting on a different plan page, after a reload, or after the sign-in redirect to `/account/free-plans/[slug]` still sends the leftover variant. The workspace does not load the Google tag, because the header shows the signed-in email. Those hits use the same `/g/collect` beacon as `purchase`, with the parameters on the query string, and the same production host, Do Not Track and Global Privacy Control checks. If the tag queue is missing on a public page, the plan funnel uses that beacon too, because `sendGAEvent` drops a hit when `dataLayer` does not exist yet.

The rolled-out module is listed in `PLAN_START_EXPERIMENT_SLUGS`. Today that is `/plans/pfitzinger-18-55`. The module is server-rendered after the h1 and the summary paragraph. On this explainer page it saves a start date and downloads week markers only, not the book’s daily workouts. There is no control rendering.

`plan_experiment_exposure` was one hit per tab session while the test was running. It was close to a landing session and was not GA4’s own session count. It is no longer sent. Do not use it as a denominator for traffic after the rollout. `plan_activation_view` now fires for every visitor who sees the module.

Historical comparison, for hits from the test window, in Explore → Free form:

1. Register event-scoped custom dimensions for `experiment`, `variant` and `plan_slug` if they are not already dimensions.
2. Rows: `variant`. Columns or a filter breakdown: Event name.
3. Filter `experiment` exactly `plan_start_cta` and `plan_slug` exactly `pfitzinger-18-55`.
4. Values: Event count.
5. For that historical window, keep `plan_experiment_exposure`, `plan_activation_view`, `plan_activation_start`, `plan_activation_abandon`, `plan_activated` and `plan_calendar_download`.

Primary metric for that closed test: `plan_activated` event count ÷ `plan_experiment_exposure` event count, compared by `variant`. Keep the `plan_slug` filter. A start on another plan can carry the same variant, and that start is not part of this ratio.

Secondary metrics for that same historical filter:

- `plan_activation_view` ÷ `plan_experiment_exposure` (module reach; control on this explainer stayed at zero views)
- `plan_activation_start` ÷ `plan_experiment_exposure`
- `plan_activation_abandon` ÷ `plan_activation_start`
- `plan_calendar_download` ÷ `plan_activated`

After the rollout, read activation with `plan_slug` exactly `pfitzinger-18-55`. Do not require `experiment` or `plan_experiment_exposure`. Most new hits omit `experiment` and `variant`.

Do not mark the abandon or view events as key events.

## Homepage hero CTA

`/` runs a separate 50/50 test, `homepage_cta`. It does not enroll any other page, and it does not change the Pfitzinger plan page. Control is the current hero button, “Find a training plan”, linking to `#plan-finder`. Treatment uses the same destination with a full-size primary button labeled “Find your free plan”, a “Your next step” label, and the line “A few questions on this page. No account needed.” The static HTML is control. The boot script sets the variant before paint and reserves the treatment block so the links under it do not move. The page title, meta description and h1 stay the same.

Assignment is stored in local storage under `anystride:experiment:homepage_cta` and in the shared `anystride_xv` cookie as `homepage_cta.control` or `homepage_cta.treatment`. A `plan_start_cta` token in that cookie is left in place. Local storage wins when both are present. Nothing else is stored. The same browser keeps the same variant. A bare `control` or `treatment` cookie is the original plan experiment value and is not reused as the homepage variant.

| Event | When it fires | Params |
| --- | --- | --- |
| `homepage_cta_exposure` | Any part of the hero CTA slot is in the viewport. Once per tab session. It does not fire on pages other than `/`, and it does not fire if the slot is never visible | `experiment`, `variant` |
| `homepage_cta_click` | The visitor clicks the visible primary hero button, the one that opens the plan finder. Once per tab session. The “Find a coach” link does not fire it | `experiment`, `variant` |

`experiment` is `homepage_cta`. `variant` is `control` or `treatment`. A variant is kept only when that experiment id is present. The button label is not a parameter.

`homepage_cta_exposure` is one hit per tab session on `/`. That is close to a landing session and is not GA4’s own session count.

Read the result in Explore:

1. Register event-scoped custom dimensions for `experiment` and `variant` if they are not already dimensions.
2. Rows: `variant`. Columns or a filter breakdown: Event name.
3. Filter `experiment` exactly `homepage_cta`.
4. Values: Event count.
5. Keep `homepage_cta_exposure` and `homepage_cta_click`.

Primary metric: `homepage_cta_click` event count ÷ `homepage_cta_exposure` event count, compared by `variant`.

Secondary metrics:

- Bounce rate for sessions whose landing page is `/`. Build a session segment that contains `homepage_cta_exposure` with the variant under test. Direct traffic bounces much more than organic traffic and may include bots, so do not call the test from Direct bounce alone.
- `sign_up_start` and `sign_up` inside that same session segment. Those events do not carry `experiment` or `variant`.

Do not mark `homepage_cta_exposure` or `homepage_cta_click` as key events.

## Guide plan CTA

Every `/guides/[slug]` page shows the same compact module after the intro and again at the end of the article. The default primary link is `/#plan-finder`. Only a guide that is literally about a full plan maps to that plan: `/guides/couch-to-5k-guide` to `/plans/couch-to-5k`, and `/guides/base-building-for-runners` to `/plans/base-building-4-week`. A guide missing from that map uses the finder. Those hrefs have no query string or UTM parameters. The secondary link is `/account/sign-up?next=/plans/<slug>` when a plan is mapped, otherwise `/account/sign-up`. The bottom module also keeps the old next-step text link (`/calculator`, or `/compare` and `/plans` on the two guides that used those destinations). That extra link is not tracked. Attribution uses the events below, not campaign parameters.

| Event | When it fires | Params |
| --- | --- | --- |
| `guide_cta_view` | At least half of a guide CTA is visible. Once per module per tab session, so the top and bottom modules can each fire once | `guide_slug`, `cta_position`, `cta_target` |
| `guide_cta_click` | The primary plan or finder link, or the free-account link, is clicked | `guide_slug`, `cta_position`, `cta_target` |

`cta_position` is `top` or `bottom`. On a view, `cta_target` is the primary destination: `plan` or `finder`. On a click, `cta_target` is `plan`, `finder` or `account`. Names, emails, plan start dates and Strava fields are dropped.

Do not mark `guide_cta_view` or `guide_cta_click` as key events.

## Events already on the site

These were already sent from public pages. Their parameters stay limited to public slugs and the enumerated preview values.

| Event | When it fires | Params |
| --- | --- | --- |
| `plan_finder_complete` | The plan finder finishes | none |
| `plan_activated` | A free plan is started | `plan_slug` (see Free plan activation for the experiment params) |
| `plan_resume` | A saved plan is resumed | `plan_slug` |
| `workout_complete` | A workout is marked complete | `plan_slug` |
| `plan_calendar_download` | A plan calendar is downloaded | `plan_slug` (see Free plan activation for the experiment params) |
| `plan_start_cta_click` | The above-the-fold plan start button is clicked | `plan_slug`, `cta_location` |
| `plan_account_cta_click` | A plan-page free-account link is clicked | `plan_slug`, `cta_location` |
| `plan_print` | A plan is printed | `plan_slug` |
| `race_source_click` | A race source link is clicked | `race_slug`, `link_kind` |
| `guide_plan_click` | A plan link inside a guide is clicked | `guide_slug`, `plan_slug` |
| `guide_cta_view` | A guide plan CTA is at least half visible | `guide_slug`, `cta_position`, `cta_target` |
| `guide_cta_click` | A guide plan CTA link is clicked | `guide_slug`, `cta_position`, `cta_target` |
| `coach_application_open` | A link to `/coaching/apply`, or to coach sign-up, is clicked | none |
| `coaching_preview_interact` | The coaching preview changes role, screen, workout or calendar | `preview_role`, `preview_action` |
| `coaching_preview_signup` | The preview’s account link is clicked | `preview_role` |
| `coaching_category_open` | A coaching focus link is clicked | `coaching_focus` |
| `coach_match_open` | `/coaching/match` is clicked | none |
| `coach_match_request` | A coach-match enquiry is saved | none |
| `coach_contact_click` | A coach contact or booking link is clicked | `coach_slug` |
| `partnership_enquiry` | A partnership enquiry is saved | none |
| `race_hub_enquiry` | A race-hub enquiry is saved | none |

## Not instrumented

- Free training plans have no checkout. Starting one remains `plan_activated`. The funnel around that form is the Free plan activation section above.
- The coach application on `/account/services` is the review form that gates the storefront. It is not one of the three storefront steps. Opening the public apply link remains `coach_application_open`.
- Stripe-hosted checkout and Stripe payout onboarding do not report the last field on those sites.
- Test-mode storefront checkouts and the sandbox coaching checkout are not purchases.
- Training calendars, athlete records and Strava summaries are not sent.

A magic-link confirmation joins the earlier hit when it opens in a browser that already has the GA cookie, or in the same tab. A link opened in another browser is a separate client.

## GA4 explorations

Create these in Explore, as funnel explorations. Use user scope so a later step still counts if it happens in a new session, which is normal for the magic link and for Stripe. Break the sign-up funnel down by `entry`.

**Account sign-up**

1. `sign_up_start`
2. `sign_up`

Compare `login` beside this funnel. It is the returning branch of the same email form, not a step after `sign_up`. `sign_up_abandon` is the form drop-off before the link is requested. The gap from `sign_up_start` to `sign_up` also includes people who never open the email.

**Coach storefront**

1. `coach_storefront_start`
2. `coach_storefront_step` where `step_number` = 1 (`profile`)
3. `coach_storefront_step` where `step_number` = 2 (`service`)
4. `coach_storefront_step` where `step_number` = 3 (`payouts`)
5. `coach_storefront_publish`

`coach_storefront_abandon` shows the last field when a profile or service form was left unsaved. Pending coaches can save a profile but cannot add a service, open payouts or publish until approval, so they stop after step 2 in this list.

**Service purchase**

1. `view_item`
2. `begin_checkout`
3. `purchase`

Break this down by `item_category` (`package` or `consultation`). Use `value` and `currency` on `purchase` for revenue. `checkout_abandon` is only the signed-in checkout page. Stripe drop-off is step 2 without step 3. Use user scope for this funnel: the first `view_item` on a new visit can be sent before the tag finishes loading, and Stripe can open in a later session. The client id is shared. The order id is not a user id.

## Key events to mark

Mark these three as key events in GA4. Leave the others as ordinary events so abandonment, scrolling and page views do not count as conversions.

- `sign_up`
- `purchase`
- `coach_storefront_publish`
