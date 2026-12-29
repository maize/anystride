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
      className="guide-plan-cta mt-8 rounded-xl border border-border bg-muted p-5 print:hidden sm:p-6"
      aria-label="Free training plan"
      data-guide-cta={position}
      data-guide-cta-target={cta.primaryTarget}
    >
      <div className="text-sm font-medium text-muted-foreground">{cta.eyebrow}</div>
      <div className="mt-1 text-xl font-semibold tracking-tight">{cta.title}</div>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{cta.body}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Link
          href={cta.primaryHref}
          className="action-primary w-full sm:w-auto"
          data-guide-cta-action={cta.primaryTarget}
          onClick={() => trackClick(cta.primaryTarget)}
        >
          {cta.primaryLabel}
        </Link>
        <Link
          href={cta.accountHref}
          className="action-link justify-center sm:justify-start"
          data-guide-cta-action="account"
          onClick={() => trackClick("account")}
        >
          {cta.accountLabel}
        </Link>
      </div>
    </aside>
  );
}
