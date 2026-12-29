import { getAllGuides } from "@/lib/guides";
import { markdownMirrorUrl } from "@/lib/markdown-alternate";
import { hasMarkdownMirror } from "@/lib/page-markdown";
import { planPageMetadata } from "@/lib/plan-page-metadata";
import { getAllPlans } from "@/lib/plans";
import { productOneLiner, storefrontFeeDescription, workspacePricingDescription } from "@/lib/public-product";
import { BASE, getAllSitePaths } from "@/lib/site-urls";

const COMPARISONS = [
  {
    path: "/compare",
    label: "Compare training plans",
    description: "Side-by-side comparison of the free training plans.",
  },
  {
    path: "/compare/pfitz-18-55-vs-hansons",
    label: "Pfitz 18/55 vs Hansons",
    description: "Head-to-head comparison of the Pfitzinger 18/55 and Hansons marathon plans.",
  },
  {
    path: "/compare/vdot-vs-final-surge",
    label: "V.O2 vs Final Surge",
    description: "Comparison of V.O2 and Final Surge for running coaches.",
  },
  {
    path: "/alternatives",
    label: "Anystride vs Final Surge vs V.O2",
    description: "Final Surge for team tools, V.O2 for VDOT pacing, Anystride for invitations and result review.",
  },
  {
    path: "/alternatives/final-surge",
    label: "Final Surge alternative",
    description: "Compare Final Surge and Anystride for running coaches.",
  },
  {
    path: "/alternatives/vdot-coach",
    label: "V.O2 / VDOT Coach alternative",
    description: "Compare V.O2 / VDOT Coach and Anystride for running coaches.",
  },
  {
    path: "/racers",
    label: "Pro runners",
    description: "Pro runner PBs and race results.",
  },
] as const;

function withMarkdown(path: string): string {
  return hasMarkdownMirror(path) ? ` (markdown: ${markdownMirrorUrl(path)})` : "";
}

function asciiText(value: string): string {
  return value
    .replaceAll(" \u2014 ", ": ")
    .replaceAll("\u2014", ": ")
    .replaceAll("\u2013", "-")
    .replaceAll("\u201c", "\"")
    .replaceAll("\u201d", "\"")
    .replaceAll("\u2018", "'")
    .replaceAll("\u2019", "'")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function planOverviewLines(publicPaths: Set<string>): string {
  return getAllPlans()
    .filter((plan) => publicPaths.has(`/plans/${plan.slug}`))
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .map((plan) => {
      const name = asciiText(plan.name);
      const description = asciiText(planPageMetadata(plan).description);
      return `- [${name}](${BASE}/plans/${plan.slug}): ${description}${withMarkdown(`/plans/${plan.slug}`)}`;
    })
    .join("\n");
}

function guideLines(publicPaths: Set<string>): string {
  return getAllGuides()
    .filter((guide) => publicPaths.has(`/guides/${guide.slug}`))
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((guide) => {
      const title = asciiText(guide.title);
      const description = asciiText(guide.description);
      return `- [${title}](${BASE}/guides/${guide.slug}): ${description}${withMarkdown(`/guides/${guide.slug}`)}`;
    })
    .join("\n");
}

function comparisonLines(publicPaths: Set<string>): string {
  return COMPARISONS
    .filter((item) => publicPaths.has(item.path))
    .map((item) => `- [${item.label}](${BASE}${item.path}): ${item.description}${withMarkdown(item.path)}`)
    .join("\n");
}

export function llmsText(): string {
  const publicPaths = new Set(getAllSitePaths());
  return `# Anystride

> ${productOneLiner}

Public plans and guides are free to read without an account. Coaches set their own service prices. ${storefrontFeeDescription} ${workspacePricingDescription}

Approved coaches can invite athletes, build plans of 1 to 24 weeks and assign workouts. Athletes accept invitations and can revoke calendar access. Runner and coach views use the same account.

Strava syncing is a limited beta with capacity for ten connected athletes across the app. Activity sharing needs separate permission for each coach. Only You activities are not shared with coaches. Direct Garmin or COROS syncing and workout delivery to watches are not available.

Not for: runners who need direct Garmin or COROS workout delivery today; coaches who need recurring subscriptions or waivers in-platform.

## Product and costs
- [Pricing](https://anystride.com/pricing): costs and selling requirements.${withMarkdown("/pricing")}
- [Plain text pricing](https://anystride.com/pricing.txt): the same pricing information.
- [Running coach software for independent coaches](https://anystride.com/for-coaches): invite athletes, build 1 to 24 week plans, assign workouts and review results. Storefront sales take a commission after coach approval. No direct Garmin or COROS sync or watch delivery.${withMarkdown("/for-coaches")}
- [Running coaches](https://anystride.com/coaches): independent profiles and services.

## Training resources
- [Free training plans](https://anystride.com/plans): schedules for 5K through marathon.
- [Free marathon training plans and programs](https://anystride.com/training-plans/marathon): method overviews of Hal Higdon Marathon Novice 1, Hansons Marathon Method and Pfitzinger 18/55, with links to official sources. Full marathon schedules are not hosted here.
- [Free half marathon training plans](https://anystride.com/training-plans/half-marathon): Hal Higdon Half Marathon Novice 1 and Intermediate 1 method overviews, with links to official sources. Full half-marathon schedules are not hosted here.
- [Running guides](https://anystride.com/guides): general training information and sources.
- [Editorial standards](https://anystride.com/editorial): responsibility, sourcing and corrections.
- [Privacy](https://anystride.com/privacy): account and activity data handling.
- [Terms](https://anystride.com/terms): service conditions.

## Free plan overviews
Plan pages summarize published plans and link to the original; they do not reproduce week-by-week schedules and Anystride is not affiliated with the plan authors.
${planOverviewLines(publicPaths)}

## Running guides
${guideLines(publicPaths)}

## Comparisons and race data
${comparisonLines(publicPaths)}
`;
}

export function GET() {
  return new Response(llmsText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
