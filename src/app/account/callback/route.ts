import { randomBytes } from "node:crypto";
import { after, NextResponse } from "next/server";
import { notifyVerifiedSignup } from "@/lib/signup-notifications";
import { accountAuthClient } from "@/lib/supabase-server";
import { marketplaceOrigin } from "@/lib/marketplace-config";
import { checkoutReturnCookie, checkoutReturnFromCookie } from "@/lib/account-return";
import { AUTH_ANALYTICS_COOKIE, AUTH_START_COOKIE, authAnalyticsCookie, authStartCookieOptions, readCookie } from "@/lib/auth-analytics";

const OTP_TYPES = new Set(["email", "magiclink", "signup"]);

type CallbackUser = {
  id: string;
  email?: string;
  created_at: string;
  confirmed_at?: string | null;
  email_confirmed_at?: string | null;
  last_sign_in_at?: string | null;
  is_anonymous?: boolean;
};

async function verifiedUser(supabase: Awaited<ReturnType<typeof accountAuthClient>>, fallback: CallbackUser | null | undefined) {
  try {
    const { data } = await supabase.auth.getUser();
    if (data?.user) return data.user;
  } catch { /* The exchange payload is enough when the Auth server lookup fails. */ }
  return fallback ?? null;
}

export async function GET(request: Request) {
  try {
    const origin = marketplaceOrigin();
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const tokenHash = url.searchParams.get("token_hash");
    const type = url.searchParams.get("type");
    const supabase = await accountAuthClient(true);
    let user: CallbackUser | null = null;
    let exchanged = false;
    if (code && code.length <= 2048) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        exchanged = true;
        user = await verifiedUser(supabase, data?.user ?? data?.session?.user);
      }
    } else if (tokenHash && tokenHash.length <= 2048 && type && OTP_TYPES.has(type)) {
      const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as "email" | "magiclink" | "signup" });
      if (!error) {
        exchanged = true;
        user = await verifiedUser(supabase, data?.user ?? data?.session?.user);
      }
    }
    if (exchanged) {
      if (user) {
        const confirmed = user;
        try { after(() => notifyVerifiedSignup({ ...confirmed, email_confirmed_at: confirmed.email_confirmed_at ?? confirmed.confirmed_at ?? undefined })); } catch { console.error("Signup notification could not be scheduled."); }
      }
      const redirectPath = checkoutReturnFromCookie(request.headers.get("cookie"));
      const response = NextResponse.redirect(`${origin}${redirectPath}`, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
      const secure = origin.startsWith("https:");
      response.cookies.set(checkoutReturnCookie, "", { path: "/account", maxAge: 0, httpOnly: true, secure, sameSite: "lax" });
      response.cookies.set(AUTH_START_COOKIE, "", { ...authStartCookieOptions(secure), maxAge: 0 });
      const analytics = authAnalyticsCookie({
        user,
        now: Date.now(),
        host: url.hostname,
        optOut: request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1",
        redirectPath,
        nonce: randomBytes(8).toString("hex"),
        pending: readCookie(request.headers.get("cookie"), AUTH_START_COOKIE) === "1",
      });
      if (analytics) response.cookies.set(AUTH_ANALYTICS_COOKIE, analytics, { path: "/", maxAge: 300, httpOnly: false, secure, sameSite: "lax" });
      return response;
    }
  } catch { /* No provider error, token or redirect target is reflected. */ }
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Could not complete sign in · Anystride</title><main>
<h1>We could not complete your sign in.</h1>
<p>This can happen if the link was opened in a different browser, has already been used, has expired, or the sign in service is temporarily unavailable.</p>
<p>Open the newest email link in the same browser and browser profile where you requested it. For example, a link requested in the in-app browser needs to open there, not in Chrome or Safari.</p>
<p>If you already signed in successfully, <a href="/account">go to your account</a>. Otherwise, <a href="/account/sign-in">request a new sign in link</a> in the browser you want to use.</p>
</main></html>`, { status: 400, headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex", "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": "default-src 'none'; base-uri 'none'; frame-ancestors 'none'" } });
}
