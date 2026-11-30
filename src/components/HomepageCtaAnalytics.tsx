"use client";

import { useEffect, useLayoutEffect } from "react";
import { trackProductEventOnce } from "@/lib/analytics";
import {
  EXPERIMENT_COOKIE,
  EXPERIMENT_MAX_AGE,
  parseStoredVariant,
  randomUnitInterval,
  type ExperimentPersistence,
} from "@/lib/experiment-cookie";
import {
  HOMEPAGE_CTA_EXPERIMENT_ID,
  HOMEPAGE_CTA_STORAGE_KEY,
  homepageCtaEnabled,
  homepageCtaParameters,
  resolveHomepageCtaVariant,
} from "@/lib/homepage-cta";

function readCookie() {
  const prefix = `${EXPERIMENT_COOKIE}=`;
  const raw = document.cookie.split("; ").find((part) => part.startsWith(prefix));
  if (!raw) return null;
  try {
    return decodeURIComponent(raw.slice(prefix.length));
  } catch {
    return null;
  }
}

function browserStorage(): ExperimentPersistence {
  return {
    getLocal() {
      try {
        return window.localStorage.getItem(HOMEPAGE_CTA_STORAGE_KEY);
      } catch {
        return null;
      }
    },
    setLocal(value) {
      try {
        window.localStorage.setItem(HOMEPAGE_CTA_STORAGE_KEY, value);
      } catch {
        // The dataset variant still keeps this visit stable.
      }
    },
    getCookie() {
      return readCookie();
    },
    setCookie(value) {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${EXPERIMENT_COOKIE}=${value}; Path=/; Max-Age=${EXPERIMENT_MAX_AGE}; SameSite=Lax${secure}`;
    },
  };
}

function assignedVariant() {
  return parseStoredVariant(document.documentElement.dataset.homepageCta)
    ?? parseStoredVariant(browserStorage().getLocal());
}

function slotVisible(entry: IntersectionObserverEntry) {
  if (!entry.isIntersecting) return false;
  return entry.intersectionRect.width > 0 && entry.intersectionRect.height > 0;
}

/** Assigns the homepage variant and records exposure and the primary hero click. Other pages do not mount this. */
export function HomepageCtaAnalytics() {
  useLayoutEffect(() => {
    if (!homepageCtaEnabled(window.location.pathname)) return;
    const variant = resolveHomepageCtaVariant(browserStorage(), randomUnitInterval());
    document.documentElement.dataset.homepageCta = variant;
  }, []);

  useEffect(() => {
    if (!homepageCtaEnabled(window.location.pathname)) return;
    const slot = document.querySelector<HTMLElement>("[data-homepage-cta-slot]");
    if (!slot || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(slotVisible)) return;
      const variant = assignedVariant();
      if (!variant) return;
      trackProductEventOnce(
        `homepage-cta-exposure:${HOMEPAGE_CTA_EXPERIMENT_ID}`,
        "homepage_cta_exposure",
        homepageCtaParameters(variant),
      );
      observer.disconnect();
    });
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!homepageCtaEnabled(window.location.pathname)) return;
    const slot = document.querySelector<HTMLElement>("[data-homepage-cta-slot]");
    if (!slot) return;
    const root = slot;
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLElement>("[data-homepage-cta='primary']");
      if (!link || !root.contains(link) || link.getClientRects().length === 0) return;
      const variant = assignedVariant();
      if (!variant) return;
      trackProductEventOnce(
        `homepage-cta-click:${HOMEPAGE_CTA_EXPERIMENT_ID}`,
        "homepage_cta_click",
        homepageCtaParameters(variant),
      );
    }
    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, []);

  return null;
}
