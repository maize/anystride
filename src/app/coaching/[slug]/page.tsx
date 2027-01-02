import Link from "next/link";
import { JackAnsteyServicePreview } from "@/components/JackAnsteyServicePreview";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { publicCoachProfileMerges } from "@/lib/coach-profile-merge-store";
import { getAllCoaches, getCoachBySlugWithDiscovered } from "@/lib/coaches";
import { COACH_FOCUS_LABELS, COACH_FORMAT_LABELS } from "@/data/coaches";
import { CoachApprovalBadge } from "@/components/CoachApprovalBadge";
import { Avatar } from "@/components/Avatar";
import { JsonLd } from "@/components/JsonLd";
import { formatLongDate } from "@/lib/format-date";
import {
  MALINDI_ELMORE_ANSWER_FIRST,
  MALINDI_ELMORE_CONTACT_QUESTION,
  MALINDI_ELMORE_COVER_QUESTION,
  MALINDI_ELMORE_DESCRIPTION,
  MALINDI_ELMORE_RRCA_SOURCE,
  MALINDI_ELMORE_SITE_SOURCE,
  MALINDI_ELMORE_TITLE,
  MALINDI_ELMORE_TLDR,
  isMalindiElmoreProfile,
  malindiElmoreFaqs,
  malindiElmoreProfileUpdated,
} from "@/lib/malindi-elmore-profile";
import {
  MEGAN_COOKE_ANSWER_FIRST,
  MEGAN_COOKE_CHOOSE_QUESTION,
  MEGAN_COOKE_COVER_QUESTION,
  MEGAN_COOKE_DESCRIPTION,
  MEGAN_COOKE_RRCA_SOURCE,
  MEGAN_COOKE_SITE_SOURCE,
  MEGAN_COOKE_TITLE,
  MEGAN_COOKE_TLDR,
  isMeganCookeProfile,
  meganCookeFaqs,
  meganCookeProfileUpdated,
} from "@/lib/megan-cooke-profile";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return getAllCoaches().map((coach) => ({ slug: coach.slug }));
}

export async function generateMetadata({
  params, searchParams,
}: PageProps<"/coaching/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  if (slug === "jack-anstey" && query.preview === "services") return { title: "Jack Anstey — Service layout preview", description: "Example coaching service layout. Offers and prices are unconfirmed and purchases are disabled.", robots: { index: false, follow: false }, alternates: { canonical: "/coaching/jack-anstey" } };
  const coach = await getCoachBySlugWithDiscovered(slug);
  if (!coach) return { title: "Coach not found" };
  if (isMalindiElmoreProfile(coach.slug)) {
    return {
      title: MALINDI_ELMORE_TITLE,
      description: MALINDI_ELMORE_DESCRIPTION,
      alternates: { canonical: `/coaching/${coach.slug}` },
    };
  }
  if (isMeganCookeProfile(coach.slug)) {
    return {
      title: MEGAN_COOKE_TITLE,
      description: MEGAN_COOKE_DESCRIPTION,
      alternates: { canonical: `/coaching/${coach.slug}` },
    };
  }
  return {
    title:
      coach.location === "Global"
        ? `${coach.name} — global online running coach`
        : `${coach.name} — running coach in ${coach.location}`,
    description: coach.blurb,
    alternates: { canonical: `/coaching/${coach.slug}` },
  };
}

