import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { CreatorTagline } from "@/components/CreatorTagline";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/JsonLd";
import { servicePrice } from "@/components/CoachStorefront";
import { creatorExample } from "@/lib/creator-example";
import { storefrontFeeDescription, workspacePricingDescription } from "@/lib/public-product";

const title = "Anystride for Creators | Sell running plans and coaching";
const description = "Apply to Anystride’s running creator pilot. Present your training programs and coaching services in a shareable storefront, with approved offers and Stripe payouts.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/for-creators" },
  openGraph: { title, description, url: "/for-creators", type: "website", images: [{ url: "/runner.webp", alt: "Runner training in an orange singlet" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/runner.webp"] },
};

const questions = [
  ["Who is the creator pilot for?", "Independent running creators, coaches and run club founders with an engaged audience. You do not need a large following; your expertise, audience fit and offer matter more."],
  ["Do I have to be a running coach?", "You can apply as a creator and work with a qualified coaching partner. Anystride reviews coaching experience and qualifications. Only eligible, approved coaches and services can sell through the existing storefront."],
  ["Can I sell my own training plans?", "That is the proposed pilot. Bring an original plan you have the right to sell, and we can explore it as an approved one-time training package. A coach would arrange assignment to the buyer’s training calendar; automatic paid plan delivery is not available yet."],
  ["What does it cost?", `There is no charge to apply or create an account. ${storefrontFeeDescription} ${workspacePricingDescription}`],
  ["How do I get paid?", "After coach and service approval, complete Stripe payout setup before accepting payments. Each offer has a price, included services, delivery and cancellation conditions. Payout availability and timing depend on Stripe."],
  ["Where can I share my storefront?", "Once your approved storefront is published, share its link in your Instagram bio, YouTube description, newsletter or website."],
  ["What happens to my existing coaching clients?", "You can keep your existing customers and tools. Approved coaches can invite athletes who choose to share their training calendars. Participation does not guarantee sales or require you to move your whole business."],
  ["Can I start selling immediately?", "No. The pilot begins with a conversation and review of your offer. Storefront publishing, service approval and payment setup are separate steps."],
];

function StorefrontShowcase() {
  const { profile, offers } = creatorExample;
  return (
    <figure className="overflow-hidden rounded-2xl border border-border bg-muted">
      <div className="relative isolate aspect-[5/2] overflow-hidden bg-black text-white">
        <Image src="/runner.webp" alt="Runner wearing an orange singlet" fill unoptimized sizes="(max-width: 1024px) 90vw, 520px" className="object-cover object-right" />
        <div className="absolute inset-y-0 left-0 flex w-[48%] flex-col justify-center p-4 sm:p-6">
          <p className="text-xs font-medium text-white/80">Example storefront</p>
          <p className="mt-2 text-2xl font-semibold tracking-tighter sm:text-3xl">{profile.name}</p>
        </div>
      </div>
      <div className="p-4 sm:p-6">
        <ul className="divide-y divide-border rounded-xl border border-border bg-background px-4">
          {offers.map((offer) => (
            <li key={offer.id} className="flex items-center justify-between gap-3 py-4">
              <div className="min-w-0"><p className="font-semibold text-sm sm:text-base">{offer.title}</p><p className="mt-1 text-xs text-muted-foreground">{offer.kind === "consultation" ? "Individual feedback" : `${offer.duration_weeks} week program`}</p></div>
              <p className="shrink-0 font-semibold tabular-nums">{servicePrice(offer.amount, offer.currency)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <figcaption className="text-xs text-muted-foreground">Fictional creator · Example pricing</figcaption>
          <Link href="/for-creators/example" className="action-link">Explore the storefront <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </figure>
  );
}

export default function ForCreatorsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: questions.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) }} />
      <section aria-labelledby="creator-title" className="grid items-center gap-8 py-12 lg:grid-cols-2 lg:gap-12 lg:py-20">
        <div>
          <p className="text-sm font-semibold text-brand-text">Anystride for running creators</p>
          <h1 id="creator-title" className="text-hero-gradient mt-5 max-w-2xl text-5xl font-semibold tracking-tighter sm:text-6xl">Turn your running expertise into a business.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">Give your followers a place to discover your training programs and coaching services. Apply to our creator pilot and build your own storefront with Anystride.</p>
          <a href="#apply" className="action-primary mt-8">Apply to the creator pilot <span aria-hidden="true">↗</span></a>
          <p className="mt-4 max-w-md text-sm text-muted-foreground">Free to apply. No storefront sales without coach and service approval and payout setup.</p>
        </div>
        <StorefrontShowcase />
      </section>

      <section aria-labelledby="creator-benefits" className="border-t border-border py-12 sm:py-16">
        <div className="grid gap-8 md:grid-cols-[1fr_1.25fr] md:gap-12">
          <div>
            <h2 id="creator-benefits" className="text-3xl font-semibold tracking-tight sm:text-4xl">Build on the audience you already have.</h2>
            <p className="mt-4 text-lg text-muted-foreground">Whether you share marathon training on Instagram, publish videos or lead a local run club, give runners a clear way to take the next step with you.</p>
          </div>
          <div className="divide-y divide-border">
            {[
              ["Your own storefront", "Present your story, training approach, services and prices on one shareable page. Put the same link wherever people discover your work."],
              ["A place to train", "Approved coaches can create structured workouts and multiweek training plans, invite athletes and assign their training in Anystride."],
              ["Keep your offer clear", "Set the price, inclusions, delivery and cancellation conditions of each reviewed service. Use the existing Stripe checkout and payout setup."],
            ].map(([heading, body]) => <article key={heading} className="py-5 first:pt-0 last:pb-0"><h3 className="text-xl font-semibold tracking-tight">{heading}</h3><p className="mt-2 leading-relaxed text-muted-foreground">{body}</p></article>)}
          </div>
        </div>
      </section>

      <Reveal className="rounded-2xl bg-foreground p-8 text-background sm:p-12"><CreatorTagline /></Reveal>

      <section aria-labelledby="creator-start-heading" className="grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1fr_1fr] lg:gap-12">
        <figure className="relative aspect-square overflow-hidden rounded-2xl lg:aspect-[5/4]">
          <Image src="/coaching.webp" alt="Runner and coach reviewing training on a phone at a track" fill unoptimized sizes="(max-width: 1024px) 90vw, 520px" className="object-cover" />
        </figure>
        <div>
          <h2 id="creator-start-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Start with one great offer.</h2>
          <p className="mt-4 text-muted-foreground">You come with the audience and an original plan or service. We can work through the details of a first offer together.</p>
          <ol className="mt-6 space-y-5">
            {[
              ["Tell us about your community", "Share your running content, audience and the offer you have in mind, along with your coaching experience or coach partner."],
              ["Prepare your storefront", "Agree what runners receive, how you deliver it and your price. Complete coach and service review and Stripe payout setup."],
              ["Share your page", "Once approved and published, add your storefront link to your content. For the first plan sales, your coach would manually arrange plan assignment."],
            ].map(([heading, body], index) => <li key={heading} className="flex gap-4"><span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-sm text-brand-text">{index + 1}</span><div><h3 className="font-semibold">{heading}</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p></div></li>)}
          </ol>
        </div>
      </section>

      <section aria-labelledby="creator-cost-heading" className="rounded-2xl border border-border bg-muted p-6 sm:p-10">
        <div className="grid items-center gap-8 sm:grid-cols-2">
          <div>
            <h2 id="creator-cost-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Earn when your runners buy.</h2>
            <p className="mt-4 text-muted-foreground">{storefrontFeeDescription} No charge to apply. {workspacePricingDescription}</p>
            <Link href="/pricing" className="action-link mt-3">See pricing and conditions <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="rounded-xl border border-border bg-background p-6">
            <p className="text-sm text-muted-foreground">Example $59 storefront sale</p>
            <p className="mt-3 text-5xl font-semibold tracking-tighter tabular-nums">$53.10</p>
            <p className="mt-2 text-sm font-medium">Your share, before refunds or disputes</p>
            <div aria-hidden="true" className="mt-5 flex h-3 overflow-hidden rounded-full bg-muted"><span className="w-[90%] bg-brand" /><span className="w-[10%] bg-foreground" /></div>
            <div className="mt-3 flex flex-wrap justify-between gap-3 text-xs text-muted-foreground"><span>90% creator</span><span>10% Anystride</span></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="creator-faq-heading" className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[1fr_1.5fr]">
        <h2 id="creator-faq-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Before you apply.</h2>
        <div className="space-y-3">
          {questions.map(([question, answer]) => <details key={question} className="rounded-xl border border-border p-4 sm:p-5"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{answer}</p></details>)}
        </div>
      </section>

      <section id="apply" aria-labelledby="creator-apply-heading" className="grid scroll-mt-8 gap-8 border-t border-border pt-12 sm:pt-16 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
        <div>
          <h2 id="creator-apply-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Apply to the creator pilot.</h2>
          <p className="mt-4 text-lg text-muted-foreground">Tell us about your running community and what you would like to offer. We’ll review your enquiry before discussing the next steps.</p>
          <p className="mt-4 text-sm text-muted-foreground">Already an approved coach? <Link href="/for-coaches" className="font-medium underline underline-offset-4">Explore the coaching tools</Link>.</p>
        </div>
        <EnquiryForm kind="partnership" pilot="creator_storefront" />
      </section>
    </div>
  );
}
