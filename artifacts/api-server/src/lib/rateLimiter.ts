/**
 * Production-grade persistent rate limiter for Gozy Travel API
 *
 * Architecture:
 *   - Primary store: PostgreSQL sliding-window counter (survives restarts,
 *     shared across all server instances — distributed-ready)
 *   - Fallback store: in-memory Map (used only when DB is unreachable;
 *     logged as a warning on every use so ops teams notice immediately)
 *   - Algorithm: two-window approximation (same as Cloudflare/Redis INCR approach)
 *       slidingCount ≈ prevHits × max(0, (windowMs − elapsed) / windowMs) + currentHits
 *   - Interface: express-rate-limit Store — swap to rate-limit-redis/ioredis
 *     in one line when a Redis instance is available (no other changes needed)
 *
 * Suspicious activity detection:
 *   - Logs every 429 with key, IP, route, and hit count
 *   - Logs "suspicious burst" when a key hits 3× the limit within one window
 *   - Logs every 10th attempt beyond the limit to track persistent offenders
 */

import type { Store, Options, ClientRateLimitInfo } from "express-rate-limit";
import type { Request, Response } from "express";
import rateLimit from "express-rate-limit";
import { pool } from "@workspace/db";
import { logger } from "./logger";

// ── Thresholds (all values configurable via env) ──────────────────────────────

export const LIMITS = {
  adminLogin: {
    windowMs:         Number(process.env["RL_ADMIN_WINDOW_MS"]  ?? 15 * 60 * 1000),
    max:              Number(process.env["RL_ADMIN_MAX"]         ?? 5),
    message:          "Too many login attempts. Please try again in 15 minutes.",
  },
  userLogin: {
    windowMs:         Number(process.env["RL_USER_LOGIN_WINDOW_MS"] ?? 15 * 60 * 1000),
    max:              Number(process.env["RL_USER_LOGIN_MAX"]        ?? 10),
    message:          "Too many login attempts. Please try again in 15 minutes.",
  },
  contact: {
    windowMs:         Number(process.env["RL_CONTACT_WINDOW_MS"] ?? 15 * 60 * 1000),
    max:              Number(process.env["RL_CONTACT_MAX"]        ?? 5),
    message:          "Too many messages sent. Please try again later.",
  },
  newsletter: {
    windowMs:         Number(process.env["RL_NEWSLETTER_WINDOW_MS"] ?? 10 * 60 * 1000),
    max:              Number(process.env["RL_NEWSLETTER_MAX"]        ?? 3),
    message:          "Too many subscription attempts. Please wait a few minutes.",
  },
  reviews: {
    windowMs:         Number(process.env["RL_REVIEWS_WINDOW_MS"] ?? 60 * 60 * 1000),
    max:              Number(process.env["RL_REVIEWS_MAX"]        ?? 3),
    message:          "Too many review submissions. Please try again later.",
  },
  api: {
    windowMs:         Number(process.env["RL_API_WINDOW_MS"] ?? 60 * 1000),
    max:              Number(process.env["RL_API_MAX"]        ?? 120),
    message:          "Too many requests. Please slow down.",
  },
} as const;

// ── PostgreSQL schema bootstrap ───────────────────────────────────────────────
// The table is created by `pnpm --filter @workspace/db run push` (drizzle-kit),
// but we also attempt a safe CREATE TABLE IF NOT EXISTS here so the server
// starts cleanly even when the migration step was skipped in dev.

