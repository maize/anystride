import type { Metadata } from "next";
import type { TrainingPlan } from "@/data/types";
import { markdownAlternate } from "@/lib/markdown-alternate";

/**
 * Titles and descriptions for /plans/[slug].
 * Only pages with weak click-through are overridden. Every other plan keeps
 * its name and summary, so listing cards and on-page copy stay unchanged.
 * Titles are the text before the root layout suffix " · anystride".
 */
const PLAN_PAGE_METADATA: Record<string, { title: string; description: string }> = {
  "bridge-to-10k": {
    title: "Bridge to 10K Plan: Free 6-Week Schedule",
    description:
      "Free Bridge to 10K plan with the full 6-week, 4-day schedule. Print it or download a calendar. No account needed. For runners who can already run a 5K.",
  },
  "couch-to-5k": {
    title: "Couch to 5K Walking Plan: Free 9-Week Schedule",
    description:
      "Couch to 5K walking plan: 9 weeks, 3 days a week of run/walk steps. Print the full schedule or download a calendar. No account needed. Builds to 30 minutes.",
  },
  "higdon-marathon-novice-1": {
    title: "Hal Higdon Marathon Novice 1: Beginner Overview",
    description:
      "Free beginner overview of Hal Higdon Marathon Novice 1: first marathon, 18 weeks, 4 runs a week, no speedwork, long run to 20 miles. Link to the original.",
  },
  "higdon-half-novice-1": {
    title: "Hal Higdon Half Marathon Novice 1: Free 12-Week Overview",
    description:
      "Hal Higdon Half Marathon Novice 1 overview: 12 weeks, 4 runs a week, no speedwork, long run building to 10 miles. Who it suits, paces and when to start.",
  },
  "higdon-half-intermediate-1": {
    title: "Hal Higdon Half Marathon Intermediate 1: 12-Week Overview",
    description:
      "Hal Higdon Half Marathon Intermediate 1 overview: 12 weeks, 5 runs a week, peak 33 miles, long run to 12 miles. Who it suits, paces and when to start.",
  },
  "higdon-10k-intermediate": {
    title: "Hal Higdon 10K Intermediate: Free 8-Week Overview",
    description:
      "Hal Higdon 10K Intermediate overview: 8 weeks, 5 runs a week, peak 26 miles, long run to 6 miles. Who it suits, paces and when to start.",
  },
  "higdon-5k-intermediate": {
    title: "Hal Higdon 5K Intermediate: Free 8-Week Overview",
    description:
      "Hal Higdon 5K Intermediate overview: 8 weeks, 5 runs a week, peak 20 miles, with intervals and tempo runs. Who it suits, paces and when to start.",
  },
  "pfitzinger-18-55": {
    title: "Pfitz 18/55 Marathon Plan: Free Overview",
    description:
      "What is Pfitz 18/55? Pete Pfitzinger's advanced 18-week marathon plan peaking at 55 miles a week. Free overview: who it suits, five run days, book link.",
  },
  "hansons-marathon-method": {
    title: "Hansons Marathon Method: Free Marathon Overview",
    description:
      "What is the Hansons Marathon Method? Free overview: 18-week marathon plan, 6 runs a week, SOS workouts, cumulative fatigue, and a 16-mile long-run cap.",
  },
  "base-building-4-week": {
    title: "4-Week Base Building Running Plan: Free Schedule",
    description:
      "Free 4-week base building running plan: 4 days a week of easy runs (20–40 min) plus cross-train before a 5K or 10K. Free schedule, no account needed.",
  },
};

export function planPageMetadata(
  plan: Pick<TrainingPlan, "slug" | "name" | "summary">,
): { title: string; description: string } {
  return PLAN_PAGE_METADATA[plan.slug] ?? { title: plan.name, description: plan.summary };
}

export function planRouteMetadata(
  plan: Pick<TrainingPlan, "slug" | "name" | "summary">,
): Metadata {
  const { title, description } = planPageMetadata(plan);
  return {
    title,
    description,
    alternates: markdownAlternate(`/plans/${plan.slug}`),
    // Setting openGraph replaces the root layout object, so siteName is repeated.
    openGraph: {
      title,
      description,
      url: `/plans/${plan.slug}`,
      siteName: "anystride",
      type: "website",
    },
    twitter: {
      // The plan route already ships a 1200×630 opengraph-image. Setting any
      // twitter fields replaces that default, so keep the large card.
      card: "summary_large_image",
      title,
      description,
    },
  };
}
