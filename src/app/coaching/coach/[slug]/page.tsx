import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { publicApprovedCoach } from "@/lib/marketplace-store";
import { CoachApprovalBadge } from "@/components/CoachApprovalBadge";
import { Avatar } from "@/components/Avatar";

export const dynamic = "force-dynamic";
const readCoach = cache(publicApprovedCoach);
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const coach = await readCoach(slug);
  if (!coach) return { title: "Coach not found", robots: { index: false } };
  return { title: `${coach.name} — Running coach`, description: coach.bio.slice(0, 160), alternates: { canonical: `/coaching/coach/${slug}` } };
}
export default async function ApprovedCoachPage({ params }: { params: Promise<{ slug: string }> }) {
  const coach = await readCoach((await params).slug);
  if (!coach) notFound();
  return <div className="mx-auto max-w-3xl px-5 py-12">
    <Link href="/coaches" className="text-sm font-medium text-muted-foreground hover:text-brand">← All coaches</Link>
    <header className="mt-4 flex items-center gap-4">
      <Avatar name={coach.name} size={72} />
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">{coach.name}</h1>
        <div className="mt-2"><CoachApprovalBadge /></div>
      </div>
    </header>
    <div className="mt-6 space-y-3 break-words leading-relaxed">
      {coach.bio.split(/\n\s*\n/).map((paragraph, index) => <p key={index} className="whitespace-pre-wrap">{paragraph}</p>)}
    </div>
    <section className="mt-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Experience and qualifications</h2>
      <div className="mt-2 space-y-3 break-words leading-relaxed">
        {coach.credentials.split(/\n\s*\n/).map((paragraph, index) => <p key={index} className="whitespace-pre-wrap">{paragraph}</p>)}
      </div>
    </section>
  </div>;
}
