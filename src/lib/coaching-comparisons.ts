export const comparisonChecked = "2026-11-30";
/** Published date on /alternatives. That index is in a measurement window, so it does not follow comparisonChecked. */
export const alternativesIndexChecked = "2026-11-05";
export const coachingCompetitors = {
  "final-surge": {
    name: "Final Surge",
    description: "Compare Final Surge and Anystride for running coaches: training workflows, communication, integrations and costs. Try the account preview before applying.",
    strength: "Final Surge suits coaches who need established team tools, workout communication and device connections in one platform.",
    consideration: "If you mainly coach runners individually, test whether Anystride’s invitation, plan assignment and result-review workflow fits your working week. Check the integration limits before moving athletes.",
    price: "$19/month for 1–5 athletes; $39/month for up to 100 athletes.",
    sources: [
      { label: "Final Surge pricing", url: "https://www.finalsurge.com/pricing" },
      { label: "Final Surge coach features", url: "https://www.finalsurge.com/coaches" },
      { label: "Final Surge integrations and features", url: "https://www.finalsurge.com/features" },
      { label: "Final Surge business tools", url: "https://www.finalsurge.com/coaching-business" },
    ],
    rows: [
      ["Planning", "Structured workouts, reusable plans and multi-athlete calendars.", "Structured workouts, reusable plans and individual athlete calendars."],
      ["Feedback", "Workout comments, mailbox and team social walls.", "Review recorded time, distance, effort and notes. No equivalent threaded workout conversation or team mailbox."],
      ["Devices", "Planned-workout sync/export includes Garmin Connect and Apple Watch.", "Limited Strava beta and CSV activity import. No direct Garmin/COROS sync or watch workout delivery."],
      ["Business", "Subscriptions, one-time programs, intake forms and waivers.", "Coach profiles and one-payment packages or consultations. No equivalent recurring subscription or waiver workflow."],
    ],
  },
  "vdot-coach": {
    name: "V.O2 / VDOT Coach",
    description: "Compare V.O2 / VDOT Coach and Anystride: pacing, training plans, athlete feedback, integrations and pricing. Explore a runner and coach account preview.",
    strength: "V.O2 is a strong fit when custom VDOT pacing is central to your coaching and you want an established running-specific marketplace.",
    consideration: "Consider Anystride when you want to choose your own workout targets and combine a public coaching profile with a straightforward training workspace. Try a training week before deciding whether it fits.",
    price: "$29.99/month for up to 25 athletes; $39.99/month for up to 100; $49.99/month for up to 200.",
    sources: [
      { label: "V.O2 coach features and pricing", url: "https://vdoto2.com/vdot-coach" },
      { label: "V.O2 device support", url: "https://vdoto2.com/p/vdot-coach-200-yearly/117" },
      { label: "V.O2 coach marketplace", url: "https://vdoto2.com/running-coaches" },
    ],
    rows: [
      ["Pacing", "Built-in custom pacing and future pace updates from race results.", "Coach-authored workout targets. No automatic VDOT-based recalculation of assigned training."],
      ["Planning", "Workout templates, saved workouts and training groups.", "Reusable workouts, multiweek plans and assignments to connected athletes."],
      ["Feedback", "Workout commenting and activity notifications.", "Recorded workout results and notes. No equivalent threaded workout conversation."],
      ["Devices", "Lists Garmin, Strava, COROS and Apple Watch support.", "Limited Strava beta and CSV activity import. No direct Garmin/COROS sync or watch workout delivery."],
      ["Discovery", "Profiles, specialty filters, coaching offers and purchaser reviews.", "Free coach directory and approved coach storefronts. Unclaimed listings are labeled; no purchaser-review system."],
    ],
  },
} as const;
export type CoachingCompetitor = keyof typeof coachingCompetitors;
export function isCoachingCompetitor(value: string): value is CoachingCompetitor {
  return Object.hasOwn(coachingCompetitors, value);
}

/** Buyer question shown first on each alternative page. Facts are the rows and prices already published, re-checked on comparisonChecked. */
export const alternativeBuyerAnswers: Record<CoachingCompetitor, { question: string; answer: string; crossLink: { href: string; label: string; sentence: string } }> = {
  "final-surge": {
    question: "Is Anystride a good Final Surge alternative?",
    answer: "Final Surge is the better fit when you need established team tools, a workout mailbox and comments, Garmin Connect and Apple Watch workout sync, and recurring subscriptions and waivers. Anystride fits coaches who want a free directory listing, coach-authored workout targets and an early-access training workspace, with no subscription price announced yet. Anystride has no equivalent team mailbox, direct Garmin or COROS sync, watch workout delivery, recurring subscription or waiver workflow. We do not claim that Anystride is cheaper overall.",
    crossLink: {
      href: "/alternatives/vdot-coach",
      label: "V.O2 / VDOT Coach alternative",
      sentence: "If custom VDOT pacing matters more than team tools, read the",
    },
  },
  "vdot-coach": {
    question: "Is Anystride a good V.O2 (VDOT Coach) alternative?",
    answer: "V.O2 is the better fit when custom VDOT pacing and future pace updates from race results are central, you want an established marketplace with purchaser reviews, and you need listed Garmin, Strava, COROS and Apple Watch support. Anystride fits coaches who want a free directory listing, coach-authored workout targets and an early-access training workspace, with no subscription price announced yet. Anystride does not automatically recalculate assigned training from race results, and it has no purchaser-review system or direct Garmin or COROS sync. We do not claim that Anystride is cheaper overall.",
    crossLink: {
      href: "/alternatives/final-surge",
      label: "Final Surge alternative for running coaches",
      sentence: "If team tools matter more than VDOT pacing, read the",
    },
  },
};

export function vdotVersusFinalSurgeAnswer(): string {
  return `Choose V.O2 when its pacing workflow is a central part of your coaching. Explore Final Surge when team communication and business administration are priorities. For 25 athletes, listed monthly coach subscriptions are $29.99 at V.O2 and $39 at Final Surge. For five athletes, Final Surge lists $19; V.O2’s 25-athlete tier is $29.99. These are USD software subscription prices, checked ${comparisonChecked}, not a comparison of payment fees or every feature. Both deserve a trial with your actual workflow.`;
}
