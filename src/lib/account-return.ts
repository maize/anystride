const PLAN_SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";
const PUBLIC_PLAN_PATH = new RegExp(`^/plans/${PLAN_SLUG}$`);
const FREE_PLAN_ACCOUNT_PATH = new RegExp(`^/account/free-plans/${PLAN_SLUG}$`);

export function isPublicPlanReturnPath(value: unknown): value is string {
  return typeof value === "string" && value.length <= 180 && PUBLIC_PLAN_PATH.test(value);
}

export function isFreePlanAccountReturnPath(value: unknown): value is string {
  return typeof value === "string" && value.length <= 180 && FREE_PLAN_ACCOUNT_PATH.test(value);
}

export function isPlanAccountReturnPath(value: unknown): value is string {
  return isPublicPlanReturnPath(value) || isFreePlanAccountReturnPath(value);
}

/** Exact application/invitation routes, validated checkout routes, and plan return paths only. */
export function checkoutReturnPath(value: unknown) {
  if (["/account/athletes", "/account/runner", "/account/coach"].includes(value as string)) return value as string;
  if (typeof value === "string" && /^\/account\/services(?:\?claim=[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(value) && value.length <= 180) return value;
  if (typeof value === "string" && /^\/account\/checkout\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value)) return value;
  if (isPlanAccountReturnPath(value)) return value;
  return "/account";
}
export const checkoutReturnCookie = "anystride-checkout-return";

export function checkoutReturnFromCookie(header: string | null) {
  const value = header?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${checkoutReturnCookie}=`))?.slice(checkoutReturnCookie.length + 1);
  try { return checkoutReturnPath(decodeURIComponent(value ?? "")); } catch { return "/account"; }
}
