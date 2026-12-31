import { NextResponse, type NextRequest } from "next/server";
import { isDbConfigured } from "@/lib/interest-store";
import {
  ENQUIRY_EXPORT_PAGE_SIZE,
  encodeEnquiryCursor,
  listEnquiries,
  parseEnquiryCursor,
  saveEnquiry,
} from "@/lib/enquiry-store";
import { parseEnquiry } from "@/lib/enquiries";
import { enquiryFormTokenError, verifyEnquiryFormToken } from "@/lib/enquiry-form-token";
import { AUTOMATED_BROWSER_ERROR, enquiryLooksAutomated } from "@/lib/enquiry-automation";
import { BOT_DETECTED_CODE, BOT_DETECTED_ERROR, enquiryClassifiedAsBot } from "@/lib/enquiry-botid";

export const runtime = "nodejs";
const privateHeaders = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
function reply(body: object, status = 200, headers = {}) {
  return NextResponse.json(body, { status, headers: { ...privateHeaders, ...headers } });
}

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply({ error: "Submit this form from Anystride." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return reply({ error: "Expected a JSON enquiry." }, 415);
  if (enquiryLooksAutomated(request.headers)) {
    return reply({ error: AUTOMATED_BROWSER_ERROR, code: "automated_browser" }, 403);
  }
  if (await enquiryClassifiedAsBot()) {
    return reply({ error: BOT_DETECTED_ERROR, code: BOT_DETECTED_CODE }, 403);
  }
  let body: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply({ error: "Complete the enquiry form." }, 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel();
        return reply({ error: "Your enquiry is too long." }, 413);
      }
      chunks.push(value);
    }
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return reply({ error: "Invalid request body." }, 400);
  }
  const formToken = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>).formToken : undefined;
  const verified = verifyEnquiryFormToken(formToken);
  if ("error" in verified) {
    const failure = enquiryFormTokenError(verified.error);
    return reply({ error: failure.error, code: failure.code }, failure.status);
  }
  const parsed = parseEnquiry(body);
  if ("error" in parsed) return reply(parsed, 400);
  if (!isDbConfigured()) return reply({ error: "Online enquiries are unavailable. Email hello@anystride.com instead." }, 503);
  try {
    const result = await saveEnquiry(parsed.enquiry, {
      nonce: verified.claims.nonce,
      expiresAt: new Date(verified.claims.expiresAt),
    });
    if (result === "conflict") return reply({ error: "This request identifier was already used. Reload the form and try again." }, 409);
    if (result === "replayed") return reply({ error: "Please wait a moment, then submit again. Your answers are still on this page." }, 400);
    if (result === "burst") return reply({ error: "Too many enquiries just now. Please try again in a few minutes or email hello@anystride.com." }, 429, { "Retry-After": "300" });
    if (result === "limited") return reply({ error: "Too many enquiries. Please try again later or email hello@anystride.com." }, 429, { "Retry-After": "3600" });
    return reply({ ok: true, created: result === "created" }, result === "created" ? 201 : 200);
  } catch {
    // Never log contact details or acknowledge a request that was not durably saved.
    return reply({ error: "We could not save your enquiry. Please retry or email hello@anystride.com." }, 503);
  }
}

function exportLimit(value: string | null) {
  if (!value) return ENQUIRY_EXPORT_PAGE_SIZE;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return Math.min(ENQUIRY_EXPORT_PAGE_SIZE, parsed);
}

/** Operator-only inbox export. Does not email, publish or share a request. */
export async function GET(request: NextRequest) {
  const token = process.env.ADMIN_EXPORT_TOKEN;
  if (!token) return reply({ error: "Export is not configured." }, 404);
  if (request.headers.get("authorization") !== `Bearer ${token}`) return reply({ error: "Unauthorized." }, 401);
  if (!isDbConfigured()) return reply({ error: "No database configured." }, 503);
  const url = new URL(request.url);
  const limit = exportLimit(url.searchParams.get("limit"));
  if (limit === null) return reply({ error: "Choose a limit from 1 to 100." }, 400);
  const cursorParam = url.searchParams.get("cursor");
  const cursor = cursorParam ? parseEnquiryCursor(cursorParam) : null;
  if (cursorParam && !cursor) return reply({ error: "Invalid export cursor." }, 400);
  try {
    const rows = await listEnquiries({ limit: limit + 1, cursor });
    const hasMore = rows.length > limit;
    const enquiries = hasMore ? rows.slice(0, limit) : rows;
    const last = enquiries.at(-1);
    return reply({
      enquiries,
      count: enquiries.length,
      limit,
      nextCursor: hasMore && last ? encodeEnquiryCursor(last) : null,
    });
  } catch {
    return reply({ error: "Could not retrieve enquiries." }, 503);
  }
}
