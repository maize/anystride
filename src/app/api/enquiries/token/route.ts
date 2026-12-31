import { NextResponse } from "next/server";
import { issueEnquiryFormToken } from "@/lib/enquiry-form-token";
import { BOT_DETECTED_CODE, BOT_DETECTED_ERROR, enquiryClassifiedAsBot } from "@/lib/enquiry-botid";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/** Uncached form token. /coaching/match is prerendered, so the token cannot live in HTML. */
export async function GET() {
  if (await enquiryClassifiedAsBot()) {
    return NextResponse.json(
      { error: BOT_DETECTED_ERROR, code: BOT_DETECTED_CODE },
      { status: 403, headers },
    );
  }
  const issued = issueEnquiryFormToken();
  if ("error" in issued) {
    return NextResponse.json(
      { error: "Online enquiries are unavailable. Email hello@anystride.com instead.", code: "token_unconfigured" },
      { status: 503, headers },
    );
  }
  return NextResponse.json(issued, { headers });
}
