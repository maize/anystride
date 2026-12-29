import type { Storefront } from "./storefront-store";

/** A fictional catalog, never inserted into the database or eligible for checkout. */
export const creatorExample: Storefront = {
  profile: {
    slug: "emma-runs-example",
    name: "Emma Runs",
    headline: "Make your next finish line yours.",
    bio: "Training for the roads, from your first half marathon to a stronger marathon.",
    location: "Online",
    photo_url: "",
    specialties: ["Half marathon", "Marathon", "Consistent training"],
    approach: "Build a routine you can keep, gradually develop race-specific fitness and make room for recovery. Choose a plan that matches your current running experience, available time and race date.",
    credentials: "Fictional demonstration profile. A real seller must provide their own experience and qualifications, and have their services reviewed before publication.",
    published: false,
    version: 0,
  },
  offers: [
    {
      id: "creator-example-marathon", title: "The marathon build", kind: "package",
      description: "A program for runners already running consistently who want a structured block leading into their next marathon.",
      amount: 5900, currency: "usd", duration_weeks: 16, version: 0,
      status: "pending", available: false,
      inclusions: ["16 weeks of training", "Easy runs, quality sessions and long runs", "Race preparation and taper"],
      delivery: "Example: a coach assigns the program to your Anystride calendar after purchase.",
      cancellation: "For a real offer, the seller would disclose the delivery timeline and cancellation and refund conditions before checkout. No order can be placed here.",
    },
    {
      id: "creator-example-half", title: "Chase the half marathon", kind: "package",
      description: "A race-focused training program for runners preparing for their next half marathon.",
      amount: 4900, currency: "usd", duration_weeks: 12, version: 0,
      status: "pending", available: false,
      inclusions: ["12 weeks of training", "Structured workouts and recovery days", "Race-specific preparation"],
      delivery: "Example: a coach assigns the program to your Anystride calendar after purchase.",
      cancellation: "For a real offer, the seller would disclose the delivery timeline and cancellation and refund conditions before checkout. No order can be placed here.",
    },
    {
      id: "creator-example-week-review", title: "A second opinion on your week", kind: "consultation",
      description: "Get a qualified coach’s feedback on one week of running and discuss what to change.",
      amount: 3900, currency: "usd", duration_weeks: 1, version: 0,
      status: "pending", available: false,
      inclusions: ["Review one training week", "Written feedback and proposed adjustments", "Clear scope before booking"],
      delivery: "Example: a named coach reviews the week you choose to share.",
      cancellation: "A qualified coach would confirm the scope, response time and refund conditions before the review is listed. No booking can be made here.",
    },
  ],
};
