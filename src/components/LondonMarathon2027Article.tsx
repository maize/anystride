import Link from "next/link";
import {
  LONDON_MARATHON_2027_ANSWER_FIRST,
  LONDON_MARATHON_2027_COURSE_QUESTION,
  LONDON_MARATHON_2027_DATE_QUESTION,
  LONDON_MARATHON_2027_DAYS_QUESTION,
  LONDON_MARATHON_2027_PLAN_QUESTION,
  LONDON_MARATHON_2027_SOURCES,
  LONDON_MARATHON_2027_TLDR,
  londonMarathon2027PlanRows,
  londonMarathon2027SuggestedStarts,
  londonMarathon2027Updated,
} from "@/lib/london-marathon-2027";
import { formatLongDate } from "@/lib/format-date";

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-brand underline underline-offset-2"
    >
      {children}
    </a>
  );
}

export function LondonMarathon2027Article() {
  const plans = londonMarathon2027PlanRows();
  const starts = londonMarathon2027SuggestedStarts();

  return (
    <div data-london-marathon-2027="article">
      <p className="mt-3 text-sm text-muted-foreground">
        Updated{" "}
        <time dateTime={londonMarathon2027Updated}>{formatLongDate(londonMarathon2027Updated)}</time>
      </p>

      <aside className="mt-6 rounded-xl border border-border bg-muted px-4 py-3" aria-label="TL;DR">
        <p className="text-xs font-semibold tracking-wide">TL;DR</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{LONDON_MARATHON_2027_TLDR}</p>
      </aside>
      <p className="mt-4 leading-relaxed">{LONDON_MARATHON_2027_ANSWER_FIRST}</p>

      <section className="mt-10" aria-labelledby="london-2027-date">
        <h2 id="london-2027-date" className="text-xl font-semibold tracking-tight">
          {LONDON_MARATHON_2027_DATE_QUESTION}
        </h2>
        <p className="mt-3 leading-relaxed">
          The London Marathon 2027 date is Saturday, April 24 and Sunday, April 25, 2027.{" "}
          <SourceLink href={LONDON_MARATHON_2027_SOURCES.faqs.url}>London Marathon Events</SourceLink>{" "}
          lists those two days for this one-off Double edition.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="london-2027-course">
        <h2 id="london-2027-course" className="text-xl font-semibold tracking-tight">
          {LONDON_MARATHON_2027_COURSE_QUESTION}
        </h2>
        <p className="mt-3 leading-relaxed">
          The 2027 start line is Greenwich/Blackheath, according to{" "}
          <SourceLink href={LONDON_MARATHON_2027_SOURCES.overview.url}>London Marathon Events</SourceLink>
          . The route runs from Greenwich to Westminster. On Saturday the Finish Line is on The Mall. On
          Sunday the secondary Finish Line is in Green Park.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="london-2027-days">
        <h2 id="london-2027-days" className="text-xl font-semibold tracking-tight">
          {LONDON_MARATHON_2027_DAYS_QUESTION}
        </h2>
        <p className="mt-3 leading-relaxed">
          <SourceLink href={LONDON_MARATHON_2027_SOURCES.faqs.url}>London Marathon Events</SourceLink>{" "}
          says both days use the same route, and you can run the in-person race on only one day. Saturday
          is likely to start at 09:00 and close at 17:30. Sunday is likely to start at 09:30.
        </p>
        <p className="mt-3 leading-relaxed">
          The same FAQ page says the Saturday Finish Line close leaves at most 7 hours 45 minutes, and
          that the Sunday secondary Finish Line in Green Park closes at 23:59:59. Start times are listed
          as likely and still subject to confirmation for participants.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="london-2027-plans">
        <h2 id="london-2027-plans" className="text-xl font-semibold tracking-tight">
          {LONDON_MARATHON_2027_PLAN_QUESTION}
        </h2>
        <p className="mt-3 leading-relaxed">
          Anystride lists three 18-week marathon plans:{" "}
          <Link href="/plans/higdon-marathon-novice-1" className="text-brand underline underline-offset-4">
            Hal Higdon Marathon Novice 1
          </Link>
          ,{" "}
          <Link href="/plans/hansons-marathon-method" className="text-brand underline underline-offset-4">
            Hansons Marathon Method
          </Link>
          , and{" "}
          <Link href="/plans/pfitzinger-18-55" className="text-brand underline underline-offset-4">
            Pfitzinger 18/55
          </Link>
          . Pick by current mileage and how many days you can run. These are suggestions, not a required
          schedule.
        </p>
        <p className="mt-3 leading-relaxed">
          Compare the three options on the{" "}
          <Link href="/training-plans/marathon" className="text-brand underline underline-offset-4">
            marathon training plans
          </Link>{" "}
          hub, or use the{" "}
          <Link href="/#plan-finder" className="text-brand underline underline-offset-4">
            plan finder
          </Link>{" "}
          if you are unsure which level fits. For how long a build usually lasts, read{" "}
          <Link
            href="/guides/how-long-to-train-for-a-race"
            className="text-brand underline underline-offset-4"
          >
            how long to train for a race
          </Link>
          .
        </p>
        <div className="mt-4">
          <table className="w-full border-collapse text-left text-sm max-sm:block">
            <thead className="max-sm:hidden">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Plan
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Level
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Weeks and days
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Best if you
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {plans.map((row) => (
                <tr key={row.href} className="border-b border-border align-top max-sm:grid max-sm:gap-1 max-sm:py-4">
                  <th scope="row" className="py-3 pr-4 font-medium max-sm:p-0">
                    <Link href={row.href} className="text-brand underline underline-offset-4">
                      {row.label}
                    </Link>
                  </th>
                  <td className="py-3 pr-4 max-sm:p-0">{row.level}</td>
                  <td className="py-3 pr-4 sm:whitespace-nowrap max-sm:p-0">{row.schedule}</td>
                  <td className="py-3 pr-4 leading-relaxed max-sm:p-0">{row.fit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 leading-relaxed">
          Suggested {starts.weeks}-week starts, counting back from each race day: {starts.saturdayStart}{" "}
          for a {starts.saturdayRace} start, and {starts.sundayStart} for a {starts.sundayRace} start.
          These dates are suggestions only. As of January 2, 2027, both suggested starts have already
          passed, so compare the remaining weeks with your current training rather than jumping into a
          later week of a published schedule.
        </p>
        <p className="mt-3 leading-relaxed">
          After the build, read the{" "}
          <Link href="/guides/marathon-taper" className="text-brand underline underline-offset-4">
            marathon taper
          </Link>{" "}
          guide. If you want someone to adjust the plan, browse{" "}
          <Link href="/coaching/focus/marathon" className="text-brand underline underline-offset-4">
            marathon coaches
          </Link>
          . Anystride is independent and not affiliated with the plan authors.
        </p>
      </section>

      <p className="mt-6 leading-relaxed">
        At the 2026 TCS London Marathon,{" "}
        <SourceLink href={LONDON_MARATHON_2027_SOURCES.history2026.url}>London Marathon Events</SourceLink>{" "}
        reported that Sabastian Sawe ran 1:59:30, the first sub-two-hour finish in a competitive
        marathon.
      </p>
    </div>
  );
}
