"use client";

import Link from "next/link";
import { trackProductEvent } from "@/lib/analytics";
import {
  focusPlanStart,
  planCtaParameters,
  planStartCardSignUpHref,
} from "@/lib/plan-cta";

export function PlanStartCard({ slug }: { slug: string }) {
  return (
    <aside
      className="plan-start-card mt-6 rounded-xl border border-border bg-muted p-5 print:hidden sm:p-6"
      aria-label="Start this plan"
      data-plan-start-card=""
    >
      <div className="text-sm font-medium text-muted-foreground">Free on this device</div>
      <div className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">Start this plan</div>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        Choose a start date on this page. Progress stays in this browser, or save the plan with a free account.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          className="action-primary w-full sm:w-auto"
          onClick={() => {
            trackProductEvent("plan_start_cta_click", planCtaParameters(slug, "above_fold"));
            focusPlanStart();
          }}
        >
          Start this plan
        </button>
        <Link
          href={planStartCardSignUpHref(slug)}
          onClick={() => trackProductEvent("plan_account_cta_click", planCtaParameters(slug, "above_fold"))}
          className="action-link justify-center sm:justify-start"
        >
          Save it with a free account
        </Link>
      </div>
    </aside>
  );
}