export default async function CoachPage({ params, searchParams }: PageProps<"/coaching/[slug]">) {
  const { slug } = await params;
  const query = await searchParams;
  if (slug === "jack-anstey" && query.preview === "services") return <JackAnsteyServicePreview />;
  const coach = await getCoachBySlugWithDiscovered(slug);
  if (!coach) notFound();

  const merge = (await publicCoachProfileMerges()).find((entry) => entry.directory_slug === slug);
  if (merge?.status === "suspended") notFound();
  if (merge?.storefront_slug) redirect(`/coaching/with/${merge.storefront_slug}`);

  const url = `https://anystride.com/coaching/${coach.slug}`;
  const email = coach.link.startsWith("mailto:")
    ? coach.link.slice("mailto:".length).split("?")[0]
    : undefined;
  const displayName = coach.name.split(" —")[0];
  const isMalindi = isMalindiElmoreProfile(coach.slug);
  const isMegan = isMeganCookeProfile(coach.slug);
  const malindiFaqs = isMalindi ? malindiElmoreFaqs() : [];
  const meganFaqs = isMegan ? meganCookeFaqs() : [];
  const profileFaqs = malindiFaqs.length > 0 ? malindiFaqs : meganFaqs;
  const profileUpdated = isMalindi
    ? malindiElmoreProfileUpdated
    : isMegan
      ? meganCookeProfileUpdated
      : undefined;

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: coach.name,
          jobTitle: "Running coach",
          ...(email ? { email } : { url: coach.link }),
          ...(coach.location === "Global"
            ? {}
            : {
                address: {
                  "@type": "PostalAddress",
                  addressLocality: coach.location,
                },
              }),
          mainEntityOfPage: url,
          ...(profileUpdated ? { dateModified: profileUpdated } : {}),
        }}
      />
      {profileFaqs.length > 0 ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: profileFaqs.map((faq) => ({
              "@type": "Question",
              name: faq.q,
              acceptedAnswer: { "@type": "Answer", text: faq.a },
            })),
          }}
        />
      ) : null}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Coaching",
              item: "https://anystride.com/coaching",
            },
            { "@type": "ListItem", position: 2, name: coach.name, item: url },
          ],
        }}
      />

      <Link
        href="/coaching"
        className="text-sm font-medium text-muted-foreground hover:text-brand"
      >
        ← All coaches
      </Link>

      {/* Header */}
      <div className="mt-4 flex items-center gap-4">
        <Avatar name={coach.name} size={72} />
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {coach.name}
          </h1>
          {merge?.status === "approved" && <div className="mt-2"><CoachApprovalBadge /></div>}
          <p className="mt-1 text-sm text-muted-foreground">
            {coach.location} · {COACH_FORMAT_LABELS[coach.format]}
            {coach.experience ? ` · ${coach.experience}` : ""}
          </p>
          {profileUpdated ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Updated{" "}
              <time dateTime={profileUpdated}>
                {formatLongDate(profileUpdated)}
              </time>
            </p>
          ) : null}
        </div>
      </div>

      {isMalindi ? (
        <>
          <aside className="mt-6 rounded-xl border border-border bg-muted px-4 py-3" aria-label="TL;DR">
            <p className="text-xs font-semibold tracking-wide">TL;DR</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{MALINDI_ELMORE_TLDR}</p>
          </aside>
          <p className="mt-4 leading-relaxed text-muted-foreground">{MALINDI_ELMORE_ANSWER_FIRST}</p>
        </>
      ) : null}

      {isMegan ? (
        <>
          <aside className="mt-6 rounded-xl border border-border bg-muted px-4 py-3" aria-label="TL;DR">
            <p className="text-xs font-semibold tracking-wide">TL;DR</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{MEGAN_COOKE_TLDR}</p>
          </aside>
          <p className="mt-4 leading-relaxed text-muted-foreground">{MEGAN_COOKE_ANSWER_FIRST}</p>
        </>
      ) : null}

      {/* Focus badges */}
      <div className="mt-5 flex flex-wrap gap-2">
        {coach.focus.map((f) => (
          <span
            key={f}
            className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
          >
            {COACH_FOCUS_LABELS[f]}
          </span>
        ))}
      </div>

      {/* Bio */}
      <div className="mt-6 space-y-3 leading-relaxed">
        {coach.bio.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {isMalindi ? (
        <>
          <section className="mt-8" aria-labelledby="malindi-cover">
            <h2 id="malindi-cover" className="text-xl font-semibold tracking-tight">
              {MALINDI_ELMORE_COVER_QUESTION}
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              This listing records online coaching focused on strength training, track and
              cross-country, triathlon, marathon and half marathon. The{" "}
              <a
                href={MALINDI_ELMORE_RRCA_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand underline underline-offset-2"
              >
                Road Runners Club of America
              </a>{" "}
              says outlining your goals in advance helps you find a coach that fits.
            </p>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              If you are comparing remote options, browse{" "}
              <Link href="/running-coaches/online" className="font-medium text-brand underline underline-offset-2">
                online running coaches
              </Link>
              . For a marathon build, see{" "}
              <Link href="/coaching/focus/marathon" className="font-medium text-brand underline underline-offset-2">
                marathon coaches
              </Link>{" "}
              and{" "}
              <Link href="/training-plans/marathon" className="font-medium text-brand underline underline-offset-2">
                marathon training plans
              </Link>
              . Strength work is one of the listed specialties, so the{" "}
              <Link
                href="/guides/strength-training-for-runners"
                className="font-medium text-brand underline underline-offset-2"
              >
                strength training for runners
              </Link>{" "}
              guide is a related read. New runners can start with the{" "}
              <Link href="/plans/couch-to-5k" className="font-medium text-brand underline underline-offset-2">
                Couch to 5K plan
              </Link>
              . Injury-aware focus is also recorded on this listing; see{" "}
              <Link
                href="/guides/injury-prevention-for-runners"
                className="font-medium text-brand underline underline-offset-2"
              >
                how to prevent running injuries
              </Link>
              .
            </p>
          </section>

          <section className="mt-8" aria-labelledby="malindi-contact">
            <h2 id="malindi-contact" className="text-xl font-semibold tracking-tight">
              {MALINDI_ELMORE_CONTACT_QUESTION}
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Visit Malindi Elmore&apos;s own site from this profile. This listing is
              unclaimed and not verified by the coach. The{" "}
              <a
                href={MALINDI_ELMORE_RRCA_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand underline underline-offset-2"
              >
                Road Runners Club of America
              </a>{" "}
              says to reach out to coaches to learn about their services.
            </p>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              The coach site linked from this listing is{" "}
              <a
                href={coach.link}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="font-medium text-brand underline underline-offset-2"
              >
                {MALINDI_ELMORE_SITE_SOURCE.label}
              </a>
              .
            </p>
          </section>
        </>
      ) : null}

      {isMegan ? (
        <>
          <section className="mt-8" aria-labelledby="megan-cover">
            <h2 id="megan-cover" className="text-xl font-semibold tracking-tight">
              {MEGAN_COOKE_COVER_QUESTION}
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              This listing records online coaching focused on strength training, track and
              cross-country, marathon and half marathon.{" "}
              <a
                href={MEGAN_COOKE_SITE_SOURCE.url}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="font-medium text-brand underline underline-offset-2"
              >
                NGU Coaching
              </a>{" "}
              lists Megan Cooke among its coaches.
            </p>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Recorded distances on this profile include 5K to 10K, half marathon and marathon.
              Strength work is one of the listed specialties, so the{" "}
              <Link
                href="/guides/strength-training-for-runners"
                className="font-medium text-brand underline underline-offset-2"
              >
                strength training for runners
              </Link>{" "}
              guide is a related read. Injury-aware focus is also recorded; see{" "}
              <Link
                href="/guides/injury-prevention-for-runners"
                className="font-medium text-brand underline underline-offset-2"
              >
                how to prevent running injuries
              </Link>
              .
            </p>
          </section>

          <section className="mt-8" aria-labelledby="megan-choose">
            <h2 id="megan-choose" className="text-xl font-semibold tracking-tight">
              {MEGAN_COOKE_CHOOSE_QUESTION}
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              The{" "}
              <a
                href={MEGAN_COOKE_RRCA_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand underline underline-offset-2"
              >
                Road Runners Club of America
              </a>{" "}
              says outlining your goals in advance helps you find a coach that fits. It also lists
              online-only coaching as one option to consider. Compare related plans or other coaches
              before you decide.
            </p>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Browse{" "}
              <Link href="/running-coaches/online" className="font-medium text-brand underline underline-offset-2">
                online running coaches
              </Link>
              ,{" "}
              <Link href="/coaching/focus/marathon" className="font-medium text-brand underline underline-offset-2">
                marathon coaches
              </Link>
              , or{" "}
              <Link href="/coaching/focus/half-marathon" className="font-medium text-brand underline underline-offset-2">
                half marathon coaches
              </Link>
              . For a first running block, the{" "}
              <Link href="/plans/couch-to-5k" className="font-medium text-brand underline underline-offset-2">
                Couch to 5K plan
              </Link>{" "}
              is a related starting point. Marathon builds can also start from{" "}
              <Link href="/training-plans/marathon" className="font-medium text-brand underline underline-offset-2">
                marathon training plans
              </Link>
              .
            </p>
          </section>
        </>
      ) : null}

      {/* Specialties */}
      <div className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Specialties
        </h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {coach.specialties.map((s) => (
            <li
              key={s}
              className="rounded-lg border border-border px-3 py-1.5 text-sm"
            >
              {s}
            </li>
          ))}
        </ul>
      </div>

      {/* Connect CTA */}
      <div className="mt-8 rounded-xl border border-border p-5">
        <a
          href={coach.link}
          data-coach-slug={coach.slug}
          target={email ? undefined : "_blank"}
          rel={email ? undefined : "nofollow noopener noreferrer"}
          className="inline-flex rounded-full bg-brand px-6 py-2.5 font-medium text-brand-foreground hover:opacity-90"
        >
          {email ? "Book via email →" : `Visit ${displayName}’s site →`}
        </a>
        <p className="mt-3 text-xs text-muted-foreground">
          {email
            ? `You’ll contact ${displayName} directly by email. `
            : "You’ll connect with the coach directly on their own site. "}
          anystride doesn&apos;t take a cut or handle payment.
        </p>
      </div>

      {/* Listing disclosure */}
      {!coach.verified && !merge && (
        <div className="mt-6 rounded-xl border border-border bg-muted p-4 text-sm text-muted-foreground">
          {coach.editoriallyReviewed && <>Reviewed by Anystride for directory publication, not verification of ownership or an endorsement. </>}
          This unclaimed public profile was compiled from{" "}
          <a
            href={coach.source.url}
            target="_blank"
            rel="nofollow noopener noreferrer"
            className="font-medium text-brand hover:underline"
          >
            {coach.source.name}
          </a>
          . It has not yet been claimed or verified by the coach.{" "}
          <Link
            href={`/coaching/apply?claim=${encodeURIComponent(coach.slug)}`}
            className="font-medium text-brand hover:underline"
          >
            Is this you? Claim or update this profile →
          </Link>
        </div>
      )}

      {profileFaqs.length > 0 ? (
        <section className="mt-10" aria-labelledby={isMalindi ? "malindi-faq" : "megan-faq"}>
          <h2 id={isMalindi ? "malindi-faq" : "megan-faq"} className="text-xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-4 space-y-4">
            {profileFaqs.map((faq) => (
              <div key={faq.q}>
                <h3 className="font-semibold">{faq.q}</h3>
                <p className="mt-1 text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
