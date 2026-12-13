import Link from "next/link";
import { Fragment } from "react";
import { getRaceTrainingBlock, type InlinePart } from "@/lib/race-training-block";

function Inline({ parts, slug }: { parts: readonly InlinePart[]; slug: string }) {
  return parts.map((part, index) => {
    if (typeof part === "string") return <Fragment key={index}>{part}</Fragment>;
    if (part.href.startsWith("/")) {
      return (
        <Link key={part.href} href={part.href} className="text-brand underline underline-offset-4">
          {part.label}
        </Link>
      );
    }
    return (
      <a
        key={part.href}
        href={part.href}
        data-race-slug={slug}
        data-link-kind="race_date_source"
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-border underline-offset-4 hover:text-brand"
      >
        {part.label}
      </a>
    );
  });
}

/** Renders nothing unless this race slug has an editorial training block. */
export function RaceTrainingSection({ slug }: { slug: string }) {
  const block = getRaceTrainingBlock(slug);
  if (!block) return null;
  const headingId = `${block.slug}-training-start`;
  const plansId = `${block.slug}-plans`;

  return (
    <section className="mt-10" data-race-training={block.slug} aria-labelledby={headingId}>
      <h2 id={headingId} className="text-xl font-semibold tracking-tight">
        {block.question}
      </h2>
      <p className="mt-3 leading-relaxed">{block.answer}</p>
      <p className="mt-3 leading-relaxed">
        <Inline parts={block.intro} slug={block.slug} />
      </p>

      <h3 id={plansId} className="mt-8 text-lg font-semibold tracking-tight">
        {block.plansHeading}
      </h3>
      <div className="mt-4">
        <table className="w-full border-collapse text-left text-sm max-sm:block" aria-labelledby={plansId}>
          <thead className="max-sm:hidden">
            <tr className="border-b border-border">
              {block.columns.map((column) => (
                <th key={column} scope="col" className="py-2 pr-4 font-semibold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {block.rows.map((row) => (
              <tr key={row.href} className="border-b border-border align-top max-sm:grid max-sm:gap-1 max-sm:py-4">
                <th scope="row" className="py-3 pr-4 font-medium max-sm:p-0">
                  <Link href={row.href} className="text-brand underline underline-offset-4">
                    {row.label}
                  </Link>
                </th>
                <td className="py-3 pr-4 max-sm:p-0">
                  <span className="mr-2 text-xs font-semibold text-muted-foreground sm:hidden">Level </span>
                  {row.level}
                </td>
                <td className="py-3 pr-4 sm:whitespace-nowrap max-sm:p-0">
                  <span className="mr-2 text-xs font-semibold text-muted-foreground sm:hidden">Weeks and days </span>
                  {row.schedule}
                </td>
                <td className="py-3 pr-4 leading-relaxed max-sm:p-0">
                  <span className="mr-2 text-xs font-semibold text-muted-foreground sm:hidden">Best if you </span>
                  {row.fit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 leading-relaxed">
        <Inline parts={block.compare} slug={block.slug} />
      </p>

      <h3 className="mt-8 text-lg font-semibold tracking-tight">{block.coachHeading}</h3>
      <p className="mt-3 leading-relaxed">
        <Inline parts={block.coach} slug={block.slug} />
      </p>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        <Inline parts={block.source} slug={block.slug} />
      </p>
    </section>
  );
}