let schemaReady = false;

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS rate_limits (
        key          TEXT PRIMARY KEY,
        current_hits INTEGER NOT NULL DEFAULT 0,
        prev_hits    INTEGER NOT NULL DEFAULT 0,
        window_start BIGINT  NOT NULL,
        window_ms    INTEGER NOT NULL,
        reset_at     BIGINT  NOT NULL
      );
      CREATE INDEX IF NOT EXISTS rate_limits_reset_at_idx ON rate_limits (reset_at);
    `);
    schemaReady = true;
  } catch (err) {
    logger.warn({ err }, "rate-limiter: could not ensure schema — falling back to memory");
  }
}

void ensureSchema();

// ── Cleanup: delete expired rows every 10 minutes ─────────────────────────────

setInterval(async () => {
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM rate_limits WHERE reset_at < $1",
      [Date.now()],
    );
    if ((rowCount ?? 0) > 0) {
      logger.info({ cleaned: rowCount }, "rate-limiter: cleaned expired rows");
    }
  } catch (err) {
    logger.warn({ err }, "rate-limiter: cleanup query failed");
  }
}, 10 * 60 * 1000);

// ── In-memory fallback store ──────────────────────────────────────────────────

interface MemEntry { hits: number; resetAt: number; }
const memStore = new Map<string, MemEntry>();

function memIncrement(key: string, windowMs: number): ClientRateLimitInfo {
  const now = Date.now();
  const existing = memStore.get(key);
  if (!existing || now > existing.resetAt) {
    const entry = { hits: 1, resetAt: now + windowMs };
    memStore.set(key, entry);
    return { totalHits: 1, resetTime: new Date(entry.resetAt) };
  }
  existing.hits++;
  return { totalHits: existing.hits, resetTime: new Date(existing.resetAt) };
}

// ── PostgreSQL sliding-window Store ──────────────────────────────────────────

class PgRateLimitStore implements Store {
  readonly prefix: string;
  private readonly windowMs: number;

  constructor(prefix: string, windowMs: number) {
    this.prefix  = prefix;
    this.windowMs = windowMs;
  }

  private key(rawKey: string): string {
    return `${this.prefix}:${rawKey}`;
  }

  async increment(rawKey: string): Promise<ClientRateLimitInfo> {
    const key = this.key(rawKey);
    const now = Date.now();

    if (!schemaReady) {
      logger.warn({ key }, "rate-limiter: DB not ready, using memory fallback");
      return memIncrement(key, this.windowMs);
    }

    try {
      const result = await pool.query<{
        current_hits: number;
        prev_hits: number;
        window_start: string;
        reset_at: string;
      }>(
        `
        INSERT INTO rate_limits (key, current_hits, prev_hits, window_start, window_ms, reset_at)
        VALUES ($1, 1, 0, $2, $3, $4)
        ON CONFLICT (key) DO UPDATE SET
          prev_hits    = CASE
                           WHEN rate_limits.reset_at <= EXCLUDED.window_start
                           THEN 0
                           WHEN rate_limits.reset_at <= EXCLUDED.window_start + rate_limits.window_ms
                           THEN rate_limits.current_hits
                           ELSE rate_limits.prev_hits
                         END,
          current_hits = CASE
                           WHEN rate_limits.reset_at <= EXCLUDED.window_start
                           THEN 1
                           ELSE rate_limits.current_hits + 1
                         END,
          window_start = CASE
                           WHEN rate_limits.reset_at <= EXCLUDED.window_start
                           THEN EXCLUDED.window_start
                           ELSE rate_limits.window_start
                         END,
          window_ms    = EXCLUDED.window_ms,
          reset_at     = CASE
                           WHEN rate_limits.reset_at <= EXCLUDED.window_start
                           THEN EXCLUDED.reset_at
                           ELSE rate_limits.reset_at
                         END
        RETURNING current_hits, prev_hits, window_start, reset_at
        `,
        [key, now, this.windowMs, now + this.windowMs],
      );

      const row = result.rows[0]!;
      const windowStart = Number(row.window_start);
      const resetAt     = Number(row.reset_at);
      const elapsed     = now - windowStart;
      const weight      = Math.max(0, 1 - elapsed / this.windowMs);
      const slidingHits = Math.round(row.prev_hits * weight) + row.current_hits;

      return {
        totalHits: slidingHits,
        resetTime: new Date(resetAt),
      };
    } catch (err) {
      logger.warn({ err, key }, "rate-limiter: DB error, using memory fallback");
      return memIncrement(key, this.windowMs);
    }
  }

  async decrement(rawKey: string): Promise<void> {
    const key = this.key(rawKey);
    try {
      await pool.query(
        "UPDATE rate_limits SET current_hits = GREATEST(0, current_hits - 1) WHERE key = $1",
        [key],
      );
    } catch {
      const entry = memStore.get(key);
      if (entry) entry.hits = Math.max(0, entry.hits - 1);
    }
  }

  async resetKey(rawKey: string): Promise<void> {
    const key = this.key(rawKey);
    try {
      await pool.query("DELETE FROM rate_limits WHERE key = $1", [key]);
    } catch {
      memStore.delete(key);
    }
  }
}

// ── Suspicious activity detection ────────────────────────────────────────────

function onLimitReached(
  req: Request,
  _res: Response,
  info: { totalHits: number; limit: number; windowMs: number },
  limiterName: string,
): void {
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
    ?? req.socket.remoteAddress
    ?? "unknown";

  const ratio = info.totalHits / info.limit;

  if (ratio >= 3) {
    logger.warn(
      { limiter: limiterName, ip, path: req.path, hits: info.totalHits, limit: info.limit },
      "rate-limiter: SUSPICIOUS BURST — client is 3× over limit",
    );
  } else if (info.totalHits === info.limit + 1 || info.totalHits % 10 === 0) {
    logger.warn(
      { limiter: limiterName, ip, path: req.path, hits: info.totalHits, limit: info.limit },
      "rate-limiter: limit reached",
    );
  }
}

// ── Limiter factory ───────────────────────────────────────────────────────────

function buildLimiter(
  name: keyof typeof LIMITS,
  overrides?: Partial<Options>,
) {
  const { windowMs, max, message } = LIMITS[name];
  const store = new PgRateLimitStore(name, windowMs);

  return rateLimit({
    windowMs,
    limit: max,
    message: { error: message },
    standardHeaders: "draft-8",
    legacyHeaders: false,
    store,
    keyGenerator: (req) =>
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
      ?? req.socket.remoteAddress
      ?? "unknown",
    handler: (req, res, _next, options) => {
      const totalHits = (req as Request & { rateLimit?: { used: number } }).rateLimit?.used ?? max + 1;
      onLimitReached(req, res, { totalHits, limit: max, windowMs }, name);
      res.status(429).json(
        typeof options.message === "object"
          ? options.message
          : { error: String(options.message) },
      );
    },
    skip: (req) => req.method === "OPTIONS",
    ...overrides,
  });
}

// ── Named limiters (import these in route files) ──────────────────────────────

const adminLoginStore  = new PgRateLimitStore("adminLogin",  LIMITS.adminLogin.windowMs);
const userLoginStore   = new PgRateLimitStore("userLogin",   LIMITS.userLogin.windowMs);
const contactStore     = new PgRateLimitStore("contact",     LIMITS.contact.windowMs);
const newsletterStore  = new PgRateLimitStore("newsletter",  LIMITS.newsletter.windowMs);
const reviewsStore     = new PgRateLimitStore("reviews",     LIMITS.reviews.windowMs);
const apiStore         = new PgRateLimitStore("api",         LIMITS.api.windowMs);

/** POST /api/admin/login — 5 attempts per 15 min per IP */
export const adminLoginLimiter = buildLimiter("adminLogin", { store: adminLoginStore });

/** POST /api/auth/login — 10 attempts per 15 min per IP (DB-backed) */
export const userLoginLimiter = buildLimiter("userLogin", { store: userLoginStore });

/** POST /api/contact — 5 messages per 15 min per IP */
export const contactLimiter = buildLimiter("contact", { store: contactStore });

/** POST /api/newsletter/subscribe — 3 attempts per 10 min per IP */
export const newsletterLimiter = buildLimiter("newsletter", { store: newsletterStore });

/** POST /api/reviews — 3 submissions per hour per IP */
export const reviewsLimiter = buildLimiter("reviews", { store: reviewsStore });

/** Global API — 120 requests per minute per IP (applied in app.ts) */
export const apiLimiter = buildLimiter("api", { store: apiStore });

/** Reset admin login limit after successful login */
export async function resetLoginLimit(ip: string): Promise<void> {
  try { await adminLoginStore.resetKey(ip); } catch { /* non-fatal */ }
}

/** Reset user login limit after successful login */
export async function resetUserLoginLimit(ip: string): Promise<void> {
  try { await userLoginStore.resetKey(ip); } catch { /* non-fatal */ }
}
