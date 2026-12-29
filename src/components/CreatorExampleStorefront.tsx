import Image from "next/image";
import Link from "next/link";
import type { Storefront } from "@/lib/storefront-store";
import { Reveal } from "./Reveal";

/** The creator example is display-only, regardless of the supplied offer state. */
export function CreatorExampleStorefront({
  storefront,
  formatPrice,
}: {
  storefront: Storefront;
  formatPrice: (amount: number, currency: string) => string;
}) {
  const { profile, offers } = storefront;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <aside className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted p-4 text-sm">
        <p><strong>Example storefront.</strong> Fictional creator, illustrative offers and prices. Purchases are disabled.</p>
        <Link href="/for-creators" className="font-semibold underline underline-offset-4">Back to Anystride for creators</Link>
      </aside>

      <header className="mt-6 overflow-hidden rounded-2xl bg-black text-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-64 overflow-hidden lg:order-2 lg:min-h-96">
            <Image src="/runner.webp" alt="Illustrative running photography: an athlete in an orange singlet" fill unoptimized sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-right" />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
            <h1 className="text-5xl font-semibold tracking-tighter sm:text-7xl">{profile.name}</h1>
            <p className="mt-5 max-w-md text-2xl font-medium tracking-tight text-balance sm:text-3xl">{profile.headline}</p>
            <p className="mt-4 max-w-md leading-relaxed text-white/75">{profile.bio}</p>
            <a href="#offers" className="action-primary mt-8 w-fit">Explore training <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm text-muted-foreground">
        <p>{profile.specialties.join(" · ")}</p>
        <p>Powered by <span className="font-semibold text-foreground">anystride<span className="text-brand">.</span></span></p>
      </div>

      <nav aria-label="Creator storefront" className="sticky top-0 z-20 flex flex-wrap gap-x-6 gap-y-2 border-y border-border bg-background/95 py-4 text-sm font-semibold backdrop-blur-xl sm:gap-x-8">
        <a href="#offers" className="hover:text-brand">Training &amp; support</a>
        <a href="#training" className="hover:text-brand">How it works</a>
        <a href="#approach" className="hover:text-brand">About</a>
      </nav>

      <section id="offers" aria-labelledby="creator-offer-heading" className="scroll-mt-24 py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="creator-offer-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Choose your next goal.</h2>
          <p className="max-w-sm text-sm text-muted-foreground">Two example race programs and an optional review of your training week.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {offers.map((offer) => (
            <Reveal key={offer.id} className="h-full">
              <article className="flex h-full flex-col rounded-2xl border border-border bg-muted p-6">
                <p className="text-sm font-semibold text-brand-text">{offer.kind === "consultation" ? "Individual feedback" : `${offer.duration_weeks} week program`}</p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight">{offer.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{offer.description}</p>
                <ul className="mt-6 space-y-3 text-sm">
                  {offer.inclusions.map((item) => <li key={item} className="flex gap-3"><span aria-hidden="true" className="text-brand">✓</span><span>{item}</span></li>)}
                </ul>
                <div className="mt-auto pt-8">
                  <div className="border-t border-border pt-5">
                    <p className="text-4xl font-semibold tracking-tighter tabular-nums">{formatPrice(offer.amount, offer.currency)}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{offer.currency.toUpperCase()} · one payment · example price</p>
                    <details className="mt-5 text-sm">
                      <summary className="cursor-pointer font-medium underline underline-offset-4">Delivery &amp; example terms</summary>
                      <p className="mt-3 leading-relaxed text-muted-foreground">{offer.delivery}</p>
                      <p className="mt-3 leading-relaxed text-muted-foreground">{offer.cancellation}</p>
                    </details>
                    <button type="button" disabled className="mt-5 w-full rounded-full border border-border bg-background px-4 py-3 text-sm font-semibold text-muted-foreground disabled:cursor-not-allowed">Not available to buy</button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="training" aria-labelledby="creator-training-heading" className="scroll-mt-24 rounded-2xl border border-border bg-muted p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 id="creator-training-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">From the storefront to your training.</h2>
            <p className="mt-4 text-muted-foreground">In the proposed pilot, an approved coach would assign the purchased program to your calendar. You would see your scheduled workouts and record results in Anystride. Automatic paid plan delivery is not available yet.</p>
            <Link href="/plans" className="action-link mt-4">Explore Anystride’s free plans <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="rounded-xl border border-border bg-background p-5">
            <p className="text-sm font-semibold">Example calendar week</p>
            <p className="mt-1 text-xs text-muted-foreground">Illustration only. Not a prescribed training week.</p>
            <ul className="mt-4 divide-y divide-border">
              {[
                ["Mon", "Rest day"], ["Tue", "Easy run"], ["Wed", "Structured intervals"],
                ["Thu", "Rest or recovery"], ["Fri", "Easy run"], ["Sat", "Rest day"], ["Sun", "Long run"],
              ].map(([day, session]) => <li key={day} className="flex items-center gap-3 py-3 text-sm"><span className="w-10 text-muted-foreground">{day}</span><span aria-hidden="true" className={session.includes("Rest") ? "size-2 rounded-full bg-border" : "size-2 rounded-full bg-brand"} /><span className="font-medium">{session}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      <section id="approach" aria-labelledby="creator-approach-heading" className="grid scroll-mt-24 gap-8 py-12 sm:py-16 md:grid-cols-[1fr_1.5fr]">
        <h2 id="creator-approach-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">My approach to training.</h2>
        <div>
          <p className="text-lg leading-relaxed">{profile.approach}</p>
          <p className="mt-6 rounded-xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">{profile.credentials}</p>
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-foreground p-6 text-background sm:p-8">
        <div><h2 className="text-2xl font-semibold tracking-tight">Want a storefront of your own?</h2><p className="mt-2 opacity-75">Tell us what you would like to offer your running community.</p></div>
        <Link href="/for-creators#apply" className="action-primary">Apply to the creator pilot <span aria-hidden="true">↗</span></Link>
      </div>
    </div>
  );
}
