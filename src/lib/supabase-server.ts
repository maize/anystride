import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { marketplaceOrigin } from "./marketplace-config";

const AUTH_COOKIE = /(?:^|-)auth-token(?:\.\d+)?$/;

/** Signed-in user id for comparisons that must not be sent to the client. No session cookie means no lookup. */
export async function optionalSignedInUserId() {
  try {
    const store = await cookies();
    if (!store.getAll().some((cookie) => cookie.name.startsWith("sb-") && AUTH_COOKIE.test(cookie.name))) return null;
    const supabase = await accountAuthClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user || user.is_anonymous) return null;
    return user.id;
  } catch {
    return null;
  }
}

export async function accountAuthClient(writable = false) {
  const origin = marketplaceOrigin();
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookieOptions: { httpOnly: true, secure: origin.startsWith("https:"), sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        // Proxy refreshes sessions for Server Components, which cannot write cookies.
        if (writable) values.forEach(({ name, value, options }) => store.set(name, value, options));
      },
    },
  });
}
