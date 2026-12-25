"use client";

import { type FormEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { PlanAccountCta } from "@/components/PlanAccountCta";
import { trackProductEvent } from "@/lib/analytics";
import { planActivationParameters } from "@/lib/plan-experiment";
import { buildWeekMarkerCalendar, getPlanPhase, parseLocalDate, type SavedPlanProgress } from "@/lib/plan-progress";
import { getProgressStore } from "@/lib/plan-progress-store";
import { usePlanActivationFunnel, usePlanActivationView } from "@/lib/use-plan-activation";

interface PlanExplainerSetupProps {
  slug: string;
  name: string;
  durationWeeks: number;
  showAccountCta?: boolean;
}

function formatDate(date: string) {
  const parsed = parseLocalDate(date);
  if (!parsed) return "your chosen date";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function PlanExplainerSetup({ slug, name, durationWeeks, showAccountCta = false }: PlanExplainerSetupProps) {
  const store = useMemo(() => getProgressStore(slug), [slug]);
  const progress = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const [formError, setFormError] = useState("");
  const sectionRef = useRef<HTMLElement>(null);
  const phase = getPlanPhase(progress.startDate, durationWeeks);
  const planIsActive = progress.active && phase.kind !== "not-started";
  const activation = usePlanActivationFunnel(slug, null, planIsActive);
  usePlanActivationView(sectionRef, slug, null);
  const calendar = planIsActive ? buildWeekMarkerCalendar({ slug, name, durationWeeks }, progress.startDate) : null;
  const calendarHref = calendar ? `data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}` : "";

  function updateProgress(changes: Partial<Omit<SavedPlanProgress, "updatedAt">>) {
    store.update((current) => ({
      ...current,
      ...changes,
      updatedAt: new Date().toISOString(),
    }));
  }

  function startPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const startDate = new FormData(event.currentTarget).get("startDate");
    if (typeof startDate !== "string" || !parseLocalDate(startDate)) {
      setFormError("Choose the date for your first training day.");
      return;
    }
    setFormError("");
    updateProgress({ active: true, startDate });
    activation.markActivated();
    trackProductEvent("plan_activated", planActivationParameters(slug, null));
  }

  let statusHeading = "Start this plan";
  let statusCopy = `Pick the date week 1 begins. Anystride saves it in this browser. You can then download a ${durationWeeks}-week calendar of week markers. Daily workouts from the book are not included.`;
  if (planIsActive) {
    if (phase.kind === "upcoming") {
      statusHeading = `Your plan starts in ${phase.daysUntilStart} ${phase.daysUntilStart === 1 ? "day" : "days"}`;
      statusCopy = `Week 1 begins ${formatDate(progress.startDate)}. The calendar marks each of the ${durationWeeks} weeks.`;
    } else if (phase.kind === "active") {
      statusHeading = `Week ${phase.week} of ${durationWeeks}`;
      statusCopy = `Week 1 began ${formatDate(progress.startDate)}. Download the week markers, or keep the date saved in this browser.`;
    } else if (phase.kind === "complete") {
      statusHeading = "You reached the end of the plan";
      statusCopy = `The ${durationWeeks} week markers run from ${formatDate(progress.startDate)}.`;
    }
  }

  return (
    <section
      id="plan-setup"
      ref={sectionRef}
      aria-labelledby="plan-setup-heading"
      className="mt-10 scroll-mt-6 rounded-xl border border-border bg-muted p-5 print:hidden sm:p-6"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.85fr)] lg:items-end">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Free on this device</p>
          <p id="plan-setup-heading" className="mt-1 text-2xl font-semibold tracking-tight" aria-live="polite">
            {statusHeading}
          </p>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">{statusCopy}</p>
        </div>
        <form onSubmit={startPlan} className="grid gap-4">
          <label className="text-sm font-medium" htmlFor="plan-start-date">
            Plan starts
            <input
              id="plan-start-date"
              type="date"
              name="startDate"
              value={progress.startDate}
              onFocus={() => activation.begin("start_date")}
              onChange={(event) => {
                setFormError("");
                activation.begin("start_date");
                updateProgress({
                  startDate: event.target.value,
                  active: event.target.value ? progress.active : false,
                });
              }}
              required
              aria-describedby={formError ? "plan-start-error" : undefined}
              className="mt-1.5 block w-full rounded-lg border border-border bg-background px-3 py-2 text-base"
            />
          </label>
          {formError && (
            <p id="plan-start-error" role="alert" className="text-sm font-semibold text-foreground">
              {formError}
            </p>
          )}
          {!planIsActive && (
            <button type="submit" className="action-primary w-full sm:w-auto sm:justify-self-start">
              Start this plan
            </button>
          )}
        </form>
      </div>
      {planIsActive && calendarHref && (
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5">
          <a
            href={calendarHref}
            download={`${slug}-week-markers.ics`}
            onClick={() => trackProductEvent("plan_calendar_download", planActivationParameters(slug, null))}
            className="action-primary"
          >
            Download calendar
          </a>
          <p className="w-full pt-1 text-xs text-muted-foreground sm:w-auto sm:pt-0">
            Saved only in this browser. Week markers only — no daily workouts.
          </p>
          {showAccountCta ? <PlanAccountCta slug={slug} /> : null}
        </div>
      )}
    </section>
  );
}
