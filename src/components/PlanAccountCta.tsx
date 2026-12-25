"use client";

import Link from "next/link";
import { trackProductEvent } from "@/lib/analytics";
import { planActivatedSignUpHref, planCtaParameters } from "@/lib/plan-cta";

export function PlanAccountCta({ slug }: { slug: string }) {
  return (
    <p className="w-full pt-1 text-sm sm:ml-auto sm:w-auto sm:pt-0">
      <Link
        href={planActivatedSignUpHref(slug)}
        onClick={() => trackProductEvent("plan_account_cta_click", planCtaParameters(slug, "post_activation"))}
        className="font-semibold text-brand underline underline-offset-2"
      >
        Save it with a free account
      </Link>
    </p>
  );
}
