import type { Metadata } from "next";
import Link from "next/link";
import { comparisonChecked, vdotVersusFinalSurgeAnswer } from "@/lib/coaching-comparisons";
import { formatLongDate } from "@/lib/format-date";
import { markdownAlternate } from "@/lib/markdown-alternate";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "V.O2 vs Final Surge for running coaches",
  description: "Compare V.O2 and Final Surge on pacing, communication, business tools and coach pricing. Decide which workflows matter to your athletes.",
  alternates: markdownAlternate("/compare/vdot-vs-final-surge"),
};

const criteria = [
  ["Training approach", "V.O2 emphasizes VDOT-based pacing and updates from race results. Final Surge provides a structured workout builder with pace, heart-rate and power targets."],
  ["Athlete communication", "V.O2 offers workout commenting. Final Surge lists workout comments, a mailbox and team social walls. Test how each fits your feedback routine."],
  ["Running a business", "Both offer ways to sell coaching. V.O2 has a searchable coaching marketplace. Final Surge also describes intake questionnaires, waivers and recurring subscriptions."],
  ["Your devices", "Both list device connections. Verify the exact watch, direction of sync and workout types you need; a connection does not mean every metric transfers."],
];

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Coaching software", item: "https://anystride.com/alternatives" }, { "@type": "ListItem", position: 2, name: "V.O2 vs Final Surge", item: "https://anystride.com/compare/vdot-vs-final-surge" }] }} />
      <Link href="/alternatives" className="action-link">← Coaching software comparisons</Link>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight">V.O2 vs Final Surge</h1>
      <p className="mt-3 text-sm text-muted-foreground">Updated <time dateTime={comparisonChecked}>{formatLongDate(comparisonChecked)}</time></p>
      <section className="mt-8">
        <h2 className="text-2xl font-semibold">Which is better for running coaches, V.O2 or Final Surge?</h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">{vdotVersusFinalSurgeAnswer()}</p>
      </section>
      <p className="mt-4 text-sm text-muted-foreground">Published by Anystride, a competing early-access platform. Checked {comparisonChecked} against vendor pages; not a hands-on competitor account review.</p>
      <div className="mt-8 divide-y divide-border">
        {criteria.map(([title, body]) => (
          <section key={title} className="py-6">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{body}</p>
          </section>
        ))}
      </div>
      <section className="rounded-xl bg-muted p-6">
        <h2 className="text-2xl font-semibold">Compare the same roster size</h2>
        <p className="mt-4 text-muted-foreground">For 25 athletes, listed monthly coach subscriptions are $29.99 at V.O2 and $39 at Final Surge. For five athletes, Final Surge lists $19; V.O2’s 25-athlete tier is $29.99. These are USD software subscription prices, not a comparison of payment fees or every feature.</p>
        <p className="mt-4 text-sm">Sources: <a href="https://vdoto2.com/vdot-coach" className="underline">V.O2 features and pricing</a> · <a href="https://www.finalsurge.com/pricing" className="underline">Final Surge pricing</a> · <a href="https://www.finalsurge.com/coaches" className="underline">Final Surge features</a> · <a href="https://www.finalsurge.com/coaching-business" className="underline">Business tools</a></p>
      </section>
      <section className="py-10">
        <h2 className="text-2xl font-semibold">Try the same task in each platform</h2>
        <ol className="mt-5 list-decimal space-y-3 pl-5 text-muted-foreground">
          <li>Invite a consenting athlete and confirm access.</li>
          <li>Create a structured workout and assign a training week.</li>
          <li>Record a result and find the information needed for feedback.</li>
          <li>Check device delivery, communication and total costs.</li>
        </ol>
        <p className="mt-5 text-muted-foreground">
          Anystride is another option to evaluate, with fewer integrations and an early-access workspace. See both account views before applying, or read the{" "}
          <Link href="/alternatives/final-surge" className="font-medium text-brand underline underline-offset-2">Final Surge alternative for running coaches</Link>.
        </p>
        <div className="mt-5 flex flex-wrap gap-6">
          <Link href="/for-coaches#account-preview" className="action-primary">Preview Anystride</Link>
          <Link href="/alternatives/vdot-coach" className="action-link">Anystride vs V.O2 →</Link>
        </div>
      </section>
    </div>
  );
}
