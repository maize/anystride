"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { ProductAnalytics } from "./ProductAnalytics";
import { EngagementAnalytics } from "./EngagementAnalytics";
import { capturePostHogPageview } from "@/lib/posthog";
import { isGaMeasurementId } from "@/lib/ga-id";
import { isImpossibleBrowser, shouldLoadClientAnalytics } from "@/lib/impossible-browser";
import { googleTagScope } from "@/lib/product-events";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function dropImpossibleBrowserEvent<T>(event: T): T | null {
  return isImpossibleBrowser() ? null : event;
}

export function SiteAnalytics({ gaId }: { gaId: string }) {
  const pathname = usePathname();
  // SSR and the hydration render stay empty so a bot never receives the tag in
  // HTML. The layout effect then loads analytics for a real browser before the
  // page's tracking effects run.
  const [allowAnalytics, setAllowAnalytics] = useState(false);
  useClientLayoutEffect(() => {
    setAllowAnalytics(shouldLoadClientAnalytics());
  }, []);
  useEffect(() => {
    if (allowAnalytics && pathname) capturePostHogPageview(pathname);
  }, [pathname, allowAnalytics]);
  if (!allowAnalytics) return null;
  // Account links do a full document load, so the public tag does not survive.
  // Checkout has no email. Sign-in and the workspace, including the order page, do.
  const scope = pathname ? googleTagScope(pathname) : "off";
  if (scope === "off") return null;
  if (scope === "checkout") return isGaMeasurementId(gaId) ? <GoogleAnalytics gaId={gaId} /> : null;
  return <>
    {isGaMeasurementId(gaId) && <GoogleAnalytics gaId={gaId} />}
    <ProductAnalytics />
    <EngagementAnalytics />
    <Analytics beforeSend={dropImpossibleBrowserEvent} />
    <SpeedInsights beforeSend={dropImpossibleBrowserEvent} />
  </>;
}
