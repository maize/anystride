import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { databaseConnectionString } from "./interest-store";

/** Minimum time a real visitor is expected to spend on the form. */
export const ENQUIRY_FORM_MIN_FILL_MS = 3_000;
/** Tokens expire so a copied value cannot be reused indefinitely. */
export const ENQUIRY_FORM_TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
const TOKEN_VERSION = 1;
const DOMAIN = "anystride:enquiry-form-token:v1";
const NONCE = /^[A-Za-z0-9_-]{16,64}$/;

export type EnquiryFormTokenFailure = "missing" | "tampered" | "expired" | "too_fast" | "unconfigured";
export type EnquiryFormTokenCode =
  | "token_missing"
  | "token_tampered"
  | "token_expired"
  | "token_too_fast"
  | "token_unconfigured";

export interface EnquiryFormTokenClaims {
  nonce: string;
  issuedAt: number;
  expiresAt: number;
}

function formSecret(): string | null {
  const secret = databaseConnectionString();
  return secret.length > 0 ? secret : null;
}

/** Domain-separated HMAC key derived from the database connection string. */
export function enquiryFormSigningKey(): Buffer | null {
  const secret = formSecret();
  if (!secret) return null;
  return createHmac("sha256", secret).update(DOMAIN).digest();
}

function sign(payload: string, key: Buffer): string {
  return createHmac("sha256", key).update(`enquiry-form-v1.${payload}`).digest("base64url");
}

function encodePayload(claims: EnquiryFormTokenClaims): string {
  return Buffer.from(JSON.stringify({
    v: TOKEN_VERSION,
    iat: claims.issuedAt,
    exp: claims.expiresAt,
    n: claims.nonce,
  }), "utf8").toString("base64url");
}

export function issueEnquiryFormToken(now = Date.now()): { token: string; expiresAt: number; minFillMs: number } | { error: "unconfigured" } {
  const key = enquiryFormSigningKey();
  if (!key) return { error: "unconfigured" };
  const claims: EnquiryFormTokenClaims = {
    nonce: randomBytes(18).toString("base64url"),
    issuedAt: now,
    expiresAt: now + ENQUIRY_FORM_TOKEN_TTL_MS,
  };
  const payload = encodePayload(claims);
  return {
    token: `${payload}.${sign(payload, key)}`,
    expiresAt: claims.expiresAt,
    minFillMs: ENQUIRY_FORM_MIN_FILL_MS,
  };
}

function readClaims(payload: string): EnquiryFormTokenClaims | null {
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<string, unknown>;
    if (parsed.v !== TOKEN_VERSION) return null;
    if (!Number.isSafeInteger(parsed.iat) || !Number.isSafeInteger(parsed.exp)) return null;
    if (typeof parsed.n !== "string" || !NONCE.test(parsed.n)) return null;
    const issuedAt = parsed.iat as number;
    const expiresAt = parsed.exp as number;
    if (expiresAt - issuedAt !== ENQUIRY_FORM_TOKEN_TTL_MS) return null;
    return { nonce: parsed.n, issuedAt, expiresAt };
  } catch {
    return null;
  }
}

export function verifyEnquiryFormToken(token: unknown, now = Date.now()): { claims: EnquiryFormTokenClaims } | { error: EnquiryFormTokenFailure } {
  const key = enquiryFormSigningKey();
  if (!key) return { error: "unconfigured" };
  if (typeof token !== "string" || token.length < 20 || token.length > 512) return { error: "missing" };
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { error: "tampered" };
  const [payload, signature] = parts;
  const expected = sign(payload, key);
  const actualBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);
  if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) return { error: "tampered" };
  const claims = readClaims(payload);
  if (!claims) return { error: "tampered" };
  if (claims.issuedAt > now + 30_000) return { error: "tampered" };
  if (now >= claims.expiresAt) return { error: "expired" };
  if (now - claims.issuedAt < ENQUIRY_FORM_MIN_FILL_MS) return { error: "too_fast" };
  return { claims };
}

export function enquiryFormTokenError(failure: EnquiryFormTokenFailure): { error: string; code: EnquiryFormTokenCode; status: number } {
  if (failure === "unconfigured") {
    return { error: "Online enquiries are unavailable. Email hello@anystride.com instead.", code: "token_unconfigured", status: 503 };
  }
  if (failure === "too_fast") {
    return { error: "Please wait a few seconds and submit again. Your answers are still on this page.", code: "token_too_fast", status: 400 };
  }
  if (failure === "expired") {
    return { error: "This form session expired. Your answers are still here. Please submit again.", code: "token_expired", status: 400 };
  }
  if (failure === "missing") {
    return { error: "Please wait a moment, then submit again. Your answers are still on this page.", code: "token_missing", status: 400 };
  }
  return { error: "Please wait a moment, then submit again. Your answers are still on this page.", code: "token_tampered", status: 400 };
}
