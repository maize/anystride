export type AuthEntry = "coach" | "runner" | "checkout" | "invite";
export type ConfirmedAuthEvent = "sign_up" | "login";

export interface AuthAnalyticsUser {
  created_at?: string;
  confirmed_at?: string | null;
  email_confirmed_at?: string | null;
  last_sign_in_at?: string | null;
  is_anonymous?: boolean;
}

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const TWO_MINUTES = 2 * 60 * 1000;
const ONE_DAY = 24 * 60 * 60 * 1000;
const SEVEN_DAYS = 7 * ONE_DAY;
const COOKIE = /^(sign_up|login)\.(coach|runner|checkout|invite)\.([a-f0-9]{16})$/;

export const AUTH_ANALYTICS_COOKIE = "anystride_ae";
/** Same-browser marker set when an account link is requested. Holds no email or id. */
export const AUTH_START_COOKIE = "anystride_as";

/** The shared email form's destination, never the address itself. */
export function authEntry(path: string): AuthEntry {
  if (path.startsWith("/account/checkout/")) return "checkout";
  if (path === "/account/athletes") return "invite";
  if (path === "/account/coach" || path.startsWith("/account/services")) return "coach";
  return "runner";
}

function time(value: string | null | undefined) {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function recent(timestamp: number | null, now: number, windowMs: number) {
  return timestamp !== null && timestamp - now < TWO_MINUTES && now - timestamp < windowMs;
}

export function readCookie(header: string | null, name: string) {
  const value = header?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
  return value ? value : null;
}

/**
 * A confirmed magic-link callback is a signup for a new account's first session.
 * Later callbacks are logins. Anonymous or unconfirmed users are neither.
 *
 * Confirmation time is "now" when the project requires email confirmation, even
 * if the message sat unopened. Auto-confirm projects stamp confirmation at
 * account creation, so a same-browser start cookie covers a delayed first click.
 * The first session is the sign-in that just happened, not a match between
 * last_sign_in_at and email_confirmed_at.
 */
export function confirmedAuthEvent(user: AuthAnalyticsUser | null | undefined, now: number, pending = false): ConfirmedAuthEvent | null {
  if (!user || user.is_anonymous) return null;
  const created = time(user.created_at);
  const confirmed = time(user.email_confirmed_at) ?? time(user.confirmed_at);
  if (created === null || confirmed === null) return null;
  const signedIn = time(user.last_sign_in_at);
  const justConfirmed = recent(confirmed, now, FIFTEEN_MINUTES);
  const justSignedIn = signedIn === null || recent(signedIn, now, FIFTEEN_MINUTES);
  const firstConfirmationSession = signedIn === null || Math.abs(signedIn - confirmed) < TWO_MINUTES;
  const newAccount = recent(created, now, ONE_DAY);
  const recentAccount = recent(created, now, SEVEN_DAYS);
  if (justSignedIn && justConfirmed && recentAccount && firstConfirmationSession) return "sign_up";
  if (justSignedIn && pending && newAccount) return "sign_up";
  return "login";
}

export function parseAuthAnalyticsCookie(value: string) {
  const match = COOKIE.exec(value);
  if (!match) return null;
  return { event: match[1] as ConfirmedAuthEvent, entry: match[2] as AuthEntry, nonce: match[3] };
}

export function formatAuthAnalyticsCookie(event: ConfirmedAuthEvent, entry: AuthEntry, nonce: string) {
  const value = `${event}.${entry}.${nonce}`;
  return parseAuthAnalyticsCookie(value) ? value : null;
}

/** Short-lived, non-identifying cookie set only after the auth code is exchanged. */
export function authAnalyticsCookie(input: {
  user: AuthAnalyticsUser | null | undefined;
  now: number;
  host: string;
  optOut: boolean;
  redirectPath: string;
  nonce: string;
  pending?: boolean;
}) {
  if (input.optOut || (input.host !== "anystride.com" && input.host !== "www.anystride.com")) return null;
  const event = confirmedAuthEvent(input.user, input.now, Boolean(input.pending));
  if (!event) return null;
  return formatAuthAnalyticsCookie(event, authEntry(input.redirectPath), input.nonce);
}

export function authStartCookieOptions(secure: boolean) {
  return { path: "/", maxAge: ONE_DAY / 1000, httpOnly: true, secure, sameSite: "lax" as const };
}
