/**
 * One-time JSON → PostgreSQL data migration.
 *
 * Called once at server startup. Each table is only populated from the
 * corresponding JSON file when it is completely empty — making the
 * migration idempotent and safe to run on every deploy.
 *
 * After the first successful migration, the JSON files are left in place
 * as read-only historical backups (never written to again by the server).
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import {
  newsletterSubscribersTable,
  contactMessagesTable,
  analyticsEventsTable,
  reviewsTable,
} from "@workspace/db";
import { count } from "drizzle-orm";
import { logger } from "./logger";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR   = path.resolve(__dirname, "../data");

function readJSON<T>(file: string): T[] {
  try {
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file, "utf8")) as T[];
  } catch {
    return [];
  }
}

async function isEmpty(table: Parameters<typeof db.select>[0] extends undefined
  ? never
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  : any, from: any): Promise<boolean> {
  const [result] = await db.select({ c: count() }).from(from);
  return (result?.c ?? 0) === 0;
}

// ── Newsletter subscribers ────────────────────────────────────────────────────

async function migrateSubscribers(): Promise<void> {
  if (!(await isEmpty(null, newsletterSubscribersTable))) return;

  interface Sub { email: string; locale?: string; subscribedAt?: string; }
  const rows = readJSON<Sub>(path.join(DATA_DIR, "subscribers.json"));
  if (rows.length === 0) return;

  const values = rows
    .filter(r => r.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email))
    .map(r => ({
      email:        r.email.trim().toLowerCase(),
      locale:       (r.locale ?? "en").slice(0, 10),
      subscribedAt: r.subscribedAt ? new Date(r.subscribedAt) : new Date(),
    }));

  if (values.length === 0) return;

  // onConflictDoNothing — email is the PK so duplicates are skipped cleanly
  await db.insert(newsletterSubscribersTable).values(values).onConflictDoNothing();
  logger.info({ migrated: values.length }, "data-migration: newsletter_subscribers ← subscribers.json");
}

// ── Contact messages ──────────────────────────────────────────────────────────

async function migrateContactMessages(): Promise<void> {
  if (!(await isEmpty(null, contactMessagesTable))) return;

  interface Msg {
    id?: string; firstName?: string; lastName?: string;
    email?: string; subject?: string; message?: string; createdAt?: string;
  }
  const rows = readJSON<Msg>(path.join(DATA_DIR, "messages.json"));
  if (rows.length === 0) return;

  const values = rows
    .filter(r => r.email && r.message)
    .map(r => ({
      id:        r.id ?? `msg-${Date.now()}-${randomUUID().slice(0, 8)}`,
      firstName: (r.firstName ?? "").slice(0, 100),
      lastName:  (r.lastName  ?? "").slice(0, 100),
      email:     (r.email     ?? "").slice(0, 200),
      subject:   (r.subject   ?? "").slice(0, 200),
      message:   (r.message   ?? "").slice(0, 5000),
      createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
    }));

  if (values.length === 0) return;

  await db.insert(contactMessagesTable).values(values).onConflictDoNothing();
  logger.info({ migrated: values.length }, "data-migration: contact_messages ← messages.json");
}

// ── Analytics events ──────────────────────────────────────────────────────────

async function migrateAnalytics(): Promise<void> {
  if (!(await isEmpty(null, analyticsEventsTable))) return;

  interface Event { path?: string; locale?: string; device?: string; referrer?: string; ts?: number; }
  const rows = readJSON<Event>(path.join(DATA_DIR, "analytics.json"));
  if (rows.length === 0) return;

  // Batch in chunks of 500 to avoid parameter limits
  const CHUNK = 500;
  let migrated = 0;
  const valid = rows.filter(r => r.path);

  for (let i = 0; i < valid.length; i += CHUNK) {
    const chunk = valid.slice(i, i + CHUNK).map(r => ({
      path:       (r.path      ?? "/").slice(0, 200),
      locale:     (r.locale    ?? "unknown").slice(0, 10),
      device:     (r.device    ?? "unknown").slice(0, 20),
      referrer:   (r.referrer  ?? "direct").slice(0, 200),
      occurredAt: r.ts ? new Date(r.ts) : new Date(),
    }));
    await db.insert(analyticsEventsTable).values(chunk);
    migrated += chunk.length;
  }

  logger.info({ migrated }, "data-migration: analytics_events ← analytics.json");
}

// ── Reviews ───────────────────────────────────────────────────────────────────

async function migrateReviews(): Promise<void> {
  if (!(await isEmpty(null, reviewsTable))) return;

  interface Rev {
    id?: string; type?: string; targetId?: string; userName?: string; email?: string;
    rating?: number; title?: string; text?: string; locale?: string;
    helpful?: number; status?: string; createdAt?: string;
  }
  const rows = readJSON<Rev>(path.join(DATA_DIR, "reviews.json"));
  if (rows.length === 0) return;

  const values = rows
    .filter(r => r.type && r.targetId && r.rating)
    .map(r => ({
      id:        r.id ?? randomUUID(),
      type:      r.type!,
      targetId:  (r.targetId ?? "").toLowerCase(),
      userName:  (r.userName ?? "Anonymous").slice(0, 80),
      email:     (r.email    ?? "").slice(0, 200),
      rating:    Math.round(r.rating ?? 5),
      title:     (r.title    ?? "").slice(0, 120),
      body:      (r.text     ?? "").slice(0, 2000),  // JSON uses "text", DB uses "body"
      locale:    (r.locale   ?? "en").slice(0, 5),
      helpful:   r.helpful   ?? 0,
      status:    r.status    ?? "pending",
      createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
    }));

  if (values.length === 0) return;

  await db.insert(reviewsTable).values(values).onConflictDoNothing();
  logger.info({ migrated: values.length }, "data-migration: reviews ← reviews.json");
}

// ── Entry point ───────────────────────────────────────────────────────────────

export async function runDataMigration(): Promise<void> {
  try {
    await Promise.all([
      migrateSubscribers(),
      migrateContactMessages(),
      migrateAnalytics(),
      migrateReviews(),
    ]);
  } catch (err) {
    // Non-fatal — server still starts; log for ops visibility
    logger.error({ err }, "data-migration: migration failed (non-fatal)");
  }
}
