"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { ProductAnalytics } from "./ProductAnalytics";
import { EngagementAnalytics } from "./EngagementAnalytics";
import { capturePostHogPageview } from "@/lib/posthog";
import { isGaMeasurementId } from "@/lib/ga-id";
import { googleTagScope } from "@/lib/product-events";

export function SiteAnalytics({ gaId }: { gaId: string }) {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) capturePostHogPageview(pathname);
  }, [pathname]);
  // Account links do a full document load, so the public tag does not survive.
  // Checkout has no email. Sign-in and the workspace, including the order page, do.
  const scope = pathname ? googleTagScope(pathname) : "off";
  if (scope === "off") return null;
  if (scope === "checkout") return isGaMeasurementId(gaId) ? <GoogleAnalytics gaId={gaId} /> : null;
  return <>
    {isGaMeasurementId(gaId) && <GoogleAnalytics gaId={gaId} />}
    <ProductAnalytics />
    <EngagementAnalytics />
    <Analytics />
    <SpeedInsights />
  </>;
}
