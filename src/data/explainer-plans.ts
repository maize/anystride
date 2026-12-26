import type { TrainingPlan } from "./types";

/**
 * The most-recommended plans across the running subreddits. Their exact
 * week-by-week schedules are copyrighted, so each entry is an honest *explainer*
 * — philosophy, structure, volume, pros/cons, and a link to the official source —
 * rather than a reproduction. Use the pace calculator to personalize the paces.
 */
export const EXPLAINER_PLANS: TrainingPlan[] = [
  {
    slug: "higdon-5k-intermediate",
    name: "Hal Higdon — 5K Intermediate",
    distance: "5k",
    level: "intermediate",
    durationWeeks: 8,
    daysPerWeek: 5,
    summary:
      "An 8-week plan for runners who can already finish a 5K and now want to race one faster, adding intervals and tempo work.",
    prerequisite: "You can already run a 5K",
    timePerWeek: "3–4 hrs",
    intensity: "high",
    peakWorkout: "Interval session (e.g. 5×1000m) + tempo runs",
    bestFor: [
      "Runners chasing a faster 5K time",
      "First taste of structured speedwork",
      "Anyone with a solid easy-running base",
    ],
    weeklyVolume: { start: 12, peak: 20 },
    source: {
      name: "Hal Higdon",
      url: "https://www.halhigdon.com/training-programs/5k-training/intermediate-5k/",
    },
    communityNote:
      "Higdon's free plans are a perennial r/running recommendation — clear, beginner-friendly, and battle-tested by millions of runners.",
    pageOverrides: { updated: "2026-12-14" },
    kind: "explainer",
    outline: [
      "5 running days per week",
      "One interval day (e.g. 400–1000m repeats at ~5K effort)",
      "One tempo run at comfortably-hard effort",
      "Easy runs plus a slightly longer weekend run (3–5 mi)",
      "Optional strength/stretch and rest days",
    ],
    pros: [
      "Adds real speed without overwhelming volume",
      "Free and simple to follow",
    ],
    cons: [
      "Assumes you can already run 3+ miles",
      "5 days/week is a step up from beginner plans",
    ],
  },
  {
    slug: "higdon-10k-intermediate",
    name: "Hal Higdon — 10K Intermediate",
    distance: "10k",
    level: "intermediate",
    durationWeeks: 8,
    daysPerWeek: 5,
    summary:
      "An 8-week 10K plan blending intervals, tempo runs and a building long run for runners ready to race the distance with intent.",
    prerequisite: "You can comfortably run 30–40 minutes",
    timePerWeek: "3.5–4.5 hrs",
    intensity: "high",
    peakWorkout: "Interval workout + 6-mile long run",
    bestFor: [
      "Runners targeting a 10K PR",
      "5K racers stepping up in distance",
      "Those who want speed + endurance together",
    ],
    weeklyVolume: { start: 15, peak: 26 },
    source: {
      name: "Hal Higdon",
      url: "https://www.halhigdon.com/training-programs/10k-training/intermediate-10k/",
    },
    communityNote:
      "A common 'I can run, now make me faster' pick. Balances the speed of 5K work with the endurance the 10K demands.",
    pageOverrides: { updated: "2026-12-14" },
    kind: "explainer",
    outline: [
      "5 running days per week",
      "One interval/speed day and one tempo day",
      "Easy mileage on the other run days",
      "Weekend long run building toward 6 miles",
      "Rest / cross-training to absorb the work",
    ],
    pros: ["Well-rounded speed and endurance", "Manageable 8-week commitment"],
    cons: ["Needs an existing aerobic base", "Two quality days/week can sting"],
  },
  {
    slug: "higdon-half-novice-1",
    name: "Hal Higdon — Half Marathon Novice 1",
    distance: "half-marathon",
    level: "beginner",
    durationWeeks: 12,
    daysPerWeek: 4,
    summary:
      "The classic 'finish your first half' plan: 12 weeks, no speedwork, just steadily building your long run to race-ready.",
    prerequisite: "You can run ~3 miles continuously",
    timePerWeek: "3–4 hrs",
    intensity: "low",
    peakWorkout: "10-mile long run",
    bestFor: [
      "Your first half marathon",
      "Runners who just want to finish, not race",
      "Anyone who prefers simple over complex",
    ],
    weeklyVolume: { start: 12, peak: 25 },
    source: {
      name: "Hal Higdon",
      url: "https://www.halhigdon.com/training-programs/half-marathon-training/novice-1-half-marathon/",
    },
    communityNote:
      "Probably the single most-recommended first-half-marathon plan on Reddit. Low-stress, low-injury, gets you to the start line confident.",
    pageOverrides: { updated: "2026-12-14" },
    kind: "explainer",
    outline: [
      "4 running days + cross-training + rest",
      "No formal speedwork — all about time on feet",
      "Short weekday runs of 3–5 miles",
      "Weekend long run building ~1 mi/week to 10 miles",
      "Gentle, forgiving progression",
    ],
    pros: ["Very approachable and low-injury", "Free, flexible, hard to mess up"],
    cons: [
      "No speedwork, so limited for time goals",
      "Lower mileage than 'race it' plans",
    ],
  },
  {
    slug: "higdon-half-intermediate-1",
    name: "Hal Higdon — Half Marathon Intermediate 1",
    distance: "half-marathon",
    level: "intermediate",
    durationWeeks: 12,
    daysPerWeek: 5,
    summary:
      "A step up from Novice: adds pace runs and longer long runs for runners who want to race the half, not just finish it.",
    prerequisite: "You're running ~20 mpw with some long-run experience",
    timePerWeek: "4.5–6 hrs",
    intensity: "moderate",
    peakWorkout: "12-mile long run + race-pace runs",
    bestFor: [
      "Chasing a half-marathon PR",
      "Runners with a season or two behind them",
      "Those ready for 5 days/week",
    ],
    weeklyVolume: { start: 20, peak: 33 },
    source: {
      name: "Hal Higdon",
      url: "https://www.halhigdon.com/training-programs/half-marathon-training/intermediate-1-half-marathon/",
    },
    communityNote:
      "The natural next step after Novice — same trustworthy structure, with race-pace work that translates current fitness into a faster finish.",
    pageOverrides: { updated: "2026-12-14" },
    kind: "explainer",
    outline: [
      "5 running days per week",
      "Marathon/half goal-pace runs during the week",
      "A tempo or faster session to sharpen",
      "Long runs building beyond race distance (to ~12 mi)",
      "Cross-training and rest to recover",
    ],
    pros: ["Genuinely prepares you to race", "Still simple and well-structured"],
    cons: ["Bigger time commitment", "Needs a real base before week 1"],
  },
  {
    slug: "higdon-marathon-novice-1",
    name: "Hal Higdon Marathon Novice 1",
    distance: "marathon",
    level: "beginner",
    durationWeeks: 18,
    daysPerWeek: 4,
    summary:
      "The go-to first-marathon plan: 18 weeks, four runs a week, long runs marching up to 20 miles. Finish-focused, no speedwork.",
    prerequisite: "You can run 3–6 miles comfortably",
    timePerWeek: "4–6 hrs",
    intensity: "moderate",
    peakWorkout: "20-mile long run",
    bestFor: [
      "Your first marathon",
      "Runners who want to finish strong, not race",
      "Busy people with only 4 runs a week",
    ],
    weeklyVolume: { start: 15, peak: 40 },
    source: {
      name: "Hal Higdon",
      url: "https://www.halhigdon.com/training-programs/marathon-training/novice-1-marathon/",
    },
    communityNote:
      "The default first-marathon recommendation across r/running and r/firstmarathon for decades. Only 4 runs/week makes it realistic for normal lives.",
    kind: "explainer",
    pageOverrides: {
      updated: "2026-12-25",
    },
    outline: [
      "4 running days + cross-training + 2 rest days",
      "Three weekday runs building from 3 miles each to 5, 10, and 5 miles at peak",
      "One weekend long run, building ~1–2 mi/week",
      "One 20-mile peak long run in Week 15, plus a Week 8 half marathon",
      "Stepback week every third week and a 3-week taper (12 mi, 8 mi, race)",
    ],
    pros: ["Realistic schedule, low injury risk", "Gets first-timers to the line"],
    cons: [
      "No speedwork, so it is not built for a time goal",
      "Long runs are a big share of weekly volume",
    ],
  },
  {
    slug: "pfitzinger-18-55",
    name: "Pfitzinger 18/55",
    distance: "marathon",
    level: "advanced",
    durationWeeks: 18,
    daysPerWeek: 5,
    summary:
      "Pfitz 18/55 is the Pfitzinger marathon plan from Advanced Marathoning: 18 weeks of training, peaking at 55 miles (89 km) per week. It combines long runs, tempo work and midweek medium-long runs.",
    prerequisite: "You're already running 30+ mpw with a 10+ mile long run",
    timePerWeek: "6–9 hrs",
    intensity: "high",
    peakWorkout: "20 mi long run; 55 mpw peak weeks",
    bestFor: [
      "Experienced marathoners chasing a big PR or BQ",
      "Runners who thrive on structure and mileage",
      "Those with time for five running days and midweek longer runs",
    ],
    weeklyVolume: { start: 33, peak: 55 },
    source: {
      name: "Pfitzinger & Douglas, Advanced Marathoning (Human Kinetics)",
      url: "https://us.humankinetics.com/products/advanced-marathoning-4th-edition",
    },
    communityNote:
      "The most-discussed serious marathon plan on r/AdvancedRunning. The signature midweek medium-long runs build enormous endurance — runners swear by the results, and by how demanding it is.",
    kind: "explainer",
    pageOverrides: {
      updated: "2026-12-25",
    },
    outline: [
      "Five running days per week, peaking at 55 miles (89 km)",
      "Lactate-threshold (tempo) runs of 4–7 mi at ~15K–half effort",
      "Midweek medium-long runs of 11–15 mi — the trademark element",
      "VO2max intervals in the sharpening phase",
      "Long runs up to 20 mi at controlled effort",
      "A structured 3-week taper",
    ],
    pros: [
      "Proven for big PRs and Boston qualifiers",
      "Detailed, periodized, leaves nothing to chance",
    ],
    cons: [
      "High volume + intensity — demands real fitness and time",
      "Unforgiving if you start under-prepared",
    ],
  },
  {
    slug: "hansons-marathon-method",
    name: "Hansons Marathon Method",
    distance: "marathon",
    level: "intermediate",
    durationWeeks: 18,
    daysPerWeek: 6,
    summary:
      "A high-frequency plan built on cumulative fatigue, with six running days from week 6 on the Beginner plan and every week on the Advanced plan, goal-pace tempo runs, and a 16-mile long run cap.",
    prerequisite: "You run about 20 miles a week comfortably",
    timePerWeek: "6–8 hrs",
    intensity: "high",
    peakWorkout: "16-mile long run on cumulatively-tired legs",
    bestFor: [
      "Runners who improve with frequency over single big runs",
      "Marathoners with a specific pace goal",
      "Those nervous about 20-milers but able to run often",
    ],
    weeklyVolume: { start: 12, peak: 57.5 },
    source: {
      name: "Hansons Marathon Method, Luke Humphrey Running",
      url: "https://lukehumphreyrunning.com/",
    },
    communityNote:
      "A Reddit favorite and lightning rod: the 16-mile long-run cap is famous (and controversial). The idea is that running tired all week simulates the marathon's final miles better than one long run does.",
    kind: "explainer",
    pageOverrides: {
      updated: "2026-12-26",
    },
    outline: [
      "6 running days a week from week 6 on the Beginner plan, and every week on the Advanced plan",
      "'Something of Substance' days: speed, strength, tempo, long",
      "Tempo runs at goal marathon pace: Beginner is 5 mi in week 6 and 9 mi by week 12, Advanced rises from 6 to 10 mi",
      "Cumulative fatigue: workouts done on tired legs all week",
      "Long run capped at 16 mi by design",
    ],
    pros: [
      "Frequency builds resilience and pace judgment",
      "Race-pace focus; shorter long runs reduce injury risk",
    ],
    cons: [
      "6 days/week is a major time commitment",
      "The 16-mile cap is mentally daunting for first-timers",
    ],
  },
];
