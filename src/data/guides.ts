export interface GuideSection {
  heading: string;
  body: string[];
  bullets?: string[];
  /** Render `bullets` as an ordered list. Unordered when omitted. */
  ordered?: boolean;
  /** Simple comparison table. `columns` is the header row; each `rows` entry is one body row. */
  table?: { columns: string[]; rows: string[][] };
  /** Paragraphs shown after the table or list. */
  closing?: string[];
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface Guide {
  slug: string;
  /** H1 + SEO title. */
  title: string;
  /** Meta description + list-page blurb. */
  description: string;
  /** The main search phrase this guide targets (for our own reference). */
  targetQuery: string;
  /** Short summary shown in a callout above the intro. */
  tldr?: string;
  intro: string[];
  sections: GuideSection[];
  faq: GuideFaq[];
  /** Plan slugs to surface as related. */
  relatedPlans?: string[];
  /** ISO date, shown as "Updated …" and used in structured data. */
  updated: string;
  /** Original references, only where the article has actually been source-checked. */
  sources?: { label: string; url: string }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "how-long-to-train-for-a-race",
    title: "How Long Does It Take to Train for a Race?",
    description: "Example preparation schedules for a 5K, 10K, half marathon or marathon, with starting requirements and links to the original plans.",
    targetQuery: "how long to train for a marathon / half marathon / 10k / 5k",
    updated: "2026-11-30",
    intro: [
      "The time you need to prepare for a race depends on your current running, the distance and the plan’s starting workload. Published schedules give useful examples: NHS Couch to 5K lasts nine weeks, while Hal Higdon’s Novice 1 marathon plan lasts 18. These are programme lengths, not deadlines every runner should meet.",
      "Allow additional time if you are not ready for the first week, need to repeat sessions or take a break. No schedule length guarantees an injury-free build or a particular finish time.",
      "If you are not ready for a race plan’s first week, an [aerobic base building plan](/plans/base-building-4-week) can add easy running before you start the dated schedule.",
    ],
    sections: [
      {
        heading: "5K: a nine-week run/walk example",
        body: [
          "The NHS Couch to 5K programme uses three sessions per week with rest days between them. It builds toward 30 minutes of continuous running. Depending on your pace, that may not cover 5K. Repeat weeks when needed rather than speeding up to meet a distance target.",
        ],
        bullets: [
          "Starting with run/walk → explore Anystride’s nine-week Couch to 5K plan.",
          "Already running regularly → compare the opening week of a 5K plan with your current training.",
        ],
      },
      {
        heading: "10K: check what the opening week assumes",
        body: [
          "Hal Higdon’s Novice 10K schedule lasts eight weeks. Anystride’s six-week Bridge to 10K is a different option intended for runners already comfortable with 5K. Neither duration tells you how long it will take to reach that starting point.",
        ],
        bullets: [
          "Already comfortable with 5K → review the six-week Bridge to 10K schedule.",
          "Not running regularly yet → begin with a shorter-distance plan before choosing a 10K race date.",
        ],
      },
      {
        heading: "Half marathon: a 12-week plan example",
        body: [
          "Hal Higdon’s Novice 1 half-marathon programme lasts 12 weeks and expects you to handle its opening runs of about three to four miles. If that is beyond your recent running, allow a separate build-up period or choose a plan with a lower starting workload.",
        ],
      },
      {
        heading: "Marathon: an 18-week plan example",
        body: [
          "Hal Higdon’s Novice 1 marathon programme lasts 18 weeks and starts with several runs, including a six-mile long run. Check the whole opening week, not just the longest session. The race-specific schedule may need to follow a longer period of establishing regular running.",
        ],
      },
      {
        heading: "Build in room to change the date",
        body: [
          "Choose a date that leaves room for the plan and your preparation for it. If illness, pain or missed training changes what you can manage, revise the plan or race goal rather than compressing several weeks into one. The NHS advises against running through pain and recommends assessment when it persists.",
        ],
      },
    ],
    faq: [
      {
        q: "Can I train for a marathon in 12 weeks?",
        a: "A 12-week schedule may fit some runners who already have suitable training behind them. It is not a general starting-from-zero recommendation. Check the opening workload and recent long runs with a coach; consider a later race if you would need to rush the build.",
      },
      {
        q: "How long to train for a 5K from nothing?",
        a: "Nine weeks is the length of the NHS Couch to 5K programme, not a guarantee of readiness. It builds toward 30 minutes of running, and some runners need extra weeks or more time to cover 5K.",
      },
      {
        q: "What if I miss a week of training?",
        a: "Do not cram missed sessions into the following week. Review why you stopped and resume at a manageable level. Illness, injury or a longer break may call for a revised schedule and individual advice.",
      },
    ],
    relatedPlans: [
      "couch-to-5k",
      "bridge-to-10k",
      "higdon-marathon-novice-1",
    ],
    sources: [
      {
        label: "NHS — Couch to 5K: nine-week schedule and rest days",
        url: "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/",
      },
      {
        label: "Hal Higdon — Novice 10K: eight-week schedule",
        url: "https://www.halhigdon.com/training-programs/10k-training/novice-10k/",
      },
      {
        label: "Hal Higdon — Novice 1 Half Marathon: 12-week plan and entry requirements",
        url: "https://www.halhigdon.com/training-programs/half-marathon-training/novice-1-half-marathon/",
      },
      {
        label: "Hal Higdon — Novice 1 Marathon: 18-week plan and starting workload",
        url: "https://www.halhigdon.com/training-programs/marathon-training/novice-1-marathon/",
      },
      {
        label: "NHS — running injuries: when to stop and seek advice",
        url: "https://www.nhs.uk/live-well/exercise/knee-pain-and-other-running-injuries/",
      },
    ],
  },
  {
    slug: "training-paces-explained",
    title: "Running Training Paces Explained: Easy, Tempo, Interval",
    description: "What easy, marathon, threshold (tempo), interval, and rep paces mean, why they matter, and how to find your own paces from a recent race time.",
    targetQuery: "easy run pace / tempo pace / what pace should I run",
    updated: "2026-11-06",
    intro: [
      "Training paces describe different kinds of effort, from an easy conversation to short fast repetitions. They help you understand a session’s purpose, but a calculator cannot measure your readiness on a particular day.",
      "Use a recent performance to estimate starting paces, then account for the route, weather and how you feel. A goal time is a scenario to explore, not evidence of current fitness.",
    ],
    sections: [
      {
        heading: "Easy / long pace",
        body: [
          "Easy running should feel conversational. In Jack Daniels’ training definitions, this category includes easy days, recovery running and many long runs. A long run can still be demanding because of its duration.",
        ],
      },
      {
        heading: "Marathon pace",
        body: [
          "This is the pace you expect to sustain in a marathon. A prediction from a shorter race needs to be considered alongside your endurance training and race conditions.",
        ],
      },
      {
        heading: "Threshold (tempo) pace",
        body: [
          "Daniels describes threshold effort as roughly what you could race for an hour under good conditions. It is used for sustained efforts or repetitions with brief recovery, not an all-out effort.",
        ],
      },
      {
        heading: "Intervals and repetitions",
        body: [
          "Interval sessions use hard efforts separated by recovery. Shorter repetitions emphasize controlled fast running with enough recovery to repeat the effort. Follow the session’s intended duration and recovery rather than treating every fast run as a sprint.",
        ],
      },
      {
        heading: "How to find your paces",
        body: [
          "Anystride’s calculator uses a Daniels–Gilbert model for training pace estimates. Enter a recent race result where possible. Its predictions are estimates, not laboratory measurements or promised race results. Slow down or shorten a session when the intended effort and suggested pace do not agree.",
        ],
      },
    ],
    faq: [
      {
        q: "How fast should my easy runs be?",
        a: "Easy enough for a conversation. There is no fixed number of seconds to subtract from your 5K pace that works for every runner and every day.",
      },
      {
        q: "What is tempo pace exactly?",
        a: "Here, tempo means a controlled threshold effort, approximately one-hour race effort in the Daniels framework. Other plans use the word differently, so read the workout description.",
      },
      {
        q: "How do I calculate my training paces?",
        a: "Enter a recent race result into the Anystride calculator. Treat the output as a starting estimate and adjust for conditions and recovery; entering a goal does not establish that you can train at its paces.",
      },
    ],
    relatedPlans: [
      "bridge-to-10k",
      "higdon-half-intermediate-1",
    ],
    sources: [
      {
        label: "Jack Daniels / V.O2 — definitions of easy, marathon, threshold, interval and repetition training",
        url: "https://vdoto2.com/learn-more/training-definitions",
      },
    ],
  },
  {
    slug: "how-to-choose-a-training-plan",
    title: "How to Choose a Running Training Plan",
    description: "Choose a running plan by its opening workload, weekly schedule and goal, then compare it with your current running.",
    targetQuery: "which training plan should I use / Hal Higdon vs Pfitzinger",
    updated: "2026-11-30",
    intro: [
      "Choose a training plan whose opening week resembles running you can already manage. Compare the weekly distance, running days, longest run and harder sessions before deciding whether the plan’s label or finish-time goal suits you.",
      "If the schedule needs someone to adjust it with you, compare a [running coach for beginners](/coaching/focus/beginners) with following the plan on your own.",
    ],
    sections: [
      {
        heading: "Start with your goal and your base",
        body: [
          "Look at several recent weeks, not your biggest week. If the proposed opening workload is a large change, choose a lower starting point or allow preparation time. A lower-volume plan can also be a deliberate choice when recovery or other commitments matter.",
        ],
      },
      {
        heading: "Read the entry requirements",
        body: [
          "For example, Hal Higdon’s Novice 1 half-marathon plan expects opening runs of about three to four miles. “Novice” describes the programme’s audience; it does not mean every session starts from zero.",
        ],
      },
      {
        heading: "Be realistic about time",
        body: [
          "Estimate time from your own easy pace and include warmups, recovery and travel. For example, 55 miles at 10 minutes per mile is about nine hours and ten minutes of running alone. Do not assume a published weekly time estimate matches your pace.",
        ],
      },
      {
        heading: "Compare the actual schedules",
        body: [
          "Coaches offer different plans within the same method. Compare specific editions and levels rather than assuming all Higdon plans are easy or all higher-mileage plans are better. Check the original author’s schedule for full details; Anystride distinguishes complete schedules from method overviews.",
        ],
      },
      {
        heading: "Leave room to adapt",
        body: [
          "Use the plan finder to shortlist plans by distance, current mileage and available days. The comparison view helps compare workloads. If pain persists, seek advice rather than treating completion of the schedule as the priority.",
        ],
      },
    ],
    faq: [
      {
        q: "Hal Higdon vs Pfitzinger — which should I use?",
        a: "Compare the exact plans’ starting mileage, long runs, harder sessions and time demands. Choose the one that fits your recent training and schedule; the author’s name alone cannot determine suitability.",
      },
      {
        q: "How many days a week should I run?",
        a: "Start with a frequency you can repeat and recover from. The NHS Couch to 5K plan uses three weekly sessions with rest days between them; this is a beginner example, not a requirement for every runner.",
      },
      {
        q: "Should I follow a plan exactly?",
        a: "Use it as a schedule you can adjust. Do not make up missed training by stacking sessions, and stop running through pain. Persistent pain or a return from injury calls for individual guidance.",
      },
    ],
    relatedPlans: [
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
    sources: [
      {
        label: "Hal Higdon — Novice 1 Half Marathon: 12-week plan and entry requirements",
        url: "https://www.halhigdon.com/training-programs/half-marathon-training/novice-1-half-marathon/",
      },
      {
        label: "NHS — Couch to 5K: nine-week schedule and rest days",
        url: "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/",
      },
      {
        label: "NHS — running injuries: when to stop and seek advice",
        url: "https://www.nhs.uk/live-well/exercise/knee-pain-and-other-running-injuries/",
      },
    ],
  },
  {
    slug: "couch-to-5k-guide",
    title: "Couch to 5K: The Complete Free Guide",
    description:
      "How the free nine-week Couch to 5K run/walk plan works, what to do if the first intervals feel too hard, and how to build toward your first 5K.",
    targetQuery: "couch to 5k / free c25k plan",
    updated: "2026-11-30",
    intro: [
      "Couch to 5K (C25K) is a nine-week run/walk plan with three sessions a week. The final week builds to 30 minutes of continuous easy running. That may be shorter or longer than 5K at your pace; you can work toward the distance after you finish the timed plan.",
      "The Anystride plan is free to read without an account. It begins with one-minute jogs separated by walks, so you can practice running in short, manageable pieces instead of trying to cover the whole distance at once.",
    ],
    sections: [
      {
        heading: "How the plan works",
        body: [
          "The plan has three non-consecutive sessions each week, with rest or easy cross-training between them. Each session starts with a five-minute brisk walk and ends with a walking cooldown. Week one alternates 60 seconds of easy jogging with 90 seconds of walking, eight times. Later weeks gradually lengthen the running segments until week nine reaches 30 continuous minutes.",
        ],
      },
      {
        heading: "If the first minute feels too hard",
        body: [
          "The first interval is a starting point, not a test you have to pass today. The plan assumes you can already walk briskly for 30 minutes. If that is not comfortable yet, build a regular walking habit first and return to the plan when its opening session feels approachable.",
          "If walking is comfortable but 60 seconds of jogging is too much, slow the jog, shorten the running portion, or take longer walking recoveries. Keep the effort conversational. Repeat the modified session until it feels manageable, then work toward the published first week; you do not need to force the schedule into exactly nine calendar weeks.",
          "If you want help deciding whether to repeat a week or change the intervals, a [running coach for beginners](/coaching/focus/beginners) can explain how they start new runners.",
        ],
      },
      {
        heading: "Tips to actually finish it",
        body: ["Use the schedule as a progression you can adjust:"],
        bullets: [
          "Keep the jog easy enough that you could speak in short sentences. Speed is not the goal yet.",
          "Keep a rest or easy day between sessions rather than making up missed runs back to back.",
          "Repeat a session or week if the next step feels too large.",
          "Follow the timed intervals. Do not push the pace to make the session add up to 5K.",
        ],
      },
      {
        heading: "What to do after Couch to 5K",
        body: [
          "Once you can run 30 minutes, keep a few easy runs in your week. If your 30-minute route is shorter than 5K, extend one run gradually until you can cover the distance without chasing a particular pace. After that, you might work on a faster 5K or choose the linked bridge-to-10K plan.",
        ],
      },
    ],
    faq: [
      {
        q: "Is Couch to 5K really free?",
        a: "Yes. The methodology is freely published, and the full 9-week anystride version is free to follow with no login or app — just open the plan.",
      },
      {
        q: "How many days a week is Couch to 5K?",
        a: "Three runs a week, on non-consecutive days, for nine weeks. The rest days are part of the plan — they're when your body adapts.",
      },
      {
        q: "What if I can't finish a week?",
        a: "Repeat a session or week, or shorten the jogs and lengthen the walks. If a brisk 30-minute walk is not comfortable yet, build that walking base before starting. There is no need to move on after exactly seven days.",
      },
      {
        q: "Will I run 5K in 30 minutes at the end?",
        a: "Not necessarily. The final sessions are timed 30-minute runs, and distance depends on your pace. You can build toward covering 5K after completing the plan.",
      },
      {
        q: "What comes after Couch to 5K?",
        a: "Keep running easy to hold your fitness, then choose a next goal — a quicker 5K or a step up to 10K using a bridge plan.",
      },
    ],
    sources: [{ label: "NHS — Couch to 5K: weekly structure, intervals and progression", url: "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/" }],
    relatedPlans: ["couch-to-5k", "bridge-to-10k"],
  },
  {
    slug: "fueling-for-long-runs",
    title: "How to Fuel for Long Runs",
    description: "What to eat before, during and after a long run: 30 to 60 g of carbs per hour, how to count gels, drinking to thirst, and sources.",
    targetQuery: "fueling for long runs / what to eat during a long run",
    updated: "2026-12-16",
    tldr:
      "Eat a familiar carbohydrate meal 3 to 4 hours before a long run, or a smaller snack 1 to 2 hours before. On runs over about an hour, aim for 30 to 60 g of carbohydrate per hour (up to 90 g per hour on runs beyond about 2.5 to 3 hours, with glucose plus fructose), and drink to thirst.",
    intro: [
      "A long run is a useful place to rehearse race-day nutrition. Plan what you will carry, check the labels and use training to find what agrees with you.",
      "These are general starting points, not a personal prescription. A sports dietitian can help adapt them to your training and health needs.",
    ],
    sections: [
      {
        heading: "What should I eat before a long run?",
        body: [
          "Better Health Channel (Victoria) recommends a high-carbohydrate meal 3 to 4 hours before exercise. A small snack 1 to 2 hours before may also help.",
          "Choose a familiar meal. Toast, cereal or fruit are options, and timing and portions depend on what you tolerate. Large amounts of fat or fibre close to exercise can cause discomfort.",
        ],
      },
      {
        heading: "How many carbs per hour on a long run?",
        body: [
          "The Australian Institute of Sport lists 30 to 60 g of carbohydrate per hour for endurance exercise lasting 1 to 2.5 hours, and up to 90 g per hour for events longer than about 2.5 to 3 hours when you use glucose and fructose together. Glucose-only intake above about 60 g per hour gives no extra benefit, because the intestinal transporter saturates, and it can cause gut discomfort.",
          "The higher end is not a starting requirement for every runner. Practice a manageable amount on long runs such as those in [Pfitzinger 18/55](/plans/pfitzinger-18-55), then adjust for duration, effort and gut comfort. Gels, chews, drinks and familiar foods can all contribute. Count carbohydrate from everything you consume.",
        ],
      },
      {
        heading: "How many gels do I need for a long run?",
        body: [
          "If your practiced target is 40 grams per hour and your gel contains 20 grams, two gels per hour provide that amount. Over a four-hour event, that is eight gels if you get no carbohydrate from drinks or food.",
          "A 25-gram gel changes the calculation, so check your own product rather than following a universal gel count. Write your plan in grams and hours first, then map it to what you can carry and the aid stations available. The long runs in [Hal Higdon Marathon Novice 1](/plans/higdon-marathon-novice-1) are a practical place to rehearse that count. Start taking regular small amounts early rather than waiting until you feel depleted.",
        ],
      },
      {
        heading: "How much water should I drink on a long run?",
        body: [
          "Drink to thirst: it is a useful real-time guide, so do not force a fixed volume simply because it is on a schedule. Wilderness Medical Society guidance is that drinking more than your body can handle can cause dangerously low blood sodium (exercise-associated hyponatremia), and that sports drinks and salt supplements do not prevent this if you overdrink.",
          "Fluid needs vary with the runner, conditions and effort. A personalised strategy is preferable to treating an electrolyte product as insurance.",
        ],
      },
      {
        heading: "What should I eat after a long run?",
        body: [
          "Better Health Channel describes around 20 to 25 g of high-quality protein within about 2 hours after exercise, along with carbohydrate. A further meal about 2 hours after exercise also fits recovery.",
          "Yogurt with fruit, a sandwich or rice with eggs are straightforward options. Prompt refuelling matters especially when another session follows within eight hours. There is no universal 30-minute deadline that makes a later meal worthless.",
        ],
      },
      {
        heading: "When should I practice race-day fueling?",
        body: [
          "Practice on training runs before race week. Try your chosen products, carrying setup and timing before relying on them in a race, and keep that plan familiar through the [marathon taper](/guides/marathon-taper).",
          "Check what the organiser supplies, including serving sizes. If you repeatedly struggle to eat or drink comfortably, seek individual advice rather than continually increasing your intake.",
        ],
      },
    ],
    faq: [
      {
        q: "How many gels should I carry?",
        a: "Divide the carbohydrate you plan to get from gels by the grams in each gel. Subtract anything supplied by drinks or food first. The worked example above shows the arithmetic; your personal target may differ.",
      },
      {
        q: "Do I have to use gels?",
        a: "No. Chews, sports drinks and familiar carbohydrate-containing foods are alternatives. Choose something you can carry and tolerate while running, and check the serving size.",
      },
      {
        q: "Does adding electrolytes make overdrinking safe?",
        a: "No. Sodium-containing drinks do not remove the risk of exercise-associated hyponatremia when you consume excessive fluid. Do not force fluids beyond your needs.",
      },
      {
        q: "Do I need to fuel on runs under an hour?",
        a: "For brief exercise under 45 minutes, the Australian Institute of Sport lists carbohydrate as not needed. For sustained high-intensity exercise of 45 to 75 minutes, it lists small amounts, including a mouth rinse.",
      },
    ],
    sources: [
      {
        label: "Australian Institute of Sport: carbohydrate targets during exercise",
        url: "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/sports-foods2/sports-drink/how-and-when-do-i-use-it",
      },
      {
        label: "Better Health Channel: pre-exercise meals and recovery nutrition",
        url: "https://www.betterhealth.vic.gov.au/health/healthyliving/sporting-performance-and-food",
      },
      {
        label: "Wilderness Medical Society: exercise-associated hyponatremia guidelines",
        url: "https://journals.sagepub.com/doi/full/10.1016/j.wem.2019.11.003",
      },
    ],
    relatedPlans: [
      "higdon-half-novice-1",
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
  },
  {
    slug: "marathon-taper",
    title: "Marathon Taper: How to Reduce Training Before Race Day",
    description: "How to reduce marathon training before race day, retain familiar sessions and adjust the taper when pain or illness changes your plans.",
    targetQuery: "marathon taper / how to taper for a marathon",
    updated: "2026-11-06",
    intro: [
      "A marathon taper reduces training before the race. Its purpose is to reduce accumulated fatigue while retaining familiar running. The right duration and reduction depend on the training you have done and how you are recovering.",
    ],
    sections: [
      {
        heading: "What does the evidence support?",
        body: [
          "A 2023 systematic review by Wang and colleagues found improved time-trial performance after tapering in endurance athletes. Reducing volume while maintaining some intensity and training frequency was effective in the included studies. These findings do not establish one ideal schedule for every recreational marathon runner.",
        ],
      },
      {
        heading: "Use the taper in your plan",
        body: [
          "Hal Higdon’s Novice 1 marathon plan reduces its long runs after the peak 20-mile run three weeks before race day. Treat that as one published example. Follow your chosen plan’s taper rather than combining percentage reductions from several different schedules.",
        ],
      },
      {
        heading: "Keep familiar running, with less total work",
        body: [
          "Shorter easy runs and small amounts of familiar race-pace work may fit a taper. Maintaining frequency means retaining your usual pattern where appropriate, not adding running days. Rest is appropriate when you are unwell or managing pain.",
        ],
        bullets: [
          "Reduce session length rather than adding a new workout to test fitness.",
          "Keep easy days easy; shorter distance is not a reason to race every run.",
          "Avoid unfamiliar strength work or a last-minute long run that leaves you sore.",
        ],
      },
      {
        heading: "Do not dismiss pain as taper nerves",
        body: [
          "A change in routine can feel unsettling, but pain, unusual fatigue or illness is not proof that the taper is working. Stop if running hurts and seek advice if pain persists. Adjust the race plan if symptoms make racing unsuitable.",
        ],
      },
      {
        heading: "Race week",
        body: [
          "Prepare your transport, kit and practiced fueling plan. Use familiar foods and leave time for sleep. A short shakeout is optional, not a required way to prevent stiffness. Review your pacing against recent training and conditions rather than using a calculator prediction as a promise.",
        ],
      },
    ],
    faq: [
      {
        q: "How much should I cut mileage during the marathon taper?",
        a: "Use the reductions in your own plan and count the race separately when comparing race-week mileage. Research supports reducing volume, but a single percentage cannot account for every runner’s previous workload and recovery.",
      },
      {
        q: "Should I still do speedwork during the taper?",
        a: "Some plans retain small amounts of familiar faster running while reducing total work. Do not add a new hard session or force one through pain or illness.",
      },
      {
        q: "Why do I feel terrible and slow during the taper?",
        a: "There can be several reasons, including fatigue, illness or changes in routine. Do not assume symptoms are normal “taper madness.” Rest or seek advice when symptoms persist or concern you.",
      },
      {
        q: "Can I ruin my marathon with a bad taper?",
        a: "A taper is one part of preparation, not a verdict on your race. Avoid cramming missed training and adjust expectations if your health or training has changed.",
      },
    ],
    relatedPlans: [
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
    sources: [
      {
        label: "Wang et al. (2023) — tapering and endurance performance: systematic review and meta-analysis",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10171681/",
      },
      {
        label: "Hal Higdon — Novice 1 Marathon: 18-week plan and starting workload",
        url: "https://www.halhigdon.com/training-programs/marathon-training/novice-1-marathon/",
      },
      {
        label: "NHS — running injuries: when to stop and seek advice",
        url: "https://www.nhs.uk/live-well/exercise/knee-pain-and-other-running-injuries/",
      },
    ],
  },
  {
    slug: "hitting-the-wall-marathon",
    title: "How to Avoid Hitting the Wall in a Marathon",
    description: "What runners mean by hitting the wall, how to plan pacing and carbohydrate intake, and when a sudden slowdown needs medical attention.",
    targetQuery: "how to avoid hitting the wall in a marathon / bonking",
    updated: "2026-11-06",
    intro: [
      "“Hitting the wall” describes a marked loss of pace or energy during a long race. Limited carbohydrate availability can contribute, but fatigue, conditions and illness can also affect how you feel. There is no guaranteed mile at which it happens or strategy that prevents every late-race slowdown.",
    ],
    sections: [
      {
        heading: "Pacing and preparation",
        body: [
          "Choose a pace supported by recent training and adjust for the course and weather. Avoid treating a calculator prediction as proof that you can sustain that pace for a marathon. A controlled start leaves room to reassess; it cannot guarantee a strong finish.",
        ],
      },
      {
        heading: "Plan carbohydrate by time, not mile markers",
        body: [
          "The Australian Institute of Sport lists 30–60 grams of carbohydrate per hour for endurance exercise lasting one to two-and-a-half hours, and up to 90 grams per hour for longer events using suitable mixed carbohydrate sources. These are general targets to practice and individualize, not a requirement to start at the upper limit.",
        ],
      },
      {
        heading: "Calculate your gel supply",
        body: [
          "Count carbohydrate from drinks and food as well as gels. For example, a practiced target of 40 grams per hour over four hours requires 160 grams. If gels supply all of it and each contains 20 grams, that is eight gels. There is no universal four-to-six-gel recommendation.",
        ],
        bullets: [
          "Check serving sizes and what the aid stations provide.",
          "Practice manageable amounts on long runs before relying on them in a race.",
          "Plan regular intake from early in the event, using elapsed time rather than a fixed mile.",
        ],
      },
      {
        heading: "Hydration is a separate decision",
        body: [
          "Carry or arrange access to fluids without forcing a fixed amount beyond your needs. Wilderness Medical Society guidance identifies overdrinking as a major cause of exercise-associated hyponatremia; electrolytes do not make excessive drinking safe.",
        ],
      },
      {
        heading: "If you suddenly feel unwell",
        body: [
          "Slow or stop and seek race medical support if symptoms are severe, unusual or not settling. Do not assume confusion, collapse or inability to continue is simply low fuel. In heat, confusion or loss of consciousness can indicate heat stroke and requires emergency help and rapid cooling. Finishing the race is secondary to getting help.",
        ],
      },
    ],
    faq: [
      {
        q: "Can you recover from hitting the wall mid-race?",
        a: "Slowing down and taking practiced fuel may help ordinary fatigue, but there is no guaranteed recovery or finish. Severe or unusual symptoms need medical assessment, not instructions to keep going.",
      },
      {
        q: "How many gels should I take in a marathon?",
        a: "Calculate from your practiced carbohydrate target, expected duration and gel label, subtracting carbohydrate from drinks and food. The worked example above illustrates the arithmetic, not your personal prescription.",
      },
      {
        q: "Is hitting the wall the same as bonking?",
        a: "Runners often use both terms for a major loss of energy. Neither is a medical diagnosis or a reliable way to distinguish low fuel from another cause of feeling unwell.",
      },
      {
        q: "Does hitting the wall only happen in marathons?",
        a: "Marked fatigue can occur in many endurance events. Duration, effort, preparation and conditions matter more than a particular race distance.",
      },
    ],
    relatedPlans: [
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
    sources: [
      {
        label: "Australian Institute of Sport — carbohydrate intake by exercise duration",
        url: "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/sports-foods2/sports-drink/how-and-when-do-i-use-it",
      },
      {
        label: "Wilderness Medical Society (2020) — exercise-associated hyponatremia guidelines, 2019 update",
        url: "https://journals.sagepub.com/doi/full/10.1016/j.wem.2019.11.003",
      },
      {
        label: "CDC / NIOSH — heat illness symptoms and first aid",
        url: "https://www.cdc.gov/niosh/heat-stress/about/illnesses.html",
      },
    ],
  },
  {
    slug: "running-in-heat",
    title: "How to Run in the Heat: Summer Running Tips That Actually Work",
    description: "Adjust running in hot weather without fixed pace formulas, plan access to fluids, and recognize heat illness warning signs.",
    targetQuery: "running in heat / summer running tips / how to run in hot weather",
    updated: "2026-11-06",
    intro: [
      "Hot conditions can make a familiar run feel much harder. Temperature alone cannot tell you a safe pace: humidity, sun, airflow, effort and your health also matter. Change the session or move indoors when conditions make the original plan unsuitable.",
    ],
    sections: [
      {
        heading: "Adjust the session, not just the pace",
        body: [
          "Use a conversational effort for an easy run and allow it to be slower or shorter. There is no dependable rule that every runner should add a fixed number of seconds per mile for each rise in temperature. A pace calculator does not account for today’s heat exposure.",
        ],
        bullets: [
          "Check local heat and air-quality warnings before leaving.",
          "Choose a cooler time or a shaded route with an easy way to stop.",
          "Replace a hard workout with an easier session, an indoor option or rest when needed.",
        ],
      },
      {
        heading: "Plan fluid access without forcing intake",
        body: [
          "Have drinks available during longer outings and account for your own needs. The Wilderness Medical Society advises avoiding overdrinking; thirst can guide intake during exercise. Sodium-containing drinks do not prevent exercise-associated hyponatremia if you consume excessive fluid. Do not treat headache or nausea as proof that you simply need more water.",
        ],
      },
      {
        heading: "Do not use acclimatization as a reason to ignore conditions",
        body: [
          "Being accustomed to warm weather does not eliminate heat illness risk. Introduce exposure cautiously and keep the option to stop or move indoors. Training outdoors in heat does not guarantee better performance at a later cool-weather race.",
        ],
      },
      {
        heading: "Warning signs and what to do",
        body: [
          "CDC guidance lists headache, nausea, dizziness and weakness among signs of heat illness. Stop exercising, move to a cool place and get help. Do not run alone onward to see whether symptoms pass.",
        ],
        bullets: [
          "Possible heat exhaustion: stop, cool down and obtain medical evaluation. Small sips of water may be appropriate if the person is alert and able to swallow.",
          "Confusion, collapse, seizures or loss of consciousness: call emergency services immediately, stay with the person and begin rapid cooling with cold water or wet cloths while help arrives. Do not give drinks to someone who is confused or unconscious.",
          "Heat stroke can occur with heavy sweating. Do not wait for sweating to stop or for a thermometer reading before seeking emergency help.",
        ],
      },
    ],
    faq: [
      {
        q: "How much slower should I run in the heat?",
        a: "There is no universal pace adjustment. Keep the intended effort manageable, shorten the run or choose a cooler setting. Slow running does not by itself make dangerous conditions safe.",
      },
      {
        q: "Is it safe to do speedwork in hot weather?",
        a: "That depends on the conditions and the runner. Check local warnings and change or postpone the session when heat makes it unsuitable; there is no single temperature threshold that guarantees safety.",
      },
      {
        q: "Should I use a treadmill in summer?",
        a: "A cool indoor setting can be a useful alternative. Check ventilation and temperature there too; being indoors does not automatically remove heat exposure.",
      },
      {
        q: "How do I stay hydrated for an early morning long run?",
        a: "Plan access to drinks and use a strategy you have practiced. Do not force a fixed pre-run volume or assume that adding electrolytes protects you from overdrinking.",
      },
      {
        q: "Will summer heat training make me faster in fall?",
        a: "Not necessarily. Heat adaptation and later race performance are different questions. Choose training you can recover from rather than seeking heat exposure as a promised shortcut.",
      },
    ],
    relatedPlans: [
      "base-building-4-week",
      "higdon-marathon-novice-1",
      "higdon-half-novice-1",
    ],
    sources: [
      {
        label: "CDC / NIOSH — heat illness symptoms and first aid",
        url: "https://www.cdc.gov/niosh/heat-stress/about/illnesses.html",
      },
      {
        label: "CDC — heat, health and planning outdoor activity",
        url: "https://www.cdc.gov/extreme-heat/signs-symptoms/index.html",
      },
      {
        label: "Wilderness Medical Society (2020) — exercise-associated hyponatremia guidelines, 2019 update",
        url: "https://journals.sagepub.com/doi/full/10.1016/j.wem.2019.11.003",
      },
    ],
  },
  {
    slug: "strength-training-for-runners",
    title: "Strength Training for Runners: What to Do and When",
    description: "How to add strength training to your running plan — which exercises matter most, how often to lift, and when to schedule it so it helps rather than hurts.",
    targetQuery: "strength training for runners",
    updated: "2026-11-06",
    intro: [
      "Strength training can complement running, but it is not a guarantee against injury. Research on running economy and performance should not be read as proof that a particular exercise prevents knee, hip or Achilles problems.",
    ],
    sections: [
      {
        heading: "What does the evidence show?",
        body: [
          "Blagrove and colleagues’ 2018 review found improvements in running economy and some performance measures in many, but not all, included studies. The programmes involved runners with prior experience and several types of strength work. These results do not prove that any short bodyweight circuit produces the same benefit.",
        ],
      },
      {
        heading: "Choose a manageable set of movements",
        body: [
          "The following are exercise options, not a prescription for treating pain. Choose loads and variations you can control; a qualified professional can help with technique or individual limitations.",
        ],
        bullets: [
          "Squats or split squats for lower-body strength.",
          "Glute bridges or hip thrusts for hip extension.",
          "Romanian deadlifts for a hip-hinge movement.",
          "Calf raises for calf strength.",
          "Planks or dead bugs for trunk exercises.",
        ],
      },
      {
        heading: "Fit sessions around your running",
        body: [
          "Two sessions per week is one practical starting arrangement, not a minimum everyone must meet. Begin with a small amount of work and observe how it affects your next runs. Avoid adding several demanding exercises at the same time as increasing running load.",
        ],
      },
      {
        heading: "Adjust timing to recovery",
        body: [
          "You can place strength work after a run or in a separate session. Protect the workouts that matter most to you, and allow more recovery if lifting leaves you sore. There is no universal 48-hour recovery rule or requirement to stop all lifting exactly two weeks before a race.",
        ],
      },
      {
        heading: "Build the habit before increasing the load",
        body: [
          "Start with familiar, controllable movements and add resistance or sets when the current work feels manageable. A short session can establish a habit, but its benefits depend on what you do and how you progress. Stop exercises that provoke pain and seek advice for persistent symptoms.",
        ],
      },
    ],
    faq: [
      {
        q: "Will strength training make me heavier and slower?",
        a: "Not necessarily. The review cited below did not generally find adverse body-composition changes, but individual responses and programmes differ. Avoid promising either weight gain or no weight gain from a generic routine.",
      },
      {
        q: "Can I strength train every day?",
        a: "Daily hard work on the same muscles is not necessary for a beginner routine. Space sessions so you can recover and maintain technique, and adjust for the rest of your training.",
      },
      {
        q: "What if I only have 20 minutes?",
        a: "Use a small selection of movements you can perform with control. Twenty minutes can be useful, but it is not a proven dose that captures most of the benefits for every runner.",
      },
      {
        q: "Do I need gym equipment?",
        a: "Bodyweight movements or simple resistance can be a starting point. Progression may call for additional equipment or guidance depending on your goal.",
      },
    ],
    relatedPlans: [
      "base-building-4-week",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
    sources: [
      {
        label: "Blagrove et al. (2018) — strength training and distance-running performance: systematic review",
        url: "https://pubmed.ncbi.nlm.nih.gov/29249083/",
      },
      {
        label: "NHS — running injuries: when to stop and seek advice",
        url: "https://www.nhs.uk/live-well/exercise/knee-pain-and-other-running-injuries/",
      },
    ],
  },
  {
    slug: "running-cadence",
    title: "What Is Running Cadence? Meaning and How to Measure It",
    description:
      "Learn how to count running cadence, why 180 steps per minute is not a universal target, and how to test a small change without overhauling your stride.",
    targetQuery: "running cadence / cadence running / steps per minute running",
    updated: "2026-11-26",
    intro: [
      "Running cadence is the number of steps you take in a minute. It is easy to measure, but a number on your watch cannot tell you by itself whether your stride is efficient, whether you are overstriding, or whether you will get injured.",
      "Use cadence as a description of how you run at a particular pace. If you have a reason to explore a change, compare like with like and test a small adjustment rather than chasing the familiar 180-steps-per-minute number.",
    ],
    sections: [
      {
        heading: "What is cadence in running?",
        body: [
          "Cadence in running is your step rate: the total number of times your feet hit the ground in one minute, counted as steps per minute (spm). A watch counts both feet; if you count one foot by hand, double it.",
          "Cadence is the total number of foot contacts per minute. A watch usually reports this as steps per minute; a manual count of one foot needs to be doubled to include both feet. If an app shows a number near half of what you expected, check whether it reports contacts from one foot or both.",
          "Cadence changes as you speed up, slow down, or run on a hill. A race reading and an easy-run reading are not interchangeable. Record the pace and terrain alongside the number if you want a useful comparison later.",
        ],
      },
      {
        heading: "Why 180 is not a target for everyone",
        body: [
          "The often-quoted 180 steps per minute came from observations of fast runners, not a trial that established the best rate for every body and pace. Your preferred cadence can be lower on an easy run than in a race without either number being a problem.",
          "A low reading alone does not diagnose overstriding. If you are comfortable and running consistently, there is no evidence-based reason to force your easy runs to 180 simply because another runner does.",
        ],
      },
      {
        heading: "What a small change might do",
        body: [
          "At a fixed speed, taking a few more steps usually shortens each step. In a treadmill study of 45 recreational runners, increasing preferred step rate by 5% or 10% reduced some measures of knee loading; a 10% increase also reduced some hip-loading measures. That is a short-term biomechanics result, not proof that every runner will avoid injury or race faster.",
          "A systematic review found much more evidence about immediate changes in mechanics than about injuries or performance. It concluded that the longer-term effects of changing step rate remain uncertain. This is why a cadence experiment should start with a specific question about your own running, not a promised outcome.",
        ],
      },
      {
        heading: "How to measure it on an ordinary run",
        body: [
          "On a flat stretch after you have settled into an easy pace, count each time your right foot lands for 30 seconds. Multiply by four: 42 right-foot contacts in 30 seconds is about 168 total steps per minute. Repeat once during the same run; a short manual count is only an estimate.",
          "If your watch reports cadence, compare its reading with your count and check the units. For a later comparison, use a similar easy pace and route, not a hill workout or a sprint finish. Note how the pace felt as well as the number.",
        ],
      },
      {
        heading: "A cautious way to test a change",
        body: [
          "First decide what you want to learn. If you notice that you reach far in front of your body or a coach has suggested a gait change, try a brief comparison on an easy, flat run. Keep the pace about the same, take slightly quicker, shorter steps for a minute or two, then return to your usual stride. A metronome can help, but it is optional.",
          "You could try about 5% above your usual easy-run rate as an experiment, not a goal you must keep: 168 steps per minute would become about 176. Research has used changes of this size to study mechanics, but it has not established a universal prescription. Notice whether the change feels smooth or forced. Stop if it causes discomfort; if pain is persistent, seek advice from a qualified clinician or running professional rather than self-prescribing a form fix.",
        ],
        bullets: [
          "Measure your usual easy-run cadence at a steady pace.",
          "Try a short interval of slightly quicker steps without speeding up.",
          "Compare comfort and effort as well as the number.",
          "Return to your usual stride if the change feels awkward or painful.",
        ],
      },
      {
        heading: "What to do after the experiment",
        body: [
          "If a small change felt natural and served a clear purpose, you can revisit it in short easy-run intervals and compare at the same pace. If it did not, leave the number alone. There is no required adaptation schedule and no particular cadence you must reach.",
          "If your main goal is preparing for a race, choose a training plan that fits your current running and available days instead of using cadence as the plan. The related base-building, beginner 5K and bridge-to-10K plans below offer different starting points. A coach can help you decide whether form work belongs in your training at all.",
        ],
      },
    ],
    faq: [
      {
        q: "What is cadence in running?",
        a: "Cadence in running is how many steps you take per minute, counting both feet. Count one foot's landings for 30 seconds and multiply by four. There is no single right number; it changes with pace and terrain.",
      },
      {
        q: "What is a good running cadence?",
        a: "There is no single good number for every runner and pace. Record your own easy-run baseline, compare it at a similar speed and terrain, and do not treat 180 as a pass mark.",
      },
      {
        q: "Does a higher cadence make you faster?",
        a: "Not automatically. Studies show some short-term changes in mechanics when runners increase step rate at a fixed speed, but evidence is insufficient to conclude that changing cadence improves race performance.",
      },
      {
        q: "Can cadence tell me if I am overstriding?",
        a: "No. A steps-per-minute reading does not show where your foot lands relative to your body. Pace and terrain also change the number. If you have persistent pain or a specific gait concern, ask a qualified professional to assess the whole picture.",
      },
      {
        q: "Should I think about cadence on every run?",
        a: "No. A short check during a steady easy run is enough to establish a baseline. If you are testing a change, keep it brief and return your attention to the run rather than watching the number constantly.",
      },
      {
        q: "Do I need a watch to measure cadence?",
        a: "No. Count one foot's landings for 30 seconds on a steady stretch and multiply by four to estimate total steps per minute. You can repeat the count for a more useful baseline.",
      },
    ],
    relatedPlans: ["base-building-4-week", "couch-to-5k", "bridge-to-10k"],
    sources: [
      {
        label: "Heiderscheit et al. (2011), Effects of step rate manipulation on joint mechanics during running",
        url: "https://pubmed.ncbi.nlm.nih.gov/20581720/",
      },
      {
        label: "Anderson et al. (2022), What is the effect of changing running step rate on injury, performance and biomechanics?",
        url: "https://pubmed.ncbi.nlm.nih.gov/36057913/",
      },
    ],
  },
  {
    slug: "run-walk-method",
    title: "The Run/Walk Method: How to Use Planned Walk Breaks",
    description: "How to choose and practice run/walk intervals, use them in races and understand the limits of claims about speed and injury prevention.",
    targetQuery: "run walk method / Jeff Galloway run walk intervals / walk breaks running",
    updated: "2026-11-30",
    intro: [
      "Run/walk training alternates running with planned walking intervals. It can make a session more manageable and is one way to build a running routine. Walking breaks do not guarantee a faster finish, protection from injury or a safe return after injury.",
      "If you want help choosing a ratio you can repeat, a [running coach for beginners](/coaching/focus/beginners) is one place to ask.",
    ],
    sections: [
      {
        heading: "Choose a ratio you can repeat",
        body: [
          "As an example, try a short easy jog followed by a longer walk, then repeat only while the effort stays manageable. One minute of jogging and two minutes of walking is an option, not a tested prescription for every beginner. Shorten the jog or extend the walk if needed.",
        ],
      },
      {
        heading: "Use a published beginner progression",
        body: [
          "NHS Couch to 5K is a nine-week example with three weekly sessions and rest days between runs. You can repeat weeks rather than forcing progress on a calendar. If returning from injury, follow individual rehabilitation guidance instead of assuming walk breaks make any workload suitable.",
        ],
      },
      {
        heading: "What does marathon research tell us?",
        body: [
          "In a randomized study of 42 non-elite marathon runners, Hottenrott and colleagues found no statistically significant finish-time difference between run/walk and continuous-running groups. The run/walk group reported less muscle pain and fatigue, but the strategy did not reduce the measured cardiovascular stress. That small study does not prove an injury-prevention benefit or equal performance for every runner.",
        ],
      },
      {
        heading: "Practice before using it in a race",
        body: [
          "Test your intervals on training outings and include the walking time when calculating average pace. Check race cutoffs, including intermediate checkpoints. Move aside before slowing so other runners can pass; there is no universal six-hour definition of completing a marathon.",
        ],
      },
      {
        heading: "Change one part at a time",
        body: [
          "If you want longer running intervals, extend them gradually while keeping the rest of the session manageable. You do not have to eliminate walking. Compare how you feel and recover, without treating one good session as proof of a faster or safer method.",
        ],
      },
    ],
    faq: [
      {
        q: "What run/walk ratio should I start with?",
        a: "Choose short running segments you can repeat comfortably, with enough walking recovery. One minute running and two minutes walking is an example to adjust, not a universal starting requirement.",
      },
      {
        q: "Can I run a marathon with walk breaks?",
        a: "Yes, provided your preparation and average pace suit the event and its cutoffs. A ratio alone does not establish readiness or guarantee that you will finish.",
      },
      {
        q: "Will walk breaks make me faster?",
        a: "They may help you manage effort, but they also take time. Practice the full strategy and assess your own response; research does not establish a universal speed advantage.",
      },
      {
        q: "Can I use run/walk on every run?",
        a: "You can use it wherever it suits your session. Count total time and distance, and do not treat walking breaks as a reason to ignore pain or fatigue.",
      },
    ],
    relatedPlans: [
      "couch-to-5k",
      "higdon-half-novice-1",
      "higdon-marathon-novice-1",
    ],
    sources: [
      {
        label: "NHS — Couch to 5K: nine-week schedule and rest days",
        url: "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/",
      },
      {
        label: "Hottenrott et al. (2016) — randomized marathon run/walk study: finish times, fatigue and cardiac stress",
        url: "https://pubmed.ncbi.nlm.nih.gov/25467199/",
      },
      {
        label: "NHS — running injuries: when to stop and seek advice",
        url: "https://www.nhs.uk/live-well/exercise/knee-pain-and-other-running-injuries/",
      },
    ],
  },
  {
    slug: "negative-splits",
    title: "Negative Splits: How to Run the Second Half of a Race Faster",
    description: "What negative splits mean, how to calculate equal-distance halves and how to practice pacing without assuming a faster second half always gives the best result.",
    targetQuery: "negative splits running / how to run negative splits in a race",
    updated: "2026-11-06",
    intro: [
      "A negative split means covering the second half of a race faster than the first. It is one pacing option, not a guarantee of your best possible time. Course profile, weather, race distance and fitness affect whether it makes sense.",
    ],
    sections: [
      {
        heading: "Compare equal distances",
        body: [
          "For a marathon, compare the first 21.0975 kilometres with the second 21.0975 kilometres. In a 5K, compare two 2.5-kilometre halves. A fast final kilometre alone does not establish a negative split. Equal half-times are even splits; a slower second half is a positive split.",
        ],
      },
      {
        heading: "A worked example",
        body: [
          "A runner aiming for a four-hour marathon could cover the first half in 2:01 and the second in 1:59. Those equal-distance splits add up to four hours and make the second half two minutes quicker. This is arithmetic, not evidence that those splits are right for your race.",
        ],
      },
      {
        heading: "Choose a goal supported by training",
        body: [
          "Use recent running to assess a realistic overall target. Anystride’s calculator can help with pace arithmetic, but it cannot determine the best race strategy for your course or readiness. Avoid starting too hard simply to bank time for later.",
          "Muñoz-Pérez and colleagues’ analysis of the 2017 Berlin Marathon describes pacing patterns among finishers under 3:30. Observations from that selected group cannot establish that prescribing a negative split will improve every runner’s result.",
        ],
      },
      {
        heading: "Account for the course",
        body: [
          "A downhill first half and uphill second half may call for slower later splits at a similar effort. Heat or wind can change during a race too. Do not force acceleration to satisfy a split target when conditions or symptoms call for slowing.",
        ],
      },
      {
        heading: "Practice without changing every easy run",
        body: [
          "Try controlled pacing within a session your plan already includes. Note how a restrained start affects the later part. Keep easy runs easy; practicing pacing does not require turning every long run into a fast finish.",
        ],
      },
    ],
    faq: [
      {
        q: "What is a negative split in running?",
        a: "Covering the second half of the distance in less time than the first. For example, marathon halves of 2:10 and 2:07 produce a 4:17 finish and a three-minute negative split.",
      },
      {
        q: "Are negative splits better than even splits?",
        a: "There is no best strategy for every runner and course. Both can be useful planning options; a slower second half is not automatically a pacing failure.",
      },
      {
        q: "How much faster should the second half be?",
        a: "There is no universal number of minutes or seconds per mile. Work from your overall goal and the demands of the course, rather than prescribing the same difference for a 5K and a marathon.",
      },
      {
        q: "Can beginners use negative splits?",
        a: "They can practice a controlled start and reassess later, but do not need a faster second half to have a successful race. Finishing comfortably may be a more useful goal.",
      },
    ],
    sources: [
      {
        label: "Muñoz-Pérez et al. (2020) — observational pacing analysis of sub-3:30 Berlin Marathon finishers",
        url: "https://pubmed.ncbi.nlm.nih.gov/32722683/",
      },
    ],
    relatedPlans: [
      "higdon-half-novice-1",
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
  },
  {
    slug: "what-is-a-tempo-run",
    title: "What Is a Tempo Run? Effort, Pace and Workout Examples",
    description: "Understand threshold-style tempo runs, distinguish them from marathon-pace sessions and use pace estimates without treating them as exact prescriptions.",
    targetQuery: "what is a tempo run / tempo run workout",
    updated: "2026-11-06",
    intro: [
      "A tempo run is a sustained, controlled harder effort. The term varies between plans: here it means threshold-style running, while some coaches use “tempo” for longer steady or marathon-pace runs. Read the session description before choosing a pace.",
    ],
    sections: [
      {
        heading: "What does threshold effort mean?",
        body: [
          "In Jack Daniels’ framework, threshold effort is roughly the intensity you could race for an hour under good conditions. It should be controlled rather than all-out. It is not the same fixed distance pace for everyone.",
        ],
      },
      {
        heading: "Continuous tempo or cruise intervals",
        body: [
          "Daniels describes continuous threshold running and repetitions with short recoveries. A continuous 20-minute threshold segment is one example in that system, not a requirement for new runners. Total harder running should fit the wider plan.",
        ],
      },
      {
        heading: "A practical session outline",
        body: [
          "For a runner already accustomed to harder sessions, an example is an easy warmup, a controlled tempo segment and easy running afterward. Shorten the harder portion or use the repetitions in your plan when a continuous effort is too demanding. These are workout examples, not claims that a cooldown prevents soreness.",
        ],
      },
      {
        heading: "Use estimates with judgment",
        body: [
          "Enter a recent result into the Anystride calculator for an estimated threshold pace. Its model is not a direct measurement of your lactate threshold. Adjust for heat, hills, fatigue and current effort instead of forcing a number or subtracting a fixed number of seconds from easy pace.",
        ],
      },
      {
        heading: "Fit it into the week",
        body: [
          "A tempo session counts as harder work. Leave room to recover and account for the long run and any other demanding sessions. Beginners can build a repeatable easy-running routine first; a weekly tempo run is not necessary for everyone.",
        ],
      },
      {
        heading: "Marathon pace is a different target",
        body: [
          "A session labelled marathon-pace tempo may be slower and longer than threshold work. Follow the plan’s intended intensity rather than substituting threshold pace for every workout called tempo.",
        ],
      },
    ],
    faq: [
      {
        q: "How fast should my tempo pace be?",
        a: "Use the intensity specified by your plan. For threshold-style work, a recent race can inform an estimate, but there is no exact universal offset from your 10K or easy pace.",
      },
      {
        q: "How long should a tempo run be?",
        a: "The harder segment depends on your training and the workout’s purpose. A 20-minute segment is one established example, not a minimum dose or an appropriate first workout for everyone.",
      },
      {
        q: "How often should I do tempo workouts?",
        a: "Follow a plan that fits your experience and recovery. Adding a tempo run on top of an already demanding week may be less useful than adjusting an existing session.",
      },
      {
        q: "What is the difference between tempo runs and intervals?",
        a: "Tempo often means sustained controlled effort; intervals divide work into repetitions and recovery. Threshold work can itself use intervals, so pace, duration and recovery matter more than the label.",
      },
    ],
    relatedPlans: [
      "higdon-10k-intermediate",
      "higdon-half-intermediate-1",
      "pfitzinger-18-55",
    ],
    sources: [
      {
        label: "Jack Daniels / V.O2 — definitions of easy, marathon, threshold, interval and repetition training",
        url: "https://vdoto2.com/learn-more/training-definitions",
      },
    ],
  },
  {
    slug: "rest-days-for-runners",
    title: "How Many Rest Days Per Week Do Runners Need?",
    description:
      "How many rest days runners actually need, when to take them, and the difference between rest and active recovery — for every training level.",
    targetQuery: "how many rest days per week running / do runners need rest days",
    updated: "2026-11-30",
    intro: [
      "Rest days are where the fitness actually happens. Running creates microscopic damage to muscle fibers; your body repairs and rebuilds them stronger during recovery. Skip the rest and you compound that damage faster than your body can adapt — the most common path to overuse injury and stalled progress.",
      "How many rest days you need depends on your experience, weekly mileage, and how hard you're training. Here's the framework most coaches use, and how to tell when you need more.",
    ],
    sections: [
      {
        heading: "How many days should you wait between runs?",
        body: [
          "The NHS Couch to 5K plan has beginners running 3 times a week, with rest days in between. How many days you wait still depends on your experience, weekly mileage and how hard the sessions are.",
        ],
      },
      {
        heading: "What actually happens on a rest day",
        body: [
          "Your body is not idle on rest days. Muscle fibers repair and grow stronger. Glycogen stores refill. The cardiovascular adaptations triggered by your hard runs consolidate. Growth hormone — which drives most of these repairs — peaks during sleep and low-activity periods, not during the runs themselves.",
          "This is why two runners logging the same mileage can diverge sharply over a season: the one who rests well adapts faster and gets fitter; the one who pushes through every day accumulates fatigue faster than their body can absorb it. More running is not always better running.",
        ],
      },
      {
        heading: "How many rest days by experience level",
        body: [
          "There is no single right number, but experience level is the most reliable guide:",
        ],
        bullets: [
          "Beginners (first 6 to 12 months): 2 to 3 rest days per week. New runners have lower adaptive capacity and need longer recovery between sessions. Couch to 5K deliberately spaces its three weekly runs with rest days in between — that structure is not accidental.",
          "Intermediate runners (1 to 3 years consistent training): 1 to 2 rest days per week. After a year of consistent running, the body tolerates more and recovers faster. A fifth or sixth day can be added, but should stay genuinely easy.",
          "Advanced runners: some run every day, but at high volumes true rest days are often replaced by very short easy runs of 20 to 30 minutes — a shakeout that keeps the legs moving without adding meaningful stress. The rest still exists; it's just distributed differently.",
        ],
      },
      {
        heading: "Rest vs. active recovery: they are not the same",
        body: [
          "A rest day doesn't require lying still. Light walking, easy cycling, swimming, yoga, or mobility work sends blood to sore muscles without adding running-specific impact. This is active recovery — and for many runners it leaves them feeling better the next day than complete inactivity does.",
          "The key distinction: a 45-minute easy bike ride rests your joints and tendons from the repeated impact of running while keeping your cardiovascular system warm. Whether that counts as a 'rest day' depends on what you're recovering from. If your legs are sore after a long run, gentle movement often helps. If you're fighting a niggle or have several hard days coming, full rest is the right choice.",
        ],
      },
      {
        heading: "When to take extra rest days",
        body: [
          "Your plan's rest days are a floor, not a ceiling. Take additional rest when any of these apply:",
        ],
        bullets: [
          "After a long run or race. The long run is the most demanding session in most training weeks — rest the following day as a default, especially in marathon plans.",
          "When your legs feel heavier than usual. Fatigue beyond normal soreness — sluggish easy runs, declining motivation, elevated resting heart rate — is a signal your body needs more time, not more miles.",
          "When something hurts. Pain that persists past the first mile, or that changes how you run, needs rest. Running through warning signals is how minor irritations become injuries that cost weeks, not days.",
          "After a stressful week of life, not just training. Sleep debt, illness, and stress all slow recovery. Fitness responds to total life load, not just training load.",
        ],
      },
      {
        heading: "How rest days fit into popular training plans",
        body: [
          "The major marathon and half-marathon plans treat rest as a built-in variable, not an optional extra:",
          "Hal Higdon Novice plans include one or two dedicated rest days per week plus an optional cross-training day. The rest is deliberately placed after long runs and before the next quality session — following the plan means following the recovery, not just the run days.",
          "Pfitzinger 18/55 runs six days per week with one rest day. This is a high-volume plan for runners already training consistently; the single weekly rest day is not a concession but a structural choice that lets the other six days carry real load.",
          "Hansons Marathon Method also runs six days per week. In a plan built around cumulative fatigue, that one rest day matters more, not less — it is the pressure valve that keeps the system functional over 18 weeks.",
          "The base-building-4-week plan, which many runners use before committing to a full race plan, runs four or five days per week. That window is an ideal time to experiment and find your personal sweet spot before the demands of full marathon training begin.",
        ],
      },
      {
        heading: "A note on overtraining",
        body: [
          "Overtraining — a clinical state of accumulated fatigue that impairs performance despite continued training — is far less common than under-recovering. Most runners who think they're overtrained are simply under-sleeping, under-fueling, or training harder than their current base supports.",
          "The fix for most runners is not a more sophisticated training plan. It's consistent rest days, consistent sleep, and consistent fueling. The anystride pace calculator can help you check whether your easy run pace matches your actual current fitness level — running easy days too fast is one of the most common reasons runners feel chronically tired despite doing everything else right.",
        ],
      },
    ],
    faq: [
      {
        q: "What should I do on a rest day?",
        a: "Anything low-impact: walking, light stretching, foam rolling, yoga, or easy swimming. The goal is to let your running muscles recover while staying mobile. Avoid long hikes or anything that leaves your legs significantly fatigued the next morning.",
      },
      {
        q: "Is it bad to run every day?",
        a: "For most recreational runners, yes — running every day without adequate recovery accumulates fatigue faster than the body adapts, increasing injury risk. Some experienced runners do run every day, but they keep most of those days very short and very easy, effectively using them as active recovery. If you're not at that level yet, scheduled rest days will make your harder runs better, not just your recovery days easier.",
      },
      {
        q: "How long does it take to recover from a long run?",
        a: "A 10-mile long run typically needs 24 to 48 hours of recovery before another quality effort. A 20-mile marathon long run can leave residual fatigue for 48 to 72 hours or more. Most training plans schedule the long run at the end of the week precisely so the following day's rest coincides with the highest recovery demand.",
      },
      {
        q: "Can I do strength training on a rest day from running?",
        a: "Yes, with one caveat: heavy leg sessions the day before a key run or long run will show up in your legs. Scheduling strength work on the same day as an easy run — run first, then lift — concentrates fatigue into fewer days and leaves dedicated recovery days genuinely clear. A light upper-body or core session on a running rest day is generally fine.",
      },
      {
        q: "How do I know if I need more rest days?",
        a: "The clearest signals: easy runs feel harder than they should, your resting heart rate is elevated, motivation drops persistently, or performance on key workouts is declining despite consistent training. Any one of these warrants adding a rest day this week. Two or more suggest stepping back for several days and reassessing.",
      },
    ],
    relatedPlans: [
      "couch-to-5k",
      "base-building-4-week",
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
    sources: [
      {
        label: "NHS — Couch to 5K: three runs a week with rest days in between",
        url: "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/",
      },
    ],
  },
  {
    slug: "treadmill-vs-outdoor-running",
    title: "Treadmill vs Outdoor Running: Which Is Better for Training?",
    description:
      "Treadmill vs outdoor running compared: effort at each pace, the 1% incline study, stride differences, and when each one fits your training plan.",
    targetQuery: "treadmill vs outdoor running / is treadmill running the same as outside",
    updated: "2026-11-26",
    tldr:
      "Neither is better for every run. Pick the treadmill when you need a set pace, a safe place to run in the dark or on icy days, or a hill you don't have. Pick outdoor running when you are training for a road race, because only the road gives you its wind, turns and surfaces. Most runners in a plan do best with both.",
    intro: [
      "**Short answer:** Treadmill vs outdoor running is closer than most people think. A 2020 review of 33 studies with 494 runners found most stride measures were the same on both. The main gap is effort at faster paces: with no air resistance, a treadmill at 0% incline cost less energy than the road at about 7:10 per mile and faster in one study.",
      "Use the treadmill for control and the road for race practice. The rest of this guide shows when each one wins and how to set the belt so your effort matches.",
    ],
    sections: [
      {
        heading: "Treadmill vs outdoor running at a glance",
        body: [],
        table: {
          columns: ["", "Treadmill", "Outdoor"],
          rows: [
            ["Pace control", "Belt holds the pace you set", "You hold it yourself"],
            ["Air resistance", "None, so slightly easier at faster paces", "Wind and air add cost"],
            ["Surface and turns", "Flat, the same every step", "Hills, camber, turns, curbs"],
            ["Weather and light", "Indoors, any hour", "Depends on conditions"],
            ["Race practice for road events", "Limited", "Direct"],
          ],
        },
      },
      {
        heading: "Is it easier to run outside or on a treadmill?",
        body: [
          "At easy paces, about the same. At faster paces, the treadmill is a little easier unless you add incline. In Jones and Doust's 1996 study, nine trained male runners ran 6-minute bouts. At 2.92 and 3.33 m/s (about 9:11 and 8:03 per mile), road running cost the same oxygen as the treadmill at 0% or 1%. At 3.75 m/s (about 7:09 per mile) only 1% matched the road. At the two faster speeds, 1% or 2% matched, and at 5.0 m/s (about 5:22 per mile) the road fell between 1% and 2%.",
          "That is a small study of short bouts in one group of runners. Room heat, airflow and belt calibration can change how a pace feels, so check your effort as well as the display.",
        ],
      },
      {
        heading: "Treadmill pace vs road pace",
        body: [
          "A treadmill pace and a road pace are not a promise of the same effort. Three things cause most of the gap:",
        ],
        bullets: [
          "**Incline.** For easy running, 0% to 1% is close to the road in the study above. For tempo and faster work, 1% gets you nearer.",
          "**Calibration.** Belts vary. If your watch and the display disagree, run by feel and heart rate rather than either number.",
          "**Heat.** Indoors there is less moving air to cool you. A fan and fluids help the same pace feel like the road.",
        ],
      },
      {
        heading: "Does your stride change on a treadmill?",
        body: [
          "Less than most runners expect. Van Hooren and colleagues (2020) pooled 33 crossover studies and found most stride and force measures did not differ. A few did: on the treadmill, the foot landed about 10 degrees flatter, ground contact was about 5 milliseconds longer and push-off force was slightly lower. The authors rated the evidence for these differences low or very low quality.",
        ],
      },
      {
        heading: "When the treadmill is the better choice",
        body: [],
        bullets: [
          "Dark or icy days when the road is unsafe. If you do head out in winter, read our guide to [running in cold weather](/guides/running-in-cold-weather) first.",
          "Intervals and tempo runs where holding an exact pace matters.",
          "Hill sessions when you live somewhere flat.",
          "Run/walk plans, where a set pace and a stop button make the walk breaks easy. A plan like [Couch to 5K](/plans/couch-to-5k) works on either.",
        ],
        closing: [
          "Drawback: a belt can't teach you to pace yourself on a real course, and long runs indoors can feel hard to finish mentally.",
        ],
      },
      {
        heading: "When outdoor running is the better choice",
        body: [],
        bullets: [
          "Building toward a road race, where you need practice with turns, camber, wind and hills.",
          "Learning to hold a pace without a belt setting it for you.",
          "Long runs for a marathon plan such as [Hal Higdon's Novice 1 marathon plan](/plans/higdon-marathon-novice-1) or the race-pace work in [Pfitz 18/55](/plans/pfitzinger-18-55), when conditions allow.",
        ],
        closing: [
          "Drawback: weather, traffic and light decide when you can run, and stop-and-go routes make exact paces hard.",
        ],
      },
      {
        heading: "How to mix both in a training plan",
        body: [],
        ordered: true,
        bullets: [
          "Put your key race-specific runs outdoors when you can, especially in the last weeks before a road race.",
          "Move intervals, tempo work or a bad-weather easy day to the treadmill.",
          "On the belt, start at 0% to 1% for easy runs and 1% for faster work, then adjust by effort.",
          "If you are stepping up from 5K, a structured [bridge to 10K plan](/plans/bridge-to-10k) tells you the session; you choose where to run it.",
        ],
      },
      {
        heading: "Bottom line",
        body: [
          "Choose the setting that gets the session done well. Treadmill for control, safety and set paces. Outdoors for race-specific practice. If you want someone to plan that split around your week and your race, [find a running coach](/coaches).",
        ],
      },
    ],
    faq: [
      {
        q: "Is it easier to run outside or on a treadmill?",
        a: "At easy paces they cost about the same energy. At about 7:10 per mile and faster, a treadmill at 0% is slightly easier because there is no air resistance; about 1% incline brings it closer to the road.",
      },
      {
        q: "Is treadmill pace the same as road pace?",
        a: "Not exactly. Incline, belt calibration and indoor heat all change effort. Use 0% to 1% for easy runs, about 1% for faster work, and check how the effort feels.",
      },
      {
        q: "Is running on a treadmill better than running outside?",
        a: "Neither is better for every run. The treadmill wins for control and bad weather; outdoor running wins for road-race practice. Most plans work well with a mix.",
      },
      {
        q: "Should I always set the treadmill to 1% incline?",
        a: "No. In the 1996 study, 1% matched the road at faster paces, but at easy paces 0% and 1% both matched. Use incline for the session you are doing.",
      },
    ],
    relatedPlans: [
      "couch-to-5k",
      "bridge-to-10k",
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
    ],
    sources: [
      {
        label:
          "Jones and Doust (1996), A 1% treadmill grade most accurately reflects the energetic cost of outdoor running",
        url: "https://pubmed.ncbi.nlm.nih.gov/8887211/",
      },
      {
        label:
          "Van Hooren et al. (2020), Is motorized treadmill running biomechanically comparable to overground running? Sports Medicine",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7069922/",
      },
    ],
  },
  {
    slug: "base-building-for-runners",
    title: "Base Building for Runners: How to Build Your Aerobic Foundation",
    description: "Build a repeatable running routine before a race plan, compare starting workloads and understand why the 10% rule is not an injury-prevention guarantee.",
    targetQuery: "base building running / how to build a running base",
    updated: "2026-11-06",
    intro: [
      "Base building is a period of establishing repeatable running before more specific training. It can help bridge the gap between your current routine and a plan’s opening week. It is not a fixed number of weeks or a guarantee that harder training will be injury-free.",
    ],
    sections: [
      {
        heading: "Start from what you already do",
        body: [
          "Look at recent running days, total time or distance, longest run and recovery. Choose a routine you can repeat before adding more. A beginner run/walk plan may be a better starting point than a mileage target borrowed from a marathon schedule.",
        ],
      },
      {
        heading: "How long should it take?",
        body: [
          "There is no universal four-to-eight-week requirement. Anystride’s four-week base plan is a sample block, not certification that you are ready for a half marathon or marathon. You may need to repeat, extend or change it to match the next plan.",
        ],
      },
      {
        heading: "The 10% rule is not a safety guarantee",
        body: [
          "In a randomized trial of 532 novice runners, Buist and colleagues found no reduction in injury incidence with a 13-week programme based on the 10% rule compared with an eight-week programme. That does not prove large increases are safe; it means a single percentage is not an established protective threshold.",
        ],
      },
      {
        heading: "Make changes you can evaluate",
        body: [
          "Keep the effort comfortable and adjust one aspect of the schedule at a time so you can assess your response. Strides, hills and strength work still add load; they are optional additions, not fatigue-free extras.",
        ],
        bullets: [
          "Repeat a manageable week when the next increase feels too large.",
          "Count cross-training and gym work when planning recovery.",
          "Do not force a fixed easy-pace offset from your 5K time.",
          "Stop running through pain and seek advice if it persists.",
        ],
      },
      {
        heading: "Check the transition to your next plan",
        body: [
          "Compare its first week with your recent routine, including the longest run and harder sessions. If the change is substantial, choose a lower starting point or leave more preparation time. A return after injury should follow individual guidance rather than a generic base-building timetable.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I know if I need a base phase?",
        a: "Compare recent training with the plan you want to start. If its opening workload is beyond what you currently manage, allow preparation time or choose another plan.",
      },
      {
        q: "Can I do speedwork during base building?",
        a: "It depends on your training history and purpose. You do not need to add it while establishing a routine, and short fast efforts still count as additional work.",
      },
      {
        q: "Does base building make you faster?",
        a: "Consistent training may improve fitness, but neither a faster race nor a specific improvement is guaranteed by completing a base block.",
      },
      {
        q: "How much weekly mileage should I target?",
        a: "There is no universal target. Choose it in relation to your current running, available time and next plan, and adjust when recovery or symptoms call for it.",
      },
    ],
    relatedPlans: [
      "base-building-4-week",
      "couch-to-5k",
      "higdon-marathon-novice-1",
    ],
    sources: [
      {
        label: "Buist et al. (2008) — randomized trial of a graded novice running programme",
        url: "https://pubmed.ncbi.nlm.nih.gov/17940147/",
      },
      {
        label: "NHS — running injuries: when to stop and seek advice",
        url: "https://www.nhs.uk/live-well/exercise/knee-pain-and-other-running-injuries/",
      },
    ],
  },
  {
    slug: "hill-training-for-runners",
    title: "Hill Training for Runners: Repeats, Strides and Planning",
    description: "How hill repeats and short uphill efforts differ, what research supports and how to account for their workload in a running plan.",
    targetQuery: "hill training for runners / hill repeats running benefits",
    updated: "2026-11-06",
    intro: [
      "Hill sessions add uphill running to a training week. They can be useful for practicing hills or varying harder work, but they are not automatically safer than flat intervals and do not guarantee faster racing.",
    ],
    sections: [
      {
        heading: "What does the research show?",
        body: [
          "Barnes and colleagues studied different uphill programmes in 20 well-trained runners over six weeks. They reported improvements in 5K time-trial performance across the programmes, without one clearly optimal intensity for performance. This small study does not establish a best beginner workout or prove that hill training prevents injury.",
        ],
      },
      {
        heading: "Hill repeats and short uphill efforts",
        body: [
          "Longer repeats are a demanding session with recovery between efforts. Short uphill accelerations are briefer, but still add load and can produce fatigue. Choose the session your plan calls for rather than adding hills because they appear to be free extra training.",
        ],
      },
      {
        heading: "A cautious way to try hills",
        body: [
          "If you are already comfortable with regular running, try a few short, controlled efforts on a gentle, predictable slope, with ample walking or easy recovery. This is a practical example rather than a tested prescription. Start with less than a full hard session and review how you feel afterward.",
        ],
        bullets: [
          "Warm up with easy running on a suitable route.",
          "Use effort rather than flat-ground pace to guide the uphill.",
          "Keep the descent controlled and watch footing and traffic.",
          "Stop if pain changes your stride; get advice for persistent symptoms.",
        ],
      },
      {
        heading: "Fit hills into the week",
        body: [
          "Count sustained hill repeats as harder running and leave recovery around them. There is no universal once-a-week requirement or fixed point when every runner should stop doing hills before a race. Consider the terrain of your event and the other work in your plan.",
        ],
      },
      {
        heading: "Using a treadmill",
        body: [
          "An incline treadmill is an option for uphill practice, but it does not reproduce outdoor conditions exactly. Returning the incline to zero gives a level recovery, not downhill running. Change speed and incline gradually using the machine’s controls; short fast efforts may be impractical on a slow-adjusting machine.",
        ],
      },
    ],
    faq: [
      {
        q: "Do hills help with flat road races?",
        a: "Uphill training has shown performance benefits in a small study of trained runners, but the size and transfer of any benefit will vary. It is an option within a programme, not a guaranteed shortcut.",
      },
      {
        q: "How steep should a training hill be?",
        a: "Choose a slope where you can run with control and recover without awkward footing. There is no universal ideal percentage established by the evidence cited here.",
      },
      {
        q: "Should beginners do hill repeats?",
        a: "Beginners can establish comfortable regular running first. Walking steeper parts of a route is reasonable; there is no need to add a dedicated hard hill workout immediately.",
      },
      {
        q: "Can hills replace track intervals?",
        a: "They can be an alternative harder session when that fits the plan. They are not interchangeable for every purpose, and lower injury risk should not be assumed.",
      },
    ],
    relatedPlans: [
      "base-building-4-week",
      "higdon-half-intermediate-1",
      "pfitzinger-18-55",
      "higdon-marathon-novice-1",
    ],
    sources: [
      {
        label: "Barnes et al. (2013) — uphill interval programmes in trained runners",
        url: "https://pubmed.ncbi.nlm.nih.gov/23538293/",
      },
      {
        label: "NHS — running injuries: when to stop and seek advice",
        url: "https://www.nhs.uk/live-well/exercise/knee-pain-and-other-running-injuries/",
      },
    ],
  },
  {
    slug: "injury-prevention-for-runners",
    title: "How to Prevent Running Injuries: The Basics That Actually Work",
    description:
      "How to avoid the most common running injuries -- shin splints, IT band, plantar fasciitis -- by building load gradually, recovering properly, and training smart.",
    targetQuery: "how to prevent running injuries / running injury prevention",
    updated: "2026-09-28",
    intro: [
      "Most running injuries are not accidents. The vast majority are overuse injuries -- they come from doing too much, too soon, or without enough recovery. That makes them largely predictable and, with the right habits, largely preventable.",
      "The steps that prevent most running injuries are the same steps that make training more effective: building load gradually, keeping easy days genuinely easy, scheduling rest, and addressing muscular weaknesses before they become problems. Here is what actually works.",
    ],
    sections: [
      {
        heading: "Why overuse injuries happen",
        body: [
          "Running creates repetitive stress on muscles, tendons, and bones. In modest, progressive doses that stress is the stimulus that makes you fitter and more durable. Too much of it, too fast, and the tissues break down faster than the body can repair them -- producing the overuse injuries that sideline the majority of runners at some point: shin splints, IT band syndrome, plantar fasciitis, patellofemoral pain, and stress fractures.",
          "The most common trigger is a sudden spike in training load -- starting a new plan at too high a mileage, adding a second quality session mid-cycle, or returning from a rest week and immediately jumping back to full volume. Your cardiovascular fitness improves quickly; tendons, ligaments, and bones adapt more slowly. Closing the gap between those two timelines is where most injury prevention lives.",
        ],
      },
      {
        heading: "Build load gradually -- the 10 percent rule",
        body: [
          "The most widely cited guideline in running is the 10 percent rule: do not increase weekly mileage by more than 10 percent from one week to the next. It is a useful rough guardrail, but the underlying principle matters more than the specific number: avoid large, sudden jumps in training load.",
          "This applies to more than just mileage. Adding a first tempo run, extending the long run by four miles in a single week, or introducing back-to-back quality days are all load spikes even if total weekly mileage barely changes. The well-designed training plans on anystride -- from Couch to 5K through Pfitzinger 18/55 -- build load gradually precisely for this reason. Following the plan as written, rather than improvising extra miles in weeks that feel good, is one of the most effective injury-prevention strategies available.",
        ],
      },
      {
        heading: "Keep easy days actually easy",
        body: [
          "One of the most common sources of overuse injury is not running too many miles -- it is running those miles too fast. When easy runs are run at moderate-to-hard effort instead of truly easy pace, the body never fully recovers between sessions. The cumulative fatigue accumulates week over week until something gives.",
          "Easy should mean conversational -- you can speak in full sentences without gasping. For most runners that is 60 to 90 seconds per mile slower than 5K race pace. Use the anystride pace calculator at /calculator to find your specific easy pace range from a recent race time. Then hold it, even when it feels slower than you want to go. The purpose of easy runs is aerobic development and recovery -- not fitness that you can see in the splits.",
        ],
      },
      {
        heading: "Strength training as injury insurance",
        body: [
          "Weak hips, glutes, and core are a primary contributor to the most common running injuries. When those muscles are undertrained, the knee, IT band, shin, and plantar fascia compensate -- absorbing forces they were not designed to handle. Targeted strength work addresses those weaknesses before they manifest as injury.",
          "You do not need hours in the gym. Two sessions per week of 20 to 30 minutes, focused on single-leg squats, hip thrusts, Romanian deadlifts, calf raises, and lateral band walks, covers the key areas. The base-building phase of your training cycle -- when running intensity is low -- is the ideal time to establish this habit. Strength built during base building carries forward into the higher-volume weeks that follow.",
        ],
        bullets: [
          "Single-leg squats or split squats -- builds hip stability that protects the knee and IT band",
          "Hip thrusts or glute bridges -- activates the glutes, reducing strain on the knee and shin",
          "Single-leg calf raises -- strengthens the calf and Achilles complex for high-mileage weeks",
          "Lateral band walks -- targets hip abductors that prevent IT band syndrome",
        ],
      },
      {
        heading: "Warning signs to take seriously",
        body: [
          "Not all discomfort during running is a warning worth stopping for. General muscle soreness from a long run, mild stiffness in the first five minutes that clears as you warm up, and fatigue late in a hard effort are all normal. These are not the same as injury signals.",
          "Stop running and assess if you notice any of the following:",
        ],
        bullets: [
          "Pain that does not fade within the first mile of a run -- or that gets worse as you continue",
          "Pain that changes the way you run: a limp, a compensating lean, or a shortened stride on one side",
          "Localized bone tenderness to touch, especially on the shin -- a potential stress fracture that needs immediate rest and medical evaluation",
          "Sharp or stabbing pain in the heel first thing in the morning -- a classic sign of plantar fasciitis",
          "Pain that returns at the same point in every run and prevents you from finishing your normal distance",
        ],
      },
      {
        heading: "Other habits that reduce injury risk",
        body: [
          "Beyond load management and strength, a few consistent habits make a meaningful difference over a full training cycle:",
        ],
        bullets: [
          "Sleep seven to nine hours -- the majority of tissue repair happens during sleep, and chronic sleep debt measurably slows recovery and raises injury risk.",
          "Do not skip rest days -- rest days in your plan are built-in adaptation time, not optional extras. Running on a scheduled rest day to bank extra miles is one of the fastest ways to accumulate the fatigue that precedes injury.",
          "Vary your surfaces -- rotating between roads, trails, and grass distributes the repetitive stress across slightly different biomechanical patterns, reducing the load on any single tissue.",
          "Replace shoes at roughly 300 to 500 miles -- midsole cushioning degrades well before the upper looks worn out. Running on dead shoes increases impact forces at the heel and forefoot.",
          "Warm up before quality sessions -- 10 to 15 minutes of easy jogging before tempo runs or intervals prepares tendons and connective tissue for the higher forces that follow.",
        ],
      },
    ],
    faq: [
      {
        q: "What are the most common running injuries?",
        a: "Shin splints (medial tibial stress syndrome), IT band syndrome, plantar fasciitis, patellofemoral pain (runner's knee), and Achilles tendinopathy account for the majority of running injuries seen in recreational runners. All are overuse injuries caused by exceeding the body's current capacity to absorb training load.",
      },
      {
        q: "How do I know if a running pain is serious?",
        a: "Pain that does not fade in the first mile, that changes how you run, or that you can reproduce with direct pressure on a specific bony area warrants stopping and resting. Shin pain with pinpoint tenderness is particularly important to take seriously -- it can indicate a stress fracture that worsens significantly with continued running. When in doubt, a few days off is far less costly than running through something serious.",
      },
      {
        q: "Can I run through muscle soreness?",
        a: "General muscle soreness from a hard workout -- a dull, diffuse ache across the quads or calves -- is usually fine to run through at easy effort. It often clears within the first mile. Pain that is sharp, localized to a specific point, or that gets worse as you run is different and should not be pushed through.",
      },
      {
        q: "How long should I rest for a minor running injury?",
        a: "Most minor overuse niggles -- early-stage IT band tightness, mild shin soreness, slight Achilles stiffness -- respond well to two to five days of complete rest or cross-training followed by a gradual return at reduced mileage. Returning too soon to full training is the most common reason minor injuries become major ones. If pain persists beyond a week of rest, see a sports medicine professional.",
      },
      {
        q: "Do running shoes prevent injuries?",
        a: "No shoe prevents injury on its own, but running in shoes that are appropriate for your foot mechanics and that still have functional cushioning reduces unnecessary impact stress. The most important shoe decision is replacing them before the midsole is fully compressed -- typically every 300 to 500 miles -- rather than choosing between specific motion-control categories, where the research is less clear.",
      },
    ],
    relatedPlans: [
      "couch-to-5k",
      "base-building-4-week",
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
    ],
  },
  {
    slug: "interval-training-for-runners",
    title: "Interval Training for Runners: Workouts and Pace",
    description:
      "Interval training for runners: how hard to run reps, how long to jog between them, and sample 400 m, 800 m and 1000 m sessions. One a week suits most.",
    targetQuery: "interval training for runners / interval running workout / interval training program running",
    updated: "2026-11-30",
    intro: [
      "**TL;DR:** Interval training for runners means repeating hard efforts of 1 to 5 minutes, with easy jogging between them. Run each rep hard but controlled, jog for about as long as the rep took, and keep it to one session a week for most plans. Cap the hard running in one session at the lesser of 8% of your weekly mileage and 10K.",
      "Intervals raise your aerobic ceiling, called VO2max, and that carries over to races from the 5K to the marathon. Done on tired legs or too often, they are a fast route to fatigue and injury. Below: how to set the pace, sample workouts, a four-week beginner example and when to skip a session. If you would rather have someone set the sessions for you, you can [find a running coach](/coaches).",
    ],
    sections: [
      {
        heading: "What intervals train",
        body: [
          "Intervals target VO2max, the maximum rate at which your body can deliver and use oxygen during exercise. It is the ceiling on how fast you can run aerobically, and it is highly trainable. By repeatedly pushing your body close to that ceiling in short bursts, then recovering before going again, you stimulate the adaptations that raise it.",
          "Those adaptations include a stronger heart that pumps more blood per beat, more efficient oxygen delivery to muscles, and a greater density of mitochondria in muscle cells. The cumulative result is a higher aerobic ceiling that makes every other pace feel easier.",
        ],
      },
      {
        heading: "How hard to run intervals",
        body: [
          "Jack Daniels, whose training definitions the V.O2 app uses, describes interval pace as hard, but no harder than the effort of a race that takes about 10 to 12 minutes. For many runners that sits near 3K to 5K race effort, which is how the Anystride pace calculator labels it. The effort is uncomfortable but controlled. If you are gasping on the first rep, you are going too fast.",
          "The most reliable way to set the pace is a recent race result. Enter it into the [pace calculator](/calculator) to get your interval pace. Pace beats feel early in a session, when you feel strong and tend to run the first reps too fast.",
        ],
      },
      {
        heading: "Interval running workouts: sample sessions",
        body: [
          "Published sessions differ a little. Where a count is a range, start at the low end. Sources and the date checked are in the last column.",
        ],
        table: {
          columns: ["Workout", "Effort", "Recovery (easy jog)", "Source (checked 2026-11-30)"],
          rows: [
            ["6 x 400 m", "current 5K to 10K effort", "200 m easy jog or walk", "Triathlon Loop"],
            ["5 x 1 km", "about current 10K effort", "2 to 3 minutes easy", "Triathlon Loop"],
            ["6 to 8 x 800 m", "VO2max (I) pace", "2 to 3 minutes jog", "TheRun"],
            ["5 to 6 x 1000 m, for runners with 6+ months of experience", "VO2max (I) pace", "2.5 to 3 minutes jog", "TheRun"],
          ],
        },
        closing: [
          "Daniels' definition is the common thread: reps of 1 to 5 minutes, with recovery equal to or slightly shorter than the rep. If your last rep is much slower than your first, lengthen the recovery or cut a rep next time.",
        ],
      },
      {
        heading: "How much interval running per session",
        body: [
          "Daniels caps the total running at interval pace in one session at the lesser of 8% of your weekly mileage and 10K. At 20 miles a week, 8% is 1.6 miles, which is about six 400 m reps or three 800 m reps. At 40 miles a week it is 3.2 miles. The 10K cap only starts to bind at about 78 miles a week.",
          "Check your weekly mileage before you copy a session from the table above. A 6 x 800 m session is too much for a runner doing 20 miles a week.",
        ],
      },
      {
        heading: "Recovery: how long and what kind",
        body: [
          "Daniels recommends active recovery equal to, or slightly shorter than, the rep before it. A 3-minute rep gets about 2 minutes of easy jogging. Triathlon Loop's 6 x 400 m session uses 200 m of easy jogging or walking between reps (checked 2026-11-30).",
          "Always jog during recovery rather than stopping completely. Standing still delays lactate clearance and stiffens the legs. If your heart rate is still high when the recovery period ends, take another minute before starting the next rep.",
        ],
      },
      {
        heading: "How to structure a session",
        body: [
          "Every interval session follows the same structure regardless of the specific format:",
        ],
        bullets: [
          "Warmup: 10 to 15 minutes of easy jogging, finishing with 2 to 4 short strides at roughly interval effort. The strides prime your legs and nervous system so the first rep does not come as a shock.",
          "Main set: your chosen interval format. Start at the lower end of the rep range in your first session and add reps gradually over weeks as fitness builds.",
          "Cooldown: 10 minutes of easy jogging after the final rep. Never stop abruptly after the last hard effort. A brief cooldown aids lactate clearance and prevents the legs from stiffening.",
        ],
      },
      {
        heading: "Beginner interval training program: four weeks",
        body: [
          "This is one published example, not a prescription. It assumes you already run easily two or three times a week and can run 20 to 30 minutes comfortably. The example adds one interval session in the week alongside easy running. Do not add it on top of a hard week. If you cannot run 20 to 30 minutes yet, start with [5K training plans](/training-plans/5k) first.",
        ],
        table: {
          columns: ["Week", "Main workout", "Recovery"],
          rows: [
            ["1", "6 x 1 minute at a controlled 6 to 7 out of 10", "90 seconds easy walk or jog"],
            ["2", "7 x 1 minute at a similar effort", "90 seconds easy"],
            ["3", "6 x 90 seconds at a similar effort", "90 seconds easy"],
            ["4", "5 x 1 minute, comfortably fast", "90 seconds easy"],
          ],
        },
        closing: [
          "Source: the beginner plan on Triathlon Loop, checked 2026-11-30. Warm up for 10 to 15 minutes and cool down for at least 5 to 10 minutes of easy movement. If a week felt too hard, repeat it or cut reps before adding more.",
        ],
      },
      {
        heading: "How often to do intervals",
        body: [
          "One interval session per week is the right amount for most runners. Intervals are the most demanding workout in your weekly rotation; fitting two per week requires that all other sessions are genuinely easy, which is difficult to sustain consistently. Schedule your interval session on a day when your legs are fresh. Never the day after a long run or another quality workout. Leave easy running or rest between hard sessions; see [rest days between runs](/guides/rest-days-for-runners).",
          "In a structured plan, intervals usually sit in the middle phase, after the base weeks and before the taper. [Pfitzinger 18/55](/plans/pfitzinger-18-55) schedules VO2max intervals in its sharpening phase. The [Hal Higdon 5K Intermediate plan](/plans/higdon-5k-intermediate) and the [Hal Higdon 10K training plan](/plans/higdon-10k-intermediate) each include a weekly interval day. Following a plan's progression is safer than adding your own intervals on top.",
        ],
      },
      {
        heading: "When to skip intervals",
        body: [
          "Skip intervals when your legs are not fresh, when heat or humidity makes target pace unsafe, or when you are in the final two to three weeks before a goal race. No single workout is worth a heat-related health risk or arriving at the start line with residual fatigue in your legs.",
          "Also skip them in the first few weeks of a new training plan. Let your body adjust to the new mileage load before adding the most demanding workout type. Most plans build to intervals deliberately. Trust that structure rather than front-loading hard sessions in week one. If you have not done a [tempo run](/guides/what-is-a-tempo-run) yet, start there.",
        ],
      },
    ],
    faq: [
      {
        q: "How fast should I run intervals?",
        a: "Hard but controlled: about the effort you could race for 10 to 12 minutes, which sits near 3K to 5K race effort for many runners (Daniels' interval definition, V.O2, checked 2026-11-30). Enter a recent race into the [pace calculator](/calculator) to get your interval pace.",
      },
      {
        q: "How long should I rest between interval reps?",
        a: "Jog for a time equal to, or slightly shorter than, the rep. A 3-minute rep gets about 2 minutes of easy jogging. Jog rather than stand still.",
      },
      {
        q: "What is a good interval running workout?",
        a: "A published starter is 6 x 1 minute at a controlled 6 to 7 out of 10, with 90 seconds of easy walking or jogging, after a 10 to 15 minute warm-up (Triathlon Loop, checked 2026-11-30). Their track introduction is 6 x 400 m at current 5K to 10K effort, with 200 m of easy jogging or walking.",
      },
      {
        q: "How many intervals should I do in one session?",
        a: "Keep total running at interval pace under the lesser of 8% of your weekly mileage and 10K (Daniels, V.O2, checked 2026-11-30). At 20 miles a week that is 1.6 miles, about six 400 m reps.",
      },
      {
        q: "Can beginners do interval training?",
        a: "Yes, in small doses, once you run easily two or three times a week and can run 20 to 30 minutes. Start with 1-minute efforts and a 90-second walk or jog, as in the four-week example above, before moving to 400 m repeats.",
      },
      {
        q: "What is the difference between intervals and a tempo run?",
        a: "Intervals are 1 to 5 minute hard reps with jogging between them. A [tempo run](/guides/what-is-a-tempo-run) is a steady effort of about 20 minutes at threshold pace, roughly what you could race for an hour, with no rest in the middle (Daniels, V.O2, checked 2026-11-30). Most plans use both.",
      },
    ],
    relatedPlans: ["higdon-5k-intermediate", "higdon-10k-intermediate", "pfitzinger-18-55"],
    sources: [
      {
        label: "Jack Daniels, V.O2: running intensities (easy, threshold, interval, repetition), checked 2026-11-30",
        url: "https://vdoto2.com/learn-more/training-definitions",
      },
      {
        label: "Triathlon Loop: running interval training, workouts and a beginner plan, checked 2026-11-30",
        url: "https://triathlonloop.com/blogs/running/running-interval-training",
      },
      {
        label: "TheRun: interval running workouts from 400 m to 2 km, checked 2026-11-30",
        url: "https://therun.run/interval-running-workouts/",
      },
    ],
  },
  {
    slug: "running-in-cold-weather",
    title: "Running in Cold Weather: How Cold Is Too Cold?",
    description:
      "Running in cold weather: how cold is too cold to run outside, what to wear by temperature, how to warm up, and how to stay safe on ice.",
    targetQuery: "running in cold weather / how cold is too cold for running / winter running tips",
    updated: "2026-12-01",
    intro: [
      "**TL;DR:** Running in cold weather is fine for most healthy runners if you dress in layers and cover your hands and ears. Watch the wind chill, not just the temperature: at a wind chill of -19°F, exposed skin can freeze in 30 minutes, according to the National Weather Service. Dress as if it is 15 to 20°F warmer than it is, and slow down on ice.",
      "Below: when it is too cold to run outside, what to wear at each temperature, how to warm up, and when to take the run indoors. If you are training through winter for a spring race, a plan keeps the weeks on track: see [Hal Higdon Marathon Novice 1](/plans/higdon-marathon-novice-1) or the [Pfitz 18/55 plan](/plans/pfitzinger-18-55).",
    ],
    sections: [
      {
        heading: "How cold is too cold for running?",
        body: [
          "There is no single cutoff, but wind chill is the number to check. The National Weather Service says exposed skin can freeze in 30 minutes at a wind chill of -19°F (0°F air with a 15 mph wind). Mayo Clinic says the risk of frostbite is less than 5% when the air is above 5°F, and says to consider an indoor workout when the temperature drops below 0°F or the wind chill is extreme.",
          "Running adds its own wind. The wind chill number does not count the air you move through, so a run cools you more than the forecast suggests (National Athletic Trainers' Association position statement). Frostbite needs the air temperature below freezing. Above 32°F, wind chill cannot freeze skin, but you can still get hypothermia from the cold (National Weather Service).",
        ],
        closing: [
          "Sources checked 2026-12-01. These are safety guides, not medical advice. If you have asthma, a heart condition or Raynaud's, Mayo Clinic advises checking with your doctor before cold-weather exercise.",
        ],
      },
      {
        heading: "What cold weather does to your body",
        body: [
          "In cold conditions, your body prioritizes keeping your core warm. Blood flow shifts toward your vital organs and away from your extremities and working muscles, which means your muscles are stiffer and slower to warm up than on a mild day. The first ten to fifteen minutes of a cold-weather run feel harder than the equivalent effort in comfortable temperatures, not because you are unfit, but because your cardiovascular system is still routing blood to where it needs to go.",
          "Once you are warm, cool air helps. A study of about 1.8 million finishers at six big-city marathons (2001 to 2010) found the fastest average speeds at air temperatures of about 39 to 50°F (3.8 to 9.9°C), depending on the runner's level (El Helou et al., PLoS One, 2012). Speeds dropped when the air was warmer or colder than that range. Below it, the main job is staying warm and dry.",
        ],
      },
      {
        heading: "Dress for the last 15 minutes, not the first",
        body: [
          "The most common mistake is overdressing. Runner's World's rule of thumb is to dress as if it is 15 to 20°F warmer than it is. You should feel a little chilly when you walk out the door. If you feel warm standing still, take a layer off.",
          "Build your outfit in layers, each doing a specific job:",
        ],
        bullets: [
          "Base layer (directly on skin): moisture-wicking synthetic or merino wool. Never cotton. It holds sweat against your skin and accelerates heat loss in wet, cold conditions.",
          "Mid layer (below 30 degrees Fahrenheit): a lightweight thermal or fleece adds insulation without bulk. Often unnecessary above 35 to 40 degrees if you are running at effort.",
          "Outer layer: a wind- and water-resistant shell blocks wind chill and light precipitation. Look for pit-zip vents or mesh panels that let heat escape on harder efforts.",
          "Extremities: gloves and an ear cover or hat are the highest-value items in cold weather. Hands and ears get cold first, so cover them. A buff or neck gaiter doubles as an ear cover and can be pulled over the mouth to warm cold air on very frigid days.",
        ],
      },
      {
        heading: "What to wear by temperature",
        body: [],
        table: {
          columns: ["Temperature (°F)", "What to wear (gloves and a hat assumed)"],
          rows: [
            ["About 30", "2 tops (long-sleeve base layer plus a vest), 1 bottom (tights)"],
            ["10 to 20", "2 tops (base layer plus a jacket), 2 bottoms (tights plus wind pants)"],
            ["0 to 10", "3 tops (two tops plus a jacket), 2 bottoms"],
            ["-10 to 0", "3 tops, 2 bottoms, an extra pair of mittens, a scarf or balaclava over the mouth"],
          ],
        },
        closing: [
          "Source: reader guidelines published by Runner's World, \"10 Tips for Running in the Cold\" (checked 2026-12-01). Treat them as a starting point and adjust for wind, sun and how warm you run.",
        ],
      },
      {
        heading: "Warm up before heading outside",
        body: [
          "Cold muscles are less pliable and more injury-prone than warm ones. Skipping the warm-up on a winter run is a fast path to a calf strain or hamstring pull in the opening minutes. Spend five to ten minutes indoors doing leg swings, hip circles, high knees, and a few squats before you step outside.",
          "Start the run at a genuinely easy pace, even easier than your usual easy effort. Let the first mile be a moving warm-up. Give yourself the first mile before you judge how the run feels. Judging your effort by feel in the first ten minutes of a cold-weather run is unreliable; use the [pace calculator](/calculator) to anchor your easy and quality paces and trust the number rather than your early impression.",
        ],
      },
      {
        heading: "Pacing and breathing in the cold",
        body: [
          "Your training paces do not need a cold-weather adjustment the way they do in heat. Use the paces from your plan, and expect the first mile to feel slower.",
          "Cold, dry air can irritate your throat and airways, especially if you have asthma. A neck gaiter or face mask over the mouth traps some moisture and warms the air (Runner's World, Nov 2025, checked 2026-12-01). For more on rhythm and nose versus mouth breathing, see [breathing while running](/guides/how-to-breathe-while-running).",
        ],
      },
      {
        heading: "Staying safe on ice and slippery surfaces",
        body: [
          "Ice is the genuine risk of winter running, not the cold itself. A fall on ice can cause serious injury regardless of fitness level, and black ice is by definition invisible until you are on it. These adjustments reduce your risk without forcing you indoors:",
        ],
        bullets: [
          "Shorten your stride and keep your feet directly under your hips. A shorter, more vertical stride reduces the force of a slip and makes it easier to catch yourself.",
          "Slow down on any surface you cannot clearly read. Snow that has been packed and refrozen is far more slippery than fresh snow or a dry road.",
          "Run on grass or dirt trail edges when visible. They provide far more grip than pavement.",
          "Consider screw-in traction devices that attach to the outsole of your running shoes. They add meaningful grip on hard-packed snow and light ice for a modest cost.",
          "Never run on ice in the dark. The combination of low visibility and slippery surfaces is the scenario most likely to end a training cycle with a fracture.",
        ],
      },
      {
        heading: "When to move the run inside",
        body: [
          "Not every day is a viable outdoor running day in winter, and knowing when to move indoors is part of training well rather than training tough. Consider the treadmill when:",
        ],
        bullets: [
          "Wind chill is near -20°F or lower. At -19°F, exposed skin can freeze in 30 minutes (National Weather Service).",
          "Freezing rain or a mix of rain and ice is actively falling. The combination of wet cold and ice underfoot is harder to manage safely than dry cold alone.",
          "You are running alone before sunrise or after dark on routes you do not know well. Poor visibility and potential ice in an unfamiliar area raises the risk significantly.",
          "Your body is already fighting illness. Cold air and hard effort on a stressed immune system is a reliable way to extend being sick rather than train through it.",
        ],
        closing: [
          "A treadmill run at the right effort is still a full training day. Plans like Higdon Novice 1 and Pfitzinger 18/55 do not change for weather: when you move a session inside, the workout stays the same. Our [treadmill vs outdoor running](/guides/treadmill-vs-outdoor-running) guide covers how to match effort indoors. If you want someone to adjust sessions around the weather for you, [work with a running coach](/coaches).",
        ],
      },
    ],
    faq: [
      {
        q: "How should I dress for running in cold weather?",
        a: "Dress as if it is 15 to 20°F warmer than it is (Runner's World rule of thumb). Wear a wicking base layer, not cotton, add a wind-resistant shell when it is windy or wet, and always cover your hands and ears.",
      },
      {
        q: "How cold is too cold for running?",
        a: "Watch the wind chill. At -19°F wind chill, exposed skin can freeze in 30 minutes (National Weather Service), and Mayo Clinic suggests exercising indoors below 0°F or in extreme wind chill. Above those levels, most healthy runners can run outside with the right layers.",
      },
      {
        q: "Does cold weather slow you down?",
        a: "Not in the way heat does, once you are warmed up. In a study of six big-city marathons, average speeds were fastest at about 39 to 50°F, and both warmer and colder air was slower (El Helou et al., 2012). The first mile in the cold often feels harder, so judge your effort after you warm up.",
      },
      {
        q: "How do I avoid slipping on ice while running?",
        a: "Shorten your stride, keep your feet under your hips and slow down on any surface you cannot read. Grass and trail edges grip better than pavement, and screw-in or slip-on traction devices help on packed snow and light ice.",
      },
      {
        q: "Should I run on a treadmill instead of outside in winter?",
        a: "Use the treadmill on dangerous days: extreme wind chill, freezing rain, or ice in the dark. On other days, outdoor running is fine with the right layers. A mix of both is a practical default.",
      },
    ],
    relatedPlans: [
      "base-building-4-week",
      "higdon-marathon-novice-1",
      "higdon-half-novice-1",
      "pfitzinger-18-55",
    ],
    sources: [
      { label: "National Weather Service: Understanding Wind Chill, checked 2026-12-01", url: "https://www.weather.gov/safety/cold-wind-chill-chart" },
      { label: "Mayo Clinic Sports Medicine: Exercising outdoors in winter, checked 2026-12-01", url: "https://sportsmedicine.mayoclinic.org/news/exercising-outdoors-in-winter/" },
      { label: "National Athletic Trainers' Association position statement: environmental cold injuries, checked 2026-12-01", url: "https://www.nata.org/sites/default/files/2025-09/EnvironmentalColdInjuries.pdf" },
      { label: "El Helou et al. (2012), Impact of Environmental Parameters on Marathon Running Performance, PLoS One", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0037407" },
      { label: "Runner's World: 10 Tips for Running in the Cold (reader layering guide), checked 2026-12-01", url: "https://www.runnersworld.com/training/a20838795/10-tips-for-running-in-the-cold/" },
      { label: "Runner's World: What to Wear Running (dress 15 to 20 degrees warmer), checked 2026-12-01", url: "https://www.runnersworld.com/training/a20803133/what-to-wear/" },
      { label: "Runner's World: When Is It Too Cold to Run Outside? (Nov 2025), checked 2026-12-01", url: "https://www.runnersworld.com/health-injuries/a69428149/when-is-it-too-cold-to-run/" },
    ],
  },
  {
    slug: "post-marathon-recovery",
    title: "Post-Marathon Recovery Plan: Week by Week After a Marathon",
    description:
      "A week-by-week marathon recovery plan: the first 72 hours, when to run again, how long recovery takes and the signs you are ready for hard workouts.",
    targetQuery: "marathon recovery plan / post marathon recovery / how long to recover from a marathon",
    updated: "2026-11-29",
    tldr:
      "Give a marathon about four weeks before hard training. Walk and rest for the first three days, run short and easy in week 2, add a longer easy run in week 3, and bring back strides or one quality session in week 4 only if easy runs feel easy again.",
    intro: [
      "Most published marathon recovery plans last 4 to 5 weeks. The Runner's World plan by exercise physiologist Kate Baird takes 4 weeks and waits until week 4 to add intensity. Hal Higdon's Novice post-marathon plan takes 5 weeks and starts with three days of no running. Lab studies fit that pace: muscle damage markers peak about a day after the race and need a week or more to settle.",
      "Below is a week-by-week post-marathon recovery plan, the signs that tell you to wait, and how to pick your next plan once you are ready to train again.",
    ],
    sections: [
      {
        heading: "Marathon recovery plan, week by week",
        body: [
          "This schedule follows the shape of two published plans (as of Nov 29, 2026): the 4-week Runner's World reverse taper by Kate Baird and Hal Higdon's 5-week Novice post-marathon program. Move on only when the right-hand column is true. If it is not, repeat the week, which is what Baird recommends.",
        ],
        table: {
          columns: ["When", "What to do", "Move on when"],
          rows: [
            ["Days 1 to 3", "No running. Walk gently, eat, sleep. Avoid whole days on the couch.", "Walking and stairs get easier each day"],
            ["Days 4 to 7", "Optional short easy jog (Higdon suggests about 2 miles on day 4) or easy cross-training", "Soreness is fading, not building"],
            ["Week 2", "3 to 4 short easy runs at conversational effort (about 2 to 4 out of 10)", "Stairs feel normal and legs no longer feel heavy"],
            ["Week 3", "Easy runs plus one longer easy run of 50 to 70 minutes", "Easy runs feel easy"],
            ["Week 4", "Add strides or one threshold session. Keep everything else easy.", "Energy, sleep and appetite are back to normal"],
            ["Week 5 (optional)", "A low-key 5K or half marathon run at easy effort, or start a base block", "No new aches or pains"],
          ],
        },
        closing: [
          "Feeling good after a week is normal: a small study cited by Runner's World found VO2 max and running economy back at prerace levels by day 7. Muscle repair takes longer, so keep the first two weeks easy anyway.",
        ],
      },
      {
        heading: "How long does it take to recover from a marathon?",
        body: [
          "Plan on about 4 weeks before hard workouts, and longer after a race that went badly or left you hurt. Easy running usually comes back in week 2.",
          "The research points the same way. In 15 recreational runners, the muscle enzyme creatine kinase peaked 24 hours after a marathon at about 15 times its normal level and took a week to return to baseline, while another marker (LDH) stayed raised for 2 weeks. Muscle biopsies from marathon runners showed fiber damage in the first days after the race, with repair progressing over the next 3 to 4 weeks.",
          "An old rule of thumb, one easy day per mile raced, lands in the same place: about 26 days before you race or train hard again.",
        ],
      },
      {
        heading: "What happens to your body after a marathon?",
        body: [
          "Three things need time. First, muscle: thousands of landings damage fibers, mostly in the legs, and that damage shows up in blood markers for a week or more. Second, fuel: Hal Higdon notes, citing Ball State researcher David Costill, that some highly trained runners restore muscle glycogen within a week while others take up to a month.",
          "Third, illness risk. In a study of Los Angeles Marathon runners, 12.9% of those who had not been sick before the race reported an infection, such as a cold, in the week after it, compared with 2.2% of similar experienced runners who did not race. Sleep, food and fewer extra stressors that week are worth more than any gadget.",
        ],
      },
      {
        heading: "The first 72 hours after a marathon",
        body: [
          "Get warm and dry, then eat and drink. Carbohydrate refills glycogen and protein supports muscle repair, so a normal meal with both covers it. Baird notes that the body's inflammatory response stays raised for at least the first 48 hours, so these days are for rest, not running.",
          "Rest does not mean lying still all day. The Runner's World plan suggests walking, gentle stretching or easy yoga to keep blood moving. Sightseeing after a destination race counts.",
        ],
        bullets: [
          "Walk a little every day.",
          "Eat regular meals with carbohydrate and protein.",
          "Make sleep the priority.",
          "Book nothing hard: no gym sessions, no runs.",
        ],
      },
      {
        heading: "Signs you are not recovered yet",
        body: [
          "Use how you feel, not the calendar. Stay on the current week, or take extra [rest days](/guides/rest-days-for-runners), if any of these apply:",
        ],
        bullets: [
          "Easy runs feel like hard efforts, or your heart rate is higher than usual at easy pace.",
          "Soreness is not improving after a few easy days.",
          "Sleep, mood or appetite are still off.",
          "You have a new pain, or any pain that changes how you run. See a medical professional if it persists.",
        ],
      },
      {
        heading: "Choosing your next plan after a marathon",
        body: [
          "Once week 4 feels normal, a short base block bridges recovery and the next build. The [4-week base building plan](/plans/base-building-4-week) keeps the running easy while your weekly volume comes back.",
          "For the next race-specific build, match the plan to how the last one went. [Hal Higdon's Novice 1 marathon plan](/plans/higdon-marathon-novice-1) is an 18-week plan built for first-time marathoners. [Pfitz 18/55](/plans/pfitzinger-18-55) is 18 weeks with mileage that peaks at 55 miles a week. [The Hansons Marathon Method](/plans/hansons-marathon-method) caps the long run at 16 miles.",
          "Not sure which fits? The [plan finder](/#plan-finder) suggests plans from your race distance, current weekly mileage and running days. If your last cycle ended in injury or a big fade, [a running coach](/coaches) can help you plan the next build.",
        ],
      },
      {
        heading: "The short version",
        body: [
          "Rest for 3 days, run easy for 2 weeks, add volume in week 3 and intensity in week 4, and repeat any week that does not feel right. Your next marathon build starts better from a recovered body than from a rushed one.",
        ],
      },
    ],
    faq: [
      {
        q: "How long does it take to recover from a marathon?",
        a: "Most published recovery plans take 4 to 5 weeks before hard training returns. Muscle damage markers usually settle within 1 to 2 weeks, but biopsies show repair continuing for 3 to 4 weeks, so keep running easy for the first 3 weeks.",
      },
      {
        q: "What is a good marathon recovery plan?",
        a: "Three days of rest and walking, then short easy runs in week 2, one longer easy run of 50 to 70 minutes in week 3, and strides or one threshold session in week 4. Repeat any week where easy runs still feel hard.",
      },
      {
        q: "What happens to your body after a marathon?",
        a: "Leg muscle fibers are damaged, glycogen is used up and infection risk rises for about a week. In one Los Angeles Marathon study, 12.9% of finishers reported an infection in the week after the race, compared with 2.2% of similar runners who did not race.",
      },
    ],
    relatedPlans: [
      "base-building-4-week",
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
    sources: [
      { label: "Runner's World: 4-Week Marathon Recovery and Reverse Taper Plan (Kate Baird)", url: "https://www.runnersworld.com/training/a73622064/marathon-recovery-reverse-taper-plan/" },
      { label: "Hal Higdon: Post Marathon Recovery, Novice program", url: "https://www.halhigdon.com/training-programs/post-marathon-recovery/novice-post-marathon/" },
      { label: "Effect of a marathon run on serum lipoproteins, creatine kinase, and lactate dehydrogenase in recreational runners (PubMed 16739683)", url: "https://pubmed.ncbi.nlm.nih.gov/16739683/" },
      { label: "Warhol et al. 1985, Skeletal muscle injury and repair in marathon runners after competition (PubMed)", url: "https://pubmed.ncbi.nlm.nih.gov/3970143/" },
      { label: "Nieman et al. 1990, Infectious episodes in runners before and after the Los Angeles Marathon (PubMed)", url: "https://pubmed.ncbi.nlm.nih.gov/2266764/" },
    ],
  },
  {
    slug: "heart-rate-training-for-runners",
    title: "Running Heart Rate: What Is Normal, Plus Zones",
    description:
      "What is a normal heart rate when running? Target ranges by age (American Heart Association), the five heart rate zones, and how to keep easy runs easy.",
    targetQuery: "running heart rate / normal heart rate when running / average heart rate while running",
    updated: "2026-12-01",
    intro: [
      "**TL;DR:** There is no single normal heart rate when running. The American Heart Association puts moderate exercise at about 50 to 70% of your maximum heart rate and vigorous exercise at about 70 to 85%, with maximum estimated as 220 minus your age. For a 40-year-old, that is about 90 to 126 bpm on an easy run and up to about 153 bpm on a hard one.",
      "Heart rate training uses those ranges to keep easy runs easy and hard runs hard. Below: a target table by age, the five zones, and how to start. To turn a race result into training paces, use the [training pace calculator](/calculator).",
    ],
    sections: [
      {
        heading: "What is a normal heart rate when running?",
        body: [
          "It depends on your age, fitness and how hard you are running. The ranges below are the American Heart Association's targets, based on a maximum of 220 minus age. They are averages, not limits, and your own maximum can be higher or lower.",
        ],
        table: {
          columns: ["Age", "Estimated max (bpm)", "Easy or moderate run, 50 to 70% (bpm)", "Hard run, 70 to 85% (bpm)"],
          rows: [
            ["20", "200", "100 to 140", "140 to 170"],
            ["30", "190", "95 to 133", "133 to 162"],
            ["40", "180", "90 to 126", "126 to 153"],
            ["50", "170", "85 to 119", "119 to 145"],
            ["60", "160", "80 to 112", "112 to 136"],
            ["70", "150", "75 to 105", "105 to 128"],
          ],
        },
        closing: [
          "A normal resting heart rate for most adults is 60 to 100 bpm, and an athlete or more active person can be as low as 40 (AHA). Heat, hills, stress, caffeine and poor sleep all push running heart rate up at the same pace.",
          "Some medicines may lower your maximum heart rate and your target zone. If you have a heart condition or take medication, the AHA advises asking your doctor what your target should be.",
        ],
      },
      {
        heading: "Why heart rate over pace?",
        body: [
          "Pace tells you how fast you are moving; heart rate tells you how hard your body is working to do it. On a hot day, at altitude, or after a night of poor sleep, the same pace costs significantly more cardiovascular effort. A heart rate monitor accounts for those variables automatically. The easy-run zone stays the easy-run zone regardless of conditions.",
          "The most common mistake heart rate training catches is running easy days too hard. A heart rate ceiling keeps easy work easy, which protects recovery so the hard sessions count.",
        ],
      },
      {
        heading: "The five heart rate zones",
        body: [
          "Most zone systems split effort into five levels by percentage of maximum heart rate. These are the zones Polar publishes:",
        ],
        bullets: [
          "Zone 1 (50 to 60% of max): very light, recovery jogs and walking.",
          "Zone 2 (60 to 70%): light, easy runs and most long-run miles.",
          "Zone 3 (70 to 80%): moderate, steady running.",
          "Zone 4 (80 to 90%): hard, the basis of threshold training.",
          "Zone 5 (90 to 100%): maximum, efforts you can hold for only a few minutes.",
        ],
        closing: [
          "For your maximum, 220 minus age is the common estimate. A large analysis of 18,712 people found 208 minus 0.7 x age fits better, especially for older adults (Tanaka et al., 2001). At age 40, that is 180 vs 180; at 60, it is 160 vs 166. A hard race finish on your own watch beats any formula.",
        ],
      },
      {
        heading: "Zone 2: the zone that matters most",
        body: [
          "Zone 2 is where most distance running happens. Polar describes it as light effort you can hold for a long time, the zone that builds endurance.",
          "Zone 2 feels slow. For many runners starting heart rate training, a Zone 2 effort means slowing down more than they expect compared to their usual easy pace. That is not a fitness problem: it is evidence that their usual easy pace was not easy at all. The adaptation is worth the patience: after several weeks of genuine Zone 2 work, pace at the same heart rate improves noticeably.",
          "The pace calculator gives you training paces from a recent race time. Compare your computed easy pace to your Zone 2 ceiling: they should roughly match. If your easy-pace target is faster than what keeps you in Zone 2, use heart rate rather than pace on easy days.",
        ],
      },
      {
        heading: "How to build your training week around zones",
        body: [
          "Keep most of your running easy. Polar says ideally 80% of endurance training should be in zones 1 and 2, with the rest harder.",
          "Easy days (recovery runs, base-building runs, and most of your long run) target Zone 2. Quality workouts (tempo runs, interval sessions, marathon-pace work) push into Zone 3 and 4. Reserve Zone 5 for brief strides and race efforts. For how to run the hard sessions, see [interval training for runners](/guides/interval-training-for-runners).",
          "Plans built on progressive mileage, like the [4-week base building plan](/plans/base-building-4-week), [Higdon Half Marathon Novice 1](/plans/higdon-half-novice-1) or [Pfitzinger 18/55](/plans/pfitzinger-18-55), follow this pattern. Their easy days should stay easy, and heart rate gives you an objective check.",
        ],
      },
      {
        heading: "Getting started with heart rate training",
        body: [
          "You need a heart rate monitor. Most GPS watches have a wrist sensor. If readings jump around on fast reps, a chest strap is the usual fix.",
          "Spend the first two weeks simply observing. Run your normal routes at your normal effort and note what zones you actually occupy. Many runners are surprised to find their easy runs sitting firmly in Zone 3. That observation alone is the case for changing how you train.",
          "After the observation phase, set an alarm on your watch for your Zone 2 ceiling and commit to keeping easy runs below it for a full training block, at least six to eight weeks. Your pace in Zone 2 will improve. When it does, the tempo and interval sessions you layer on top will land on a stronger aerobic base, and the improvements at race pace will follow.",
          "If you would rather have someone set your zones and read the data with you, [browse running coaches](/coaches).",
        ],
      },
    ],
    faq: [
      {
        q: "What is a normal heart rate when running?",
        a: "For most adults, about 50 to 70% of maximum heart rate on an easy run and 70 to 85% on a hard run (American Heart Association). With max estimated at 220 minus age, a 40-year-old would be about 90 to 126 bpm easy and up to 153 bpm hard.",
      },
      {
        q: "What is a good average heart rate while running?",
        a: "There is no single good average, because it depends on age, fitness and how hard the run was. Compare your average with the age table above: an easy run should sit in the 50 to 70% column.",
      },
      {
        q: "How do I find my maximum heart rate?",
        a: "220 minus your age is the usual estimate; 208 minus 0.7 x age fits large studies better (Tanaka et al., 2001). The highest reading you see at the end of an all-out 5K, after a full warm-up, is more personal. Check with a doctor first if you have a heart condition.",
      },
      {
        q: "What heart rate should I run easy runs at?",
        a: "Zone 2, about 60 to 70% of your maximum. With a 180 bpm max, that is 108 to 126 bpm. The pace will feel slow at first; that is normal.",
      },
      {
        q: "What is cardiac drift?",
        a: "Cardiac drift is heart rate creeping up during a long run while pace stays the same. It is more common in heat and on runs over about 90 minutes. Drink, slow down a little, and allow some drift on long hot runs; see [running in the heat](/guides/running-in-heat).",
      },
      {
        q: "Should I use heart rate for all my workouts?",
        a: "Heart rate works best for easy runs, long runs and steady efforts. On short fast reps it lags behind your effort, so use pace or feel for intervals.",
      },
      {
        q: "Does heart rate training work for beginners?",
        a: "Especially well. New runners have no established pace reference for easy effort, and heart rate gives them an objective ceiling that prevents the most common new-runner mistake: running every session too hard, getting injured or burned out, and quitting. Starting with heart rate training builds the aerobic base that every other improvement depends on.",
      },
    ],
    relatedPlans: [
      "base-building-4-week",
      "higdon-half-novice-1",
      "pfitzinger-18-55",
      "hansons-marathon-method",
    ],
    sources: [
      { label: "American Heart Association: Target Heart Rates Chart (last reviewed Aug 12, 2024), checked 2026-12-01", url: "https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates" },
      { label: "Polar: Heart rate zones, checked 2026-12-01", url: "https://www.polar.com/blog/running-heart-rate-zones-basics/" },
      { label: "Tanaka, Monahan and Seals (2001), Age-predicted maximal heart rate revisited, JACC", url: "https://pubmed.ncbi.nlm.nih.gov/11153730/" },
    ],
  },
  {
    slug: "how-to-breathe-while-running",
    title: "How to Breathe While Running: Rhythm, Technique, and the Side-Stitch Fix",
    description:
      "How to breathe efficiently while running — belly vs. chest breathing, the 2:2 and 3:2 rhythm patterns, nose vs. mouth, and how to stop a side stitch.",
    targetQuery: "how to breathe while running / breathing while running",
    updated: "2026-11-24",
    intro: [
      "To breathe while running, use belly (diaphragmatic) breathing and a simple footstrike rhythm. A common pattern is two steps in and two steps out at moderate effort, or three steps in and two out when you are running easy. Breathe through both nose and mouth once the pace gets harder. If you are gasping on an easy run, slow down until you can speak in full sentences.",
      "The sections below cover belly breathing, breathing rhythms, and side stitches.",
    ],
    sections: [
      {
        heading: "How to breathe while running?",
        body: [
          "To breathe while running, use belly (diaphragmatic) breathing and a simple footstrike rhythm. A common pattern is two steps in and two steps out at moderate effort, or three steps in and two out when you are running easy. Breathe through both nose and mouth once the pace gets harder. If you are gasping on an easy run, slow down until you can speak in full sentences.",
        ],
      },
      {
        heading: "Why breathing feels hard (and what it usually means)",
        body: [
          "If you are gasping at what should be an easy pace, you are almost certainly running too fast for your current aerobic fitness — not breathing incorrectly. The cardiovascular system needs months of consistent training to become efficient at delivering oxygen to working muscles. A brand-new runner who struggles to breathe at 10:00 per mile is not doing anything wrong; their system simply hasn't adapted yet.",
          "The talk test is the simplest guide. Easy running should be comfortable enough to say full sentences. If you cannot, slow down until you can. That effort is where aerobic adaptation actually happens. Struggling through runs that are too hard just delays the fitness you are trying to build.",
          "Breathing difficulty at hard effort — tempo runs, intervals, the final mile of a race — is normal and expected. Your body needs more oxygen than your respiratory system can comfortably supply, and that is the point. Difficulty at easy effort is a signal to slow down; difficulty at race effort is the race.",
        ],
      },
      {
        heading: "Belly breathing: how to get more air per breath",
        body: [
          "Most people breathe shallowly from the chest, which uses the upper lungs and draws in less air per breath. Diaphragmatic breathing — letting your belly expand as you inhale — uses the full depth of your lungs and is more efficient at the volumes running demands.",
          "To feel the difference, stand still and place one hand on your chest and one on your stomach. Breathe in: if your chest rises and your stomach stays flat, you're chest-breathing. Now try to push your stomach out as you inhale, keeping the chest relatively still. That is belly breathing, and it lets you move more air with less effort.",
          "Practise for a minute or two before a run or during a slow cooldown. Over a few weeks it starts to feel natural at easy running paces, and you'll notice less breathlessness for the same effort.",
        ],
      },
      {
        heading: "Breathing rhythms: the 2:2 and 3:2 patterns",
        body: [
          "A breathing rhythm ties your inhale and exhale to your footfalls. The two most practical patterns are the 2:2 (inhale for two steps, exhale for two steps) and the 3:2 (inhale for three, exhale for two).",
          "At easy and moderate paces, most runners find the 3:2 pattern comfortable: it gives a slightly longer inhale, which suits relaxed aerobic effort. As pace rises — threshold runs, race pace — the 2:2 pattern matches the increased demand naturally. At very hard intervals, a 2:1 pattern or simply breathing as fast as your body demands is normal; don't fight it.",
          "Coach Jack Daniels advocated for odd-total patterns (3:2 or 2:1) on the theory that alternating which foot strikes the ground on the exhale reduces repetitive diaphragm stress. The evidence for injury prevention is not conclusive, but many runners find an odd pattern feels slightly more balanced. Experiment on an easy run to see what feels natural, rather than forcing a fixed pattern from the start.",
        ],
        bullets: [
          "Easy runs: 3:2 (inhale 3 steps, exhale 2) — relaxed, enough air, sustainable.",
          "Tempo and marathon pace: 2:2 — slightly quicker, matches higher demand.",
          "Hard intervals: 2:1 or whatever your body demands — don't restrict breathing to chase a pattern.",
          "No pattern feels right? Try counting only your inhale for a few minutes to establish a rhythm, then add the exhale.",
        ],
      },
      {
        heading: "Nose vs. mouth: what actually works",
        body: [
          "Nasal breathing filters, warms, and humidifies air, and it produces slightly more nitric oxide, which helps dilate blood vessels. In theory, useful. In practice, most runners breathe through both nose and mouth simultaneously above an easy effort, and that is completely fine.",
          "Nasal breathing alone limits the volume of air you can move, which matters at race effort. Do not restrict yourself to nose-only breathing during hard running — you need the airflow. If someone tells you to keep your mouth closed during a 5K, ignore it.",
          "In cold weather, breathing through your nose or wearing a light buff or gaiter over your mouth reduces the chance of throat irritation from cold, dry air. For everyday easy runs below freezing, nasal breathing or covering the mouth is a practical comfort choice, not a performance requirement.",
        ],
      },
      {
        heading: "The side stitch: cause and fix",
        body: [
          "A side stitch is a sharp, cramping pain below the ribs — most often on the right side — that appears during running and fades when you stop or slow down. It is extremely common among beginners and still hits experienced runners occasionally.",
          "The most supported explanation is stress on the ligaments connecting the diaphragm to surrounding organs, combined with shallow or uneven breathing that keeps the diaphragm from relaxing fully. Eating within 1 to 2 hours before a run is a reliable trigger, because the stomach and liver are heavier and pull harder on those ligaments.",
          "The most reliable in-run fix: exhale forcefully when the foot on the opposite side from the stitch strikes the ground. If the stitch is on your right, exhale as your left foot hits. This shifts the downward force of the diaphragm to the less-affected side. You can also press firmly on the painful spot with two or three fingers while maintaining your pace. If neither works, slow to a walk, take slow deep belly breaths, and the stitch almost always passes within a minute.",
        ],
        bullets: [
          "Prevent stitches: avoid eating 1 to 2 hours before running; start slowly and let breathing settle.",
          "In-run fix: exhale as the foot opposite the stitch strikes the ground.",
          "Also try: press firmly on the painful spot; slow to a walk and breathe deeply.",
          "If stitches are persistent and severe, check with a doctor to rule out other causes.",
        ],
      },
      {
        heading: "What good breathing looks like at each effort level",
        body: [
          "Easy runs: full sentences without pausing. You notice your breathing but it does not dominate your attention. This is the effort where 80 percent of training should happen. If you can't talk, slow down.",
          "Marathon and half-marathon pace: short phrases are possible. Breathing is purposeful but not laboured. This is the effort your body will hold for hours in a race — it should feel honest, not desperate.",
          "Tempo runs: one or two words maximum. Comfortably hard. You can feel the effort in your breathing but you are in control. The anystride pace calculator at /calculator gives you the exact tempo pace for your current fitness so you can dial this effort in precisely.",
          "Hard intervals: heavy breathing is unavoidable and correct. You are working near your aerobic ceiling. A few minutes of this is exactly what interval training is for — see the interval training guide for how to structure sessions.",
          "The talk test matches these levels and is the simplest way to know you are training in the right zone without a heart rate monitor.",
        ],
      },
    ],
    faq: [
      {
        q: "How to breathe while running?",
        a: "To breathe while running, use belly (diaphragmatic) breathing and a simple footstrike rhythm: two steps in and two steps out at moderate effort, or three steps in and two out on an easy run. Breathe through both nose and mouth once the pace gets harder. If you are gasping on an easy run, slow down until you can speak in full sentences.",
      },
      {
        q: "Should I breathe through my nose or my mouth while running?",
        a: "Most runners breathe through both simultaneously once effort rises above easy pace, and that is fine. Nose-only breathing limits airflow at hard efforts, so don't force it. In cold weather, nasal breathing or covering your mouth reduces throat irritation — a comfort choice, not a performance requirement.",
      },
      {
        q: "What is the 2:2 breathing pattern for running?",
        a: "Inhale for two footstrikes, exhale for two footstrikes. It is a common rhythm at moderate to hard paces. At easier paces, the 3:2 pattern (inhale three steps, exhale two) gives a slightly longer breath. Neither is mandatory — treat them as starting points and adapt to what feels natural.",
      },
      {
        q: "Why am I always out of breath when running?",
        a: "Most likely you are running faster than your current aerobic fitness can support. The fix is to slow down until you can speak in full sentences, and keep running at that effort consistently over weeks. Aerobic capacity builds gradually. If breathlessness is severe, sudden, or comes with chest pain or dizziness, see a doctor.",
      },
      {
        q: "How do I stop getting a side stitch when running?",
        a: "In the moment: exhale as the foot opposite the stitch strikes the ground, or press firmly on the painful spot. To prevent them: avoid eating in the 1 to 2 hours before running, warm up gradually, and focus on full belly breaths rather than shallow chest breathing.",
      },
      {
        q: "Does breathing technique actually affect running performance?",
        a: "Diaphragmatic breathing helps you move more air per breath, which matters at any pace. Rhythm patterns help some runners stay relaxed and avoid shallow chest-breathing under fatigue. The bigger lever is aerobic fitness itself — consistent training at easy effort improves your body's ability to use oxygen far more than any breathing drill. Technique supports fitness; it does not replace it.",
      },
    ],
    relatedPlans: ["couch-to-5k", "base-building-4-week", "bridge-to-10k"],
    sources: [
      {
        label: "Jack Daniels, \"Breathing Rhythm For Runners\", VDOT",
        url: "https://news.vdoto2.com/2018/10/breathing-rhythm-for-runners/",
      },
      {
        label: "Harbour et al. (2022), \"Breath Tools: A Synthesis of Evidence-Based Breathing Strategies to Enhance Human Running\"",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8967998/",
      },
      {
        label: "Morton and Callister, \"Exercise-Related Transient Abdominal Pain (ETAP)\"",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4281377/",
      },
    ],
  },
  {
    slug: "race-day-preparation",
    title: "Race Day Preparation: What to Do the Week, Night and Morning Before",
    description: "A practical race-day checklist covering the final week, pre-race meals, warm-up approach and pacing strategy for 5K through marathon.",
    targetQuery: "race day tips / marathon race day preparation / what to do before a race",
    updated: "2026-11-09",
    intro: [
      "Race day preparation begins well before the morning of the race. What you eat, how you sleep and what gear you check the night before matters as much as your warm-up routine. Most race-day problems — wrong shoes, an upset stomach, a too-fast opening mile — are predictable and preventable.",
      "These are general guidelines, not a universal prescription. What works for one runner's marathon may not suit another runner's 5K. Use your training runs to test everything before race week.",
    ],
    sections: [
      {
        heading: "The final week: extend the taper, not the worry",
        body: [
          "In the final week of a training plan the volume drops sharply. That reduction feels uncomfortable — many runners feel sluggish, restless or suddenly unfit. This is a normal response to reducing training load, not evidence that fitness has disappeared.",
          "Keep the few remaining easy runs genuinely easy. Avoid unfamiliar hard sessions, long hikes or standing for many hours in the days before the race. Sleep as much as your schedule allows. The night before the race is too late to make up for a sleep deficit earlier in the week — prioritise the two nights before race day, not just the last one.",
        ],
      },
      {
        heading: "What to eat the day before",
        body: [
          "Choose familiar foods that sit well. The day before a marathon or half marathon, most runners focus on carbohydrate-rich meals — pasta, rice, bread, potatoes — because glycogen stores take roughly 24 hours to fully top up. Avoid foods that reliably cause digestive discomfort: excessive fibre, very spicy dishes, alcohol or large amounts of fat close to bedtime.",
          "There is no single pre-race meal that works for everyone. If pasta has caused problems before, choose something else you know agrees with you. The goal is to arrive at the start line with full fuel stores and a settled stomach.",
        ],
      },
      {
        heading: "Race morning nutrition",
        body: [
          "Eat a familiar, carbohydrate-based meal two to three hours before the start. Toast, porridge, bagels and bananas are common choices because they are easily digested and reliably tolerated. Larger meals need more time; a smaller snack one to two hours out is an option if the race starts early.",
          "Avoid eating anything new on race morning. If you have not eaten a particular food before a long run, do not try it before a race. The same applies to gels, drinks or supplements offered at the expo or the start-line merchandise stands.",
        ],
        bullets: [
          "Eat two to three hours before the start where possible.",
          "Choose foods you have used before long training runs.",
          "Drink fluids steadily in the hours before the start; do not force large amounts immediately before the gun.",
          "Avoid caffeine if you have not tested its effect on your digestion during training.",
        ],
      },
      {
        heading: "Gear check the night before",
        body: [
          "Lay out everything you plan to wear and carry. Check the race information for bag-drop rules, what the course provides and what you need to carry yourself. Attach your bib to your race shirt and confirm your timing chip is in place if one was included.",
        ],
        bullets: [
          "Shoes: worn-in shoes you have trained in, not a new pair.",
          "Socks: the same socks you have used on long runs.",
          "Bib and timing chip: attached and confirmed.",
          "Fuel: gels, chews or food you practiced with in training.",
          "Clothing appropriate for the forecast: check the morning temperature, not the afternoon.",
          "Transport plan: allow time for travel, parking and queuing at gear check.",
        ],
      },
      {
        heading: "Warming up by race distance",
        body: [
          "For a 5K or 10K, a proper warm-up matters: racing starts fast, and cold muscles are less efficient and more prone to strain. Ten to fifteen minutes of easy jogging followed by two or three short strides at roughly race effort primes the cardiovascular system before the gun.",
          "For a half marathon or marathon, a full warm-up is less important. The first kilometre or two of a long race serves as the warm-up. A short walk or light jog from the transport to the start area is enough. Avoid a full warm-up followed by 30 minutes in a crowded pen — you may be colder and stiffer at the gun than if you had not warmed up at all.",
        ],
      },
      {
        heading: "Pacing: start slower than feels right",
        body: [
          "The most common race mistake is going out too fast. Adrenaline, fresh legs and crowd energy make the opening pace feel easier than it is. A pace that feels comfortable in the first kilometre can represent several seconds per kilometre faster than your plan.",
          "Use a recent race result or training run to set a realistic target. The Anystride calculator at /calculator gives pace estimates from a recent result, but those are projections rather than promises. Leave the first section slightly slower than goal pace rather than banking time. For longer races, see the negative-splits guide for a pacing approach.",
        ],
      },
      {
        heading: "Execute your practiced nutrition plan",
        body: [
          "Carry or arrange access to the fuel you practiced in training. Check what the aid stations provide — including gel brand and flavour — before race day, not at mile 15. If the course supplies a product you have not used, supplement with your own or take water only.",
          "Start taking fuel early, before you feel depleted. For runs over 90 minutes, begin carbohydrate intake in the first 30 to 45 minutes. Use elapsed time rather than mile markers as your guide, since pace varies and markers can be hard to read in a crowd.",
        ],
      },
    ],
    faq: [
      {
        q: "What should I eat the morning of a race?",
        a: "A familiar carbohydrate-based meal two to three hours before the start: toast, porridge, a bagel or banana are common choices. Eat what you have used before long training runs. Avoid anything new, spicy, high in fibre or high in fat.",
      },
      {
        q: "How early should I arrive at a race?",
        a: "Allow time for travel delays, bag drop, toilet queues and reaching your starting corral. For large races, queues for toilets and gear check can be 20 to 30 minutes long. Arriving an hour before the start is a reasonable default for a half or full marathon.",
      },
      {
        q: "Should I wear new shoes to a race?",
        a: "No. Wear shoes you have trained in and broken in over at least several weeks. New shoes introduce unknown pressure points at exactly the moment you cannot stop to address them.",
      },
      {
        q: "What if I cannot sleep the night before the race?",
        a: "This is very common and less harmful than it feels. Sleep two nights before the race matters more than the night immediately before it. Rest in bed even if sleep is poor, avoid alcohol, and do not force a full meal if nerves affect your appetite.",
      },
      {
        q: "How do I warm up for a marathon?",
        a: "A formal warm-up is not required for a marathon. Walk from transport to the start area and use the opening kilometres as a gradual build. For a 5K or 10K, 10 to 15 minutes of easy jogging and a few short strides before the start is worthwhile.",
      },
    ],
    relatedPlans: [
      "couch-to-5k",
      "bridge-to-10k",
      "higdon-half-novice-1",
      "higdon-marathon-novice-1",
      "pfitzinger-18-55",
    ],
  },
];
