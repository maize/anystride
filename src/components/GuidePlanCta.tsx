"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { trackProductEvent, trackProductEventOnce } from "@/lib/analytics";
import {
  guideCtaParameters,
  type GuideCtaPosition,
  type GuidePlanCtaCopy,
} from "@/lib/guide-cta-params";

function halfVisible(entry: IntersectionObserverEntry) {
  if (!entry.isIntersecting) return false;
  if (entry.intersectionRatio >= 0.5) return true;
  const visible = entry.intersectionRect.height;
  const height = entry.boundingClientRect.height;
  return height > 0 && visible / height >= 0.5;
}

export function GuidePlanCta({
  cta,
  position,
}: {
  cta: GuidePlanCtaCopy;
  position: GuideCtaPosition;
}) {
  const root = useRef<HTMLElement>(null);
  const compact = position === "top";

  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(halfVisible)) return;
      trackProductEventOnce(
        `guide-cta-view:${cta.guideSlug}:${position}`,
        "guide_cta_view",
        guideCtaParameters(cta.guideSlug, position, cta.primaryTarget),
      );
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [cta.guideSlug, cta.primaryTarget, position]);

  function trackClick(target: "plan" | "finder" | "account") {
    trackProductEvent("guide_cta_click", guideCtaParameters(cta.guideSlug, position, target));
  }

  return (
    <aside
      ref={root}
      className={`guide-plan-cta mt-6 rounded-xl border border-border bg-muted print:hidden ${compact ? "guide-plan-cta-top px-3 py-3" : "guide-plan-cta-bottom p-4 sm:p-5"}`}
      aria-label="Free training plan"
      data-guide-cta={position}
      data-guide-cta-target={cta.primaryTarget}
    >
      <div className="text-lg font-semibold tracking-tight">{cta.title}</div>
      <p className="mt-1 max-w-xl text-sm leading-snug text-muted-foreground">{cta.body}</p>
      <div className={`flex flex-col sm:flex-row sm:flex-wrap sm:items-center ${compact ? "mt-2 gap-1.5" : "mt-3 gap-2.5"}`}>
        <Link
          href={cta.primaryHref}
          className={`action-primary w-full sm:w-auto ${compact ? "min-h-11 px-5 py-2.5 text-sm" : ""}`}
          data-guide-cta-action={cta.primaryTarget}
          onClick={() => trackClick(cta.primaryTarget)}
        >
          {cta.primaryLabel}
        </Link>
        <Link
          href={cta.accountHref}
          className={`action-link justify-center sm:justify-start ${compact ? "py-1.5" : "py-2"}`}
          data-guide-cta-action="account"
          onClick={() => trackClick("account")}
        >
          {cta.accountLabel}
        </Link>
      </div>
      {compact ? null : (
        <p className="mt-3 text-sm">
          <Link href={cta.extraHref} className="inline-flex min-h-11 items-center text-muted-foreground underline underline-offset-4 hover:text-brand">
            {cta.extraLabel}
          </Link>
        </p>
      )}
    </aside>
  );
}
