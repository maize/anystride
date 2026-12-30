import { getPool } from "./interest-store";
import type { Enquiry } from "./enquiries";

/** Conservative pilot limits. Burst control is global because per-IP storage is not in the privacy policy. */
export const ENQUIRY_EMAIL_HOURLY_LIMIT = 3;
export const ENQUIRY_GLOBAL_BURST_LIMIT = 8;
export const ENQUIRY_GLOBAL_BURST_WINDOW_MS = 5 * 60 * 1000;
export const ENQUIRY_GLOBAL_HOURLY_LIMIT = 40;
export const ENQUIRY_EXPORT_PAGE_SIZE = 100;

export type SaveEnquiryResult = "created" | "duplicate" | "limited" | "burst" | "conflict" | "replayed";

export interface EnquiryFormClaim {
  nonce: string;
  expiresAt: Date;
}

export interface EnquiryListCursor {
  createdAt: string;
  id: string;
}

let tableReady = false;
async function ensureTable() {
  if (tableReady) return;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL lock_timeout = '3s'");
    await client.query("SET LOCAL statement_timeout = '5s'");
    await client.query("SELECT pg_advisory_xact_lock(7162032)");
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.commercial_enquiries (
        id UUID PRIMARY KEY,
        kind TEXT NOT NULL CHECK (kind IN ('coach_match', 'partnership')),
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        details JSONB NOT NULL,
        consent_version TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await client.query("CREATE INDEX IF NOT EXISTS commercial_enquiries_created_idx ON public.commercial_enquiries (created_at DESC)");
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.enquiry_form_nonces (
        nonce TEXT PRIMARY KEY,
        enquiry_id UUID NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL
      )
    `);
    await client.query("CREATE INDEX IF NOT EXISTS enquiry_form_nonces_expires_idx ON public.enquiry_form_nonces (expires_at)");
    // New tables must never commit with Supabase's default browser grants.
    await client.query("ALTER TABLE public.commercial_enquiries ENABLE ROW LEVEL SECURITY");
    await client.query("ALTER TABLE public.enquiry_form_nonces ENABLE ROW LEVEL SECURITY");
    await client.query("REVOKE ALL PRIVILEGES ON TABLE public.commercial_enquiries FROM PUBLIC");
    await client.query("REVOKE ALL PRIVILEGES ON TABLE public.enquiry_form_nonces FROM PUBLIC");
    // Plain PostgreSQL development databases may not have Supabase's roles.
    await client.query(`
      DO $$
      DECLARE browser_role TEXT;
      BEGIN
        FOREACH browser_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
          IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = browser_role) THEN
            EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.commercial_enquiries FROM %I', browser_role);
            EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.enquiry_form_nonces FROM %I', browser_role);
          END IF;
        END LOOP;
      END $$
    `);
    await client.query("COMMIT");
    tableReady = true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

function identicalEnquiry(previous: Record<string, unknown>, enquiry: Enquiry) {
  const details = previous.details as Record<string, string>;
  return previous.kind === enquiry.kind && previous.name === enquiry.name &&
    previous.email === enquiry.email && previous.consent_version === enquiry.consentVersion &&
    Object.keys(details).length === Object.keys(enquiry.details).length &&
    Object.entries(enquiry.details).every(([key, value]) => details[key] === value);
}

/** Durable deduplication and conservative pilot limits, shared across server instances. */
export async function saveEnquiry(enquiry: Enquiry, form: EnquiryFormClaim): Promise<SaveEnquiryResult> {
  await ensureTable();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL lock_timeout = '3s'");
    await client.query("SET LOCAL statement_timeout = '5s'");
    // Serialize this low-volume pilot's check-and-insert to avoid rate-limit races.
    await client.query("SELECT pg_advisory_xact_lock(7162031)");
    await client.query("DELETE FROM enquiry_form_nonces WHERE expires_at <= now()");
    const existing = await client.query("SELECT id, kind, name, email, details, consent_version FROM commercial_enquiries WHERE id = $1", [enquiry.id]);
    if (existing.rows.length) {
      await client.query("COMMIT");
      return identicalEnquiry(existing.rows[0], enquiry) ? "duplicate" : "conflict";
    }
    const claimed = await client.query<{ enquiry_id: string }>(
      "SELECT enquiry_id FROM enquiry_form_nonces WHERE nonce = $1",
      [form.nonce],
    );
    if (claimed.rows.length && claimed.rows[0].enquiry_id !== enquiry.id) {
      await client.query("COMMIT");
      return "replayed";
    }
    if (!claimed.rows.length) {
      await client.query(
        "INSERT INTO enquiry_form_nonces (nonce, enquiry_id, expires_at) VALUES ($1, $2, $3)",
        [form.nonce, enquiry.id, form.expiresAt.toISOString()],
      );
    }
    const count = await client.query<{ total: number; burst: number; per_email: number }>(`
      SELECT count(*)::int AS total,
        count(*) FILTER (WHERE created_at > now() - interval '5 minutes')::int AS burst,
        count(*) FILTER (WHERE email = $1)::int AS per_email
      FROM commercial_enquiries WHERE created_at > now() - interval '1 hour'
    `, [enquiry.email]);
    if (count.rows[0].burst >= ENQUIRY_GLOBAL_BURST_LIMIT) {
      await client.query("COMMIT");
      return "burst";
    }
    if (count.rows[0].total >= ENQUIRY_GLOBAL_HOURLY_LIMIT || count.rows[0].per_email >= ENQUIRY_EMAIL_HOURLY_LIMIT) {
      await client.query("COMMIT");
      return "limited";
    }
    await client.query(`
      INSERT INTO commercial_enquiries (id, kind, name, email, details, consent_version)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [enquiry.id, enquiry.kind, enquiry.name, enquiry.email, JSON.stringify(enquiry.details), enquiry.consentVersion]);
    await client.query("COMMIT");
    return "created";
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export function encodeEnquiryCursor(row: { created_at: string | Date; id: string }): string {
  const createdAt = row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString();
  return Buffer.from(`${createdAt}|${row.id}`, "utf8").toString("base64url");
}

export function parseEnquiryCursor(value: string | null): EnquiryListCursor | null {
  if (!value || value.length > 200) return null;
  try {
    const decoded = Buffer.from(value, "base64url").toString("utf8");
    const split = decoded.lastIndexOf("|");
    if (split <= 0) return null;
    const createdAt = decoded.slice(0, split);
    const id = decoded.slice(split + 1);
    if (!Number.isFinite(Date.parse(createdAt))) return null;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return null;
    return { createdAt: new Date(createdAt).toISOString(), id };
  } catch {
    return null;
  }
}

export async function listEnquiries(options: { limit?: number; cursor?: EnquiryListCursor | null } = {}) {
  await ensureTable();
  const limit = Math.min(ENQUIRY_EXPORT_PAGE_SIZE + 1, Math.max(1, options.limit ?? ENQUIRY_EXPORT_PAGE_SIZE));
  const cursor = options.cursor ?? null;
  const { rows } = await getPool().query(`
    SELECT id, kind, name, email, details, consent_version, created_at
    FROM commercial_enquiries
    WHERE ($1::timestamptz IS NULL OR (created_at, id) < ($1::timestamptz, $2::uuid))
    ORDER BY created_at DESC, id DESC
    LIMIT $3
  `, [cursor?.createdAt ?? null, cursor?.id ?? null, limit]);
  return rows;
}
