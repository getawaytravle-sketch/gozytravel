import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { logger } from "../lib/logger";
import { adminLoginLimiter, resetLoginLimit } from "../lib/rateLimiter";
import { sendAdminPasswordResetEmail } from "../lib/email";
import { db, pool } from "@workspace/db";
import {
  newsletterSubscribersTable,
  contactMessagesTable,
  analyticsEventsTable,
  reviewsTable,
  destinationViewsTable,
  hotelViewsTable,
  searchesTable,
  usersTable,
  userLoyaltyTable,
  auditLogsTable,
  loginAttemptsTable,
  integrationsTable,
  bookingsTable,
  loyaltySettingsTable,
  siteSettingsTable,
} from "@workspace/db";
import { count, eq, desc, gte, lt, sql, and, isNotNull } from "drizzle-orm";

const router: IRouter = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Admin users and audit log remain in JSON — the auth system works, migration adds risk.
const DATA_DIR        = path.resolve(__dirname, "../data");
const ADMIN_USERS_FILE = path.join(DATA_DIR, "admin-users.json");
const AUDIT_LOG_FILE  = path.join(DATA_DIR, "admin-audit.json");

const ADMIN_EMAIL    = process.env["ADMIN_EMAIL"]    ?? "admin@gozytravel.com";
const ADMIN_PASSWORD = process.env["ADMIN_PASSWORD"] ?? "REDACTED";

// ── Types ──────────────────────────────────────────────────────────────────────
interface AdminUser {
  id: string;
  email: string;
  passwordHash: string;
  role: "admin";
  lastLogin: string | null;
  createdAt: string;
  passwordResetToken?: string;   // SHA-256 hash of the raw token
  passwordResetExpiry?: string;  // ISO timestamp
}

interface AuditEntry {
  ts: string;
  email: string;
  action: string;
  ip: string;
  userAgent: string;
}

// ── Session augmentation ──────────────────────────────────────────────────────
declare module "express-session" {
  interface SessionData {
    adminId: string;
    email: string;
    role: string;
  }
}

// ── JSON helpers (admin users + audit log only) ───────────────────────────────
function readJSON<T>(file: string): T[] {
  try {
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file, "utf8")) as T[];
  } catch {
    return [];
  }
}

function writeJSON<T>(file: string, data: T[]): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ── Init admin users on startup ───────────────────────────────────────────────
async function initAdminUsers(): Promise<void> {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ADMIN_USERS_FILE)) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    const user: AdminUser = {
      id: "1",
      email: ADMIN_EMAIL,
      passwordHash,
      role: "admin",
      lastLogin: null,
      createdAt: new Date().toISOString(),
    };
    writeJSON(ADMIN_USERS_FILE, [user]);
    logger.info({ email: ADMIN_EMAIL }, "Created default admin user");
  }
}

void initAdminUsers();

// ── Audit logging (append-only JSON log) ─────────────────────────────────────
function audit(email: string, action: string, req: Request): void {
  const entries = readJSON<AuditEntry>(AUDIT_LOG_FILE);
  entries.push({
    ts: new Date().toISOString(),
    email,
    action,
    ip:
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
      req.socket.remoteAddress ??
      "unknown",
    userAgent: (req.headers["user-agent"] as string) ?? "unknown",
  });
  writeJSON(AUDIT_LOG_FILE, entries.slice(-1000));
}

// ── requireAdmin middleware ───────────────────────────────────────────────────
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.session?.adminId) { next(); return; }
  res.status(401).json({ error: "Unauthorized" });
}

// ── IP helper ─────────────────────────────────────────────────────────────────
function getIP(req: Request): string {
  return (
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown"
  );
}

// ── POST /api/admin/login ─────────────────────────────────────────────────────
router.post("/admin/login", adminLoginLimiter, (req: Request, res: Response): void => {
  const ip = getIP(req);
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }

  const users = readJSON<AdminUser>(ADMIN_USERS_FILE);
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  void (async () => {
    const dummyHash = "$2a$12$dummy.hash.for.timing.attack.prevention.only.XXXXXXXXXXXXXXXX";
    const hash = user?.passwordHash ?? dummyHash;
    const valid = await bcrypt.compare(password, hash);

    if (!user || !valid) {
      audit(email, "login_failed", req);
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    req.session.regenerate((err) => {
      if (err) { res.status(500).json({ error: "Session error." }); return; }

      req.session.adminId = user.id;
      req.session.email   = user.email;
      req.session.role    = user.role;

      const idx = users.findIndex(u => u.id === user.id);
      if (idx >= 0) {
        users[idx]!.lastLogin = new Date().toISOString();
        writeJSON(ADMIN_USERS_FILE, users);
      }

      void resetLoginLimit(ip);
      audit(user.email, "login_success", req);
      res.json({ ok: true, email: user.email });
    });
  })();
});

// ── POST /api/admin/logout ────────────────────────────────────────────────────
router.post("/admin/logout", (req: Request, res: Response): void => {
  const email = req.session?.email ?? "unknown";
  audit(email, "logout", req);
  req.session.destroy(() => {
    res.clearCookie("gozy_sid");
    res.clearCookie("gozy_admin_sid"); // clear legacy cookie name too
    res.json({ ok: true });
  });
});

// ── GET /api/admin/verify ─────────────────────────────────────────────────────
router.get("/admin/verify", requireAdmin, (req: Request, res: Response): void => {
  res.json({ ok: true, email: req.session.email, role: req.session.role });
});

// ── GET /api/admin/stats ──────────────────────────────────────────────────────
router.get("/admin/stats", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const now        = new Date();
    const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
    const weekAgo    = new Date(now.getTime() - 7  * 86_400_000);
    const monthAgo   = new Date(now.getTime() - 30 * 86_400_000);

    const [
      [subCount], [msgCount],
      [reviewsApproved], [reviewsPending],
      [visitorsTotal], [visitorsToday], [visitorsWeek], [visitorsMonth],
    ] = await Promise.all([
      db.select({ count: count() }).from(newsletterSubscribersTable),
      db.select({ count: count() }).from(contactMessagesTable),
      db.select({ count: count() }).from(reviewsTable).where(eq(reviewsTable.status, "approved")),
      db.select({ count: count() }).from(reviewsTable).where(eq(reviewsTable.status, "pending")),
      db.select({ count: count() }).from(analyticsEventsTable),
      db.select({ count: count() }).from(analyticsEventsTable).where(gte(analyticsEventsTable.occurredAt, todayStart)),
      db.select({ count: count() }).from(analyticsEventsTable).where(gte(analyticsEventsTable.occurredAt, weekAgo)),
      db.select({ count: count() }).from(analyticsEventsTable).where(gte(analyticsEventsTable.occurredAt, monthAgo)),
    ]);

    res.json({
      subscribers:    subCount?.count      ?? 0,
      messages:       msgCount?.count      ?? 0,
      destinations:   18,
      hotels:         8,
      reviews:        reviewsApproved?.count ?? 0,
      pendingReviews: reviewsPending?.count  ?? 0,
      visitorsToday:  visitorsToday?.count   ?? 0,
      visitorsWeek:   visitorsWeek?.count    ?? 0,
      visitorsMonth:  visitorsMonth?.count   ?? 0,
      visitorsTotal:  visitorsTotal?.count   ?? 0,
    });
  } catch (err) {
    logger.error({ err }, "admin/stats: DB query failed");
    res.status(500).json({ error: "Failed to load stats." });
  }
});

// ── GET /api/admin/analytics ──────────────────────────────────────────────────
router.get("/admin/analytics", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const now          = new Date();
    const todayStart   = new Date(now); todayStart.setHours(0, 0, 0, 0);
    const weekAgo      = new Date(now.getTime() - 7  * 86_400_000);
    const monthAgo     = new Date(now.getTime() - 30 * 86_400_000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 86_400_000);

    const [
      [totalResult], [todayResult], [weekResult], [monthResult], [prevMonthResult],
      dailyRows, topPages, locales, devices,
      topDestinations, topHotels, topSearchRoutes,
    ] = await Promise.all([
      db.select({ count: count() }).from(analyticsEventsTable),
      db.select({ count: count() }).from(analyticsEventsTable).where(gte(analyticsEventsTable.occurredAt, todayStart)),
      db.select({ count: count() }).from(analyticsEventsTable).where(gte(analyticsEventsTable.occurredAt, weekAgo)),
      db.select({ count: count() }).from(analyticsEventsTable).where(gte(analyticsEventsTable.occurredAt, monthAgo)),

      // Previous 30-day window — used to compute growth %
      db.select({ count: count() })
        .from(analyticsEventsTable)
        .where(and(
          gte(analyticsEventsTable.occurredAt, sixtyDaysAgo),
          lt(analyticsEventsTable.occurredAt, monthAgo),
        )),

      // Daily visitors — last 30 days
      db.select({
        date:  sql<string>`TO_CHAR(${analyticsEventsTable.occurredAt}, 'MM-DD')`,
        count: sql<number>`COUNT(*)::int`,
      })
        .from(analyticsEventsTable)
        .where(gte(analyticsEventsTable.occurredAt, monthAgo))
        .groupBy(sql`DATE(${analyticsEventsTable.occurredAt})`, sql`TO_CHAR(${analyticsEventsTable.occurredAt}, 'MM-DD')`)
        .orderBy(sql`DATE(${analyticsEventsTable.occurredAt})`),

      // Top pages
      db.select({
        path:  analyticsEventsTable.path,
        count: sql<number>`COUNT(*)::int`,
      })
        .from(analyticsEventsTable)
        .groupBy(analyticsEventsTable.path)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(8),

      // Locale breakdown
      db.select({
        locale: analyticsEventsTable.locale,
        count:  sql<number>`COUNT(*)::int`,
      })
        .from(analyticsEventsTable)
        .groupBy(analyticsEventsTable.locale)
        .orderBy(desc(sql`COUNT(*)`)),

      // Device breakdown
      db.select({
        device: analyticsEventsTable.device,
        count:  sql<number>`COUNT(*)::int`,
      })
        .from(analyticsEventsTable)
        .groupBy(analyticsEventsTable.device)
        .orderBy(desc(sql`COUNT(*)`)),

      // Top destination views — last 30 days
      db.select({
        slug:  destinationViewsTable.slug,
        count: sql<number>`COUNT(*)::int`,
      })
        .from(destinationViewsTable)
        .where(gte(destinationViewsTable.occurredAt, monthAgo))
        .groupBy(destinationViewsTable.slug)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(8),

      // Top hotel searches — last 30 days
      db.select({
        hotelId: hotelViewsTable.hotelId,
        count:   sql<number>`COUNT(*)::int`,
      })
        .from(hotelViewsTable)
        .where(gte(hotelViewsTable.occurredAt, monthAgo))
        .groupBy(hotelViewsTable.hotelId)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(8),

      // Top flight search routes — last 30 days
      db.select({
        route: sql<string>`${searchesTable.origin} || ' → ' || ${searchesTable.destination}`,
        count: sql<number>`COUNT(*)::int`,
      })
        .from(searchesTable)
        .where(and(
          gte(searchesTable.createdAt, monthAgo),
          eq(searchesTable.type, 'flight'),
          isNotNull(searchesTable.origin),
        ))
        .groupBy(searchesTable.origin, searchesTable.destination)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(8),
    ]);

    // Growth: % change vs previous 30-day window
    const currMonth  = monthResult?.count     ?? 0;
    const prevMonth  = prevMonthResult?.count ?? 0;
    const growth     = prevMonth === 0
      ? (currMonth > 0 ? 100 : 0)
      : Math.round(((currMonth - prevMonth) / prevMonth) * 100);

    res.json({
      today:            todayResult?.count  ?? 0,
      week:             weekResult?.count   ?? 0,
      month:            currMonth,
      total:            totalResult?.count  ?? 0,
      growth,
      dailyVisitors:    dailyRows,
      topPages,
      locales,
      devices,
      topDestinations,
      topHotels,
      topSearchRoutes,
    });
  } catch (err) {
    logger.error({ err }, "admin/analytics: DB query failed");
    res.status(500).json({ error: "Failed to load analytics." });
  }
});

// ── GET /api/admin/subscribers ────────────────────────────────────────────────
router.get("/admin/subscribers", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db
      .select()
      .from(newsletterSubscribersTable)
      .orderBy(desc(newsletterSubscribersTable.subscribedAt));
    res.json(rows);
  } catch (err) {
    logger.error({ err }, "admin/subscribers: query failed");
    res.status(500).json({ error: "Failed to load subscribers." });
  }
});

// ── GET /api/admin/messages ───────────────────────────────────────────────────
router.get("/admin/messages", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db
      .select()
      .from(contactMessagesTable)
      .orderBy(desc(contactMessagesTable.createdAt));
    res.json(rows);
  } catch (err) {
    logger.error({ err }, "admin/messages: query failed");
    res.status(500).json({ error: "Failed to load messages." });
  }
});

// ── GET /api/admin/reviews ────────────────────────────────────────────────────
router.get("/admin/reviews", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.query as { status?: string };

    const rows = await db
      .select()
      .from(reviewsTable)
      .where(status ? eq(reviewsTable.status, status) : undefined)
      .orderBy(desc(reviewsTable.createdAt));

    // Map internal `body` field to `text` for dashboard compatibility
    res.json(rows.map(({ body, ...r }) => ({ ...r, text: body })));
  } catch (err) {
    logger.error({ err }, "admin/reviews: query failed");
    res.status(500).json({ error: "Failed to load reviews." });
  }
});

// ── PATCH /api/admin/reviews/:id ──────────────────────────────────────────────
router.patch("/admin/reviews/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { id }     = req.params as { id: string };
  const { status } = req.body   as { status?: "approved" | "rejected" };

  if (!status || !["approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be approved or rejected" });
    return;
  }

  try {
    const [updated] = await db
      .update(reviewsTable)
      .set({ status })
      .where(eq(reviewsTable.id, id))
      .returning();

    if (!updated) { res.status(404).json({ error: "Review not found" }); return; }

    audit(req.session.email ?? "admin", `review_${status}:${id}`, req);
    res.json({ ok: true, review: { ...updated, text: updated.body } });
  } catch (err) {
    logger.error({ err, id }, "admin/reviews PATCH: update failed");
    res.status(500).json({ error: "Failed to update review." });
  }
});

// ── GET /api/admin/audit ──────────────────────────────────────────────────────
router.get("/admin/audit", requireAdmin, (_req: Request, res: Response): void => {
  res.json([...readJSON<AuditEntry>(AUDIT_LOG_FILE)].reverse().slice(0, 100));
});

// ── GET /api/admin/security ───────────────────────────────────────────────────
router.get("/admin/security", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  const adminEntries = [...readJSON<AuditEntry>(AUDIT_LOG_FILE)].reverse();
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const dayAgoMs = dayAgo.getTime();

  try {
    // Fetch user auth events from the DB audit_logs table
    const dbRows = await db
      .select({
        email:     auditLogsTable.email,
        action:    auditLogsTable.action,
        ip:        auditLogsTable.ip,
        userAgent: auditLogsTable.userAgent,
        createdAt: auditLogsTable.createdAt,
      })
      .from(auditLogsTable)
      .orderBy(desc(auditLogsTable.createdAt))
      .limit(300);

    const dbEntries: AuditEntry[] = dbRows.map(r => ({
      ts:        r.createdAt.toISOString(),
      email:     r.email ?? "unknown",
      action:    r.action,
      ip:        r.ip ?? "unknown",
      userAgent: r.userAgent ?? "unknown",
    }));

    // Merge admin JSON + DB user events, sort newest first
    const allEntries = [...adminEntries, ...dbEntries]
      .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());

    const todayEntries = allEntries.filter(e => new Date(e.ts).getTime() >= dayAgoMs);
    const todayFailed  = todayEntries.filter(e =>
      e.action === "login_failed" || e.action === "login_blocked" || e.action === "login_locked"
    ).length;
    const todaySuccess = todayEntries.filter(e => e.action === "login_success").length;

    // Suspicious IPs from login_attempts table (more accurate per-user tracking)
    const suspResult = await pool.query<{ ip: string; count: number; last_ts: string }>(
      `SELECT ip, count(*)::int AS count, max(created_at)::text AS last_ts
       FROM login_attempts
       WHERE success = false AND created_at >= $1 AND ip IS NOT NULL
       GROUP BY ip
       HAVING count(*) >= 3
       ORDER BY count(*) DESC
       LIMIT 20`,
      [dayAgo]
    );

    const suspiciousIps = suspResult.rows.map(r => ({
      ip: r.ip, count: r.count, lastTs: r.last_ts,
    }));

    res.json({
      auditLog: allEntries.slice(0, 200),
      stats: {
        todayLogins:   todaySuccess,
        todayFailed,
        totalEvents:   allEntries.length,
        suspiciousIps: suspiciousIps.length,
      },
      suspiciousIps,
    });
  } catch {
    // Graceful fallback to JSON-only if DB is unavailable
    const todayEntries = adminEntries.filter(e => new Date(e.ts).getTime() >= dayAgoMs);
    const todayFailed  = todayEntries.filter(e => e.action === "login_failed").length;
    const todaySuccess = todayEntries.filter(e => e.action === "login_success").length;

    const failedByIp: Record<string, { count: number; lastTs: string }> = {};
    for (const e of adminEntries) {
      if (e.action === "login_failed") {
        const rec = failedByIp[e.ip];
        if (!rec) failedByIp[e.ip] = { count: 1, lastTs: e.ts };
        else { rec.count++; if (new Date(e.ts) > new Date(rec.lastTs)) rec.lastTs = e.ts; }
      }
    }
    const suspiciousIps = Object.entries(failedByIp)
      .filter(([, v]) => v.count >= 3)
      .map(([ip, v]) => ({ ip, count: v.count, lastTs: v.lastTs }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    res.json({
      auditLog: adminEntries.slice(0, 150),
      stats: { todayLogins: todaySuccess, todayFailed, totalEvents: adminEntries.length, suspiciousIps: suspiciousIps.length },
      suspiciousIps,
    });
  }
});

// ── GET /api/admin/subscribers/export ─────────────────────────────────────────
router.get("/admin/subscribers/export", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db
      .select()
      .from(newsletterSubscribersTable)
      .orderBy(desc(newsletterSubscribersTable.subscribedAt));

    const header = "email,locale,subscribed_at\n";
    const csv    = rows.map(r =>
      `"${r.email}","${r.locale}","${r.subscribedAt.toISOString()}"`
    ).join("\n");

    audit(req.session.email ?? "admin", "subscribers_export", req);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="gozy-subscribers-${new Date().toISOString().slice(0,10)}.csv"`);
    res.send(header + csv);
  } catch (err) {
    logger.error({ err }, "admin/subscribers/export: query failed");
    res.status(500).json({ error: "Export failed." });
  }
});

// ── GET /api/admin/users ──────────────────────────────────────────────────────
router.get("/admin/users", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, search, limit: lim = "100", offset: off = "0" } = req.query as Record<string, string>;
    const rows = await db
      .select({
        id:            usersTable.id,
        name:          usersTable.name,
        email:         usersTable.email,
        role:          usersTable.role,
        locale:        usersTable.locale,
        emailVerified: usersTable.emailVerified,
        disabled:      usersTable.disabled,
        lastLogin:     usersTable.lastLogin,
        createdAt:     usersTable.createdAt,
      })
      .from(usersTable)
      .where(
        and(
          role ? eq(usersTable.role, role) : undefined,
          search
            ? sql`(${usersTable.name} ilike ${"%" + search + "%"} or ${usersTable.email} ilike ${"%" + search + "%"})`
            : undefined,
        )
      )
      .orderBy(desc(usersTable.createdAt))
      .limit(Number(lim))
      .offset(Number(off));

    const [totRow] = await db.select({ total: count() }).from(usersTable);
    res.json({ users: rows, total: totRow?.total ?? 0 });
  } catch (err) {
    logger.error({ err }, "admin/users: query failed");
    res.status(500).json({ error: "Failed to load users." });
  }
});

// ── PATCH /api/admin/users/:id/role ───────────────────────────────────────────
router.patch("/admin/users/:id/role", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params["id"]);
  const { role } = req.body as { role?: string };
  const VALID = ["customer", "moderator", "admin", "super_admin"];
  if (!id || !role || !VALID.includes(role)) {
    res.status(400).json({ error: "Invalid user ID or role." }); return;
  }
  try {
    const [updated] = await db.update(usersTable).set({ role, updatedAt: new Date() }).where(eq(usersTable.id, id)).returning({ id: usersTable.id, role: usersTable.role });
    if (!updated) { res.status(404).json({ error: "User not found." }); return; }
    audit(req.session.email ?? "admin", `user_role_change:${id}→${role}`, req);
    res.json(updated);
  } catch (err) {
    logger.error({ err }, "admin/users/:id/role: failed");
    res.status(500).json({ error: "Failed to update role." });
  }
});

// ── PATCH /api/admin/users/:id/disable ────────────────────────────────────────
router.patch("/admin/users/:id/disable", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params["id"]);
  const { disabled } = req.body as { disabled?: boolean };
  if (!id || disabled === undefined) {
    res.status(400).json({ error: "Invalid request." }); return;
  }
  try {
    const [updated] = await db.update(usersTable).set({ disabled, updatedAt: new Date() }).where(eq(usersTable.id, id)).returning({ id: usersTable.id, disabled: usersTable.disabled });
    if (!updated) { res.status(404).json({ error: "User not found." }); return; }
    audit(req.session.email ?? "admin", `user_${disabled ? "disable" : "enable"}:${id}`, req);
    res.json(updated);
  } catch (err) {
    logger.error({ err }, "admin/users/:id/disable: failed");
    res.status(500).json({ error: "Failed to update user." });
  }
});

// ── POST /api/admin/forgot-password ──────────────────────────────────────────
// Rate-limited. Always returns a generic success to prevent email enumeration.
router.post("/admin/forgot-password", adminLoginLimiter, async (req: Request, res: Response): Promise<void> => {
  const GENERIC = { ok: true, message: "If that email is registered, a reset link has been sent." };
  const { email } = req.body as { email?: string };
  if (!email) { res.json(GENERIC); return; }

  const users = readJSON<AdminUser>(ADMIN_USERS_FILE);
  const idx   = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());

  if (idx === -1) {
    // Simulate bcrypt timing to prevent email enumeration via timing attacks
    await bcrypt.hash("dummy", 10).catch(() => undefined);
    res.json(GENERIC);
    return;
  }

  try {
    const rawToken  = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiry    = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

    users[idx]!.passwordResetToken  = tokenHash;
    users[idx]!.passwordResetExpiry = expiry;
    writeJSON(ADMIN_USERS_FILE, users);

    audit(users[idx]!.email, "password_reset_requested", req);

    const BASE_URL   = process.env["NEXT_PUBLIC_APP_URL"] ?? "https://gozytravel.com";
    const resetLink  = `${BASE_URL}/admin/reset-password?token=${rawToken}`;
    await sendAdminPasswordResetEmail(users[idx]!.email, resetLink);

    logger.info({ email: users[idx]!.email }, "admin/forgot-password: reset email sent");
  } catch (err) {
    logger.error({ err }, "admin/forgot-password: failed to send email");
    // Still return GENERIC — do not leak whether the account exists
  }

  res.json(GENERIC);
});

// ── POST /api/admin/reset-password ────────────────────────────────────────────
router.post("/admin/reset-password", adminLoginLimiter, async (req: Request, res: Response): Promise<void> => {
  const { token, password } = req.body as { token?: string; password?: string };

  if (!token || !password) {
    res.status(400).json({ error: "Token and new password are required." });
    return;
  }

  // Enforce strong password policy
  if (password.length < 12) {
    res.status(400).json({ error: "Password must be at least 12 characters." });
    return;
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    res.status(400).json({ error: "Password must contain uppercase, lowercase, a number, and a special character." });
    return;
  }

  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const users     = readJSON<AdminUser>(ADMIN_USERS_FILE);
    const idx       = users.findIndex(u =>
      u.passwordResetToken  === tokenHash &&
      u.passwordResetExpiry != null &&
      new Date(u.passwordResetExpiry) > new Date(),
    );

    if (idx === -1) {
      res.status(400).json({ error: "Invalid or expired reset token. Please request a new one." });
      return;
    }

    const user     = users[idx]!;
    const newHash  = await bcrypt.hash(password, 12);

    // Update password + clear token (single-use)
    users[idx] = {
      ...user,
      passwordHash:        newHash,
      passwordResetToken:  undefined,
      passwordResetExpiry: undefined,
    };
    writeJSON(ADMIN_USERS_FILE, users);

    audit(user.email, "password_reset_success", req);
    void resetLoginLimit(getIP(req));

    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "admin/reset-password: failed");
    res.status(500).json({ error: "Failed to reset password. Please try again." });
  }
});

// ── PATCH /api/admin/me/password — change own password ────────────────────────
router.patch("/admin/me/password", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: "Both current and new password are required." });
    return;
  }

  if (
    newPassword.length < 12 ||
    !/[A-Z]/.test(newPassword) ||
    !/[a-z]/.test(newPassword) ||
    !/[0-9]/.test(newPassword) ||
    !/[^A-Za-z0-9]/.test(newPassword)
  ) {
    res.status(400).json({ error: "Password must be 12+ chars with uppercase, lowercase, number, and special character." });
    return;
  }

  const users = readJSON<AdminUser>(ADMIN_USERS_FILE);
  const idx   = users.findIndex(u => u.id === req.session.adminId);
  if (idx === -1) { res.status(404).json({ error: "Admin account not found." }); return; }

  const valid = await bcrypt.compare(currentPassword, users[idx]!.passwordHash);
  if (!valid) { res.status(401).json({ error: "Current password is incorrect." }); return; }

  users[idx]!.passwordHash = await bcrypt.hash(newPassword, 12);
  writeJSON(ADMIN_USERS_FILE, users);
  audit(users[idx]!.email, "password_changed", req);
  res.json({ ok: true });
});

// ── PATCH /api/admin/me/email — change own email ───────────────────────────────
router.patch("/admin/me/email", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { password, newEmail } = req.body as { password?: string; newEmail?: string };

  if (!password || !newEmail) {
    res.status(400).json({ error: "Password and new email are required." });
    return;
  }

  if (!newEmail.includes("@") || newEmail.length < 5) {
    res.status(400).json({ error: "Invalid email address." });
    return;
  }

  const users = readJSON<AdminUser>(ADMIN_USERS_FILE);
  const idx   = users.findIndex(u => u.id === req.session.adminId);
  if (idx === -1) { res.status(404).json({ error: "Admin account not found." }); return; }

  const valid = await bcrypt.compare(password, users[idx]!.passwordHash);
  if (!valid) { res.status(401).json({ error: "Password is incorrect." }); return; }

  const oldEmail = users[idx]!.email;
  users[idx]!.email  = newEmail;
  req.session.email  = newEmail;
  writeJSON(ADMIN_USERS_FILE, users);
  audit(oldEmail, `email_changed → ${newEmail}`, req);
  res.json({ ok: true, email: newEmail });
});

// ── GET /api/admin/me/login-history ───────────────────────────────────────────
router.get("/admin/me/login-history", requireAdmin, (_req: Request, res: Response): void => {
  const entries = readJSON<AuditEntry>(AUDIT_LOG_FILE);
  const history = entries
    .filter(e => e.action === "login_success" || e.action === "login_failed" || e.action === "password_changed" || e.action === "email_changed" || e.action.startsWith("email_changed") || e.action === "logout" || e.action === "password_reset_requested" || e.action === "password_reset_success")
    .slice(-100)
    .reverse();
  res.json({ history });
});

// ── GET /api/admin/loyalty — list all users with loyalty data ─────────────────
router.get("/admin/loyalty", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db
      .select({
        id:            usersTable.id,
        name:          usersTable.name,
        email:         usersTable.email,
        tier:          userLoyaltyTable.tier,
        pointsBalance: userLoyaltyTable.pointsBalance,
        activityScore: userLoyaltyTable.activityScore,
        searchesCount: userLoyaltyTable.searchesCount,
        hotelClicks:   userLoyaltyTable.hotelClicks,
        flightClicks:  userLoyaltyTable.flightClicks,
        bookingCount:  userLoyaltyTable.bookingCount,
        updatedAt:     userLoyaltyTable.updatedAt,
      })
      .from(usersTable)
      .innerJoin(userLoyaltyTable, eq(userLoyaltyTable.userId, usersTable.id))
      .orderBy(desc(userLoyaltyTable.pointsBalance));

    // Recalculate tiers from activityScore
    const users = rows.map(u => {
      const score = u.activityScore ?? 0;
      const tier  = score >= 1000 ? "platinum" : score >= 500 ? "gold" : score >= 200 ? "silver" : "bronze";
      return { ...u, tier };
    });

    const stats = {
      totalUsers:  users.length,
      bronze:      users.filter(u => u.tier === "bronze").length,
      silver:      users.filter(u => u.tier === "silver").length,
      gold:        users.filter(u => u.tier === "gold").length,
      platinum:    users.filter(u => u.tier === "platinum").length,
      totalPoints: users.reduce((sum, u) => sum + (u.pointsBalance ?? 0), 0),
    };

    res.json({ stats, users });
  } catch (err) {
    logger.error({ err }, "admin/loyalty GET: failed");
    res.status(500).json({ error: "Failed to load loyalty data." });
  }
});

// ── POST /api/admin/loyalty/:userId/adjust — add or remove points ─────────────
router.post("/admin/loyalty/:userId/adjust", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const userId = Number(req.params["userId"]);
  const { delta, note } = req.body as { delta?: number; note?: string };

  if (!userId || isNaN(userId)) { res.status(400).json({ error: "Invalid user ID." }); return; }
  if (!delta || typeof delta !== "number") { res.status(400).json({ error: "delta (number) is required." }); return; }

  try {
    const [row] = await db.select().from(userLoyaltyTable).where(eq(userLoyaltyTable.userId, userId)).limit(1);
    if (!row) { res.status(404).json({ error: "Loyalty record not found for this user." }); return; }

    const newBalance = Math.max(0, (row.pointsBalance ?? 0) + delta);
    const newScore   = Math.max(0, (row.activityScore ?? 0) + Math.max(0, delta));

    await db.update(userLoyaltyTable)
      .set({ pointsBalance: newBalance, activityScore: newScore, updatedAt: new Date() })
      .where(eq(userLoyaltyTable.userId, userId));

    const adminUsers = readJSON<AdminUser>(ADMIN_USERS_FILE);
    const adminUser  = adminUsers.find(u => u.id === req.session.adminId);
    audit(adminUser?.email ?? "admin", `loyalty_adjust user=${userId} delta=${delta}${note ? ` note=${note}` : ""}`, req);

    res.json({ ok: true, newBalance, newScore });
  } catch (err) {
    logger.error({ err }, "admin/loyalty adjust: failed");
    res.status(500).json({ error: "Failed to adjust points." });
  }
});

// ── Encryption helpers (AES-256-GCM, key from SESSION_SECRET) ────────────────
const ENC_ALG = "aes-256-gcm";
const ENC_KEY  = crypto.createHash("sha256")
  .update(process.env["SESSION_SECRET"] ?? "gozy-integration-enc-fallback")
  .digest(); // 32 bytes

function encryptField(plain: string): string {
  const iv      = crypto.randomBytes(16);
  const cipher  = crypto.createCipheriv(ENC_ALG, ENC_KEY, iv);
  const enc     = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag     = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
}

function decryptField(stored: string): string {
  const [ivH, tagH, encH] = stored.split(":");
  if (!ivH || !tagH || !encH) throw new Error("Invalid encrypted payload");
  const decipher = crypto.createDecipheriv(ENC_ALG, ENC_KEY, Buffer.from(ivH, "hex"));
  decipher.setAuthTag(Buffer.from(tagH, "hex"));
  return Buffer.concat([decipher.update(Buffer.from(encH, "hex")), decipher.final()]).toString("utf8");
}

function maskKey(plain: string): string {
  return plain.length <= 4 ? "••••" : "••••••••••••" + plain.slice(-4);
}

function safeDecrypt(val: string | null): string | null {
  if (!val) return null;
  try { return decryptField(val); } catch { return null; }
}

function safeEncrypt(val: string | null | undefined): string | null {
  if (!val?.trim()) return null;
  return encryptField(val.trim());
}

function maskIntegrationRow(row: typeof integrationsTable.$inferSelect) {
  const rawKey    = safeDecrypt(row.apiKey);
  const rawSecret = safeDecrypt(row.apiSecret);
  return {
    id:              row.id,
    name:            row.name,
    type:            row.type,
    category:        row.category,
    description:     row.description,
    icon:            row.icon,
    apiKeyMasked:    rawKey    ? maskKey(rawKey)    : null,
    apiSecretMasked: rawSecret ? maskKey(rawSecret) : null,
    baseUrl:         row.baseUrl,
    extraConfig:     row.extraConfig,
    status:          row.status,
    enabled:         row.enabled,
    lastTestedAt:    row.lastTestedAt?.toISOString()  ?? null,
    lastTestResult:  row.lastTestResult,
    createdAt:       row.createdAt.toISOString(),
    updatedAt:       row.updatedAt.toISOString(),
  };
}

async function runConnectionTest(
  type: string,
  apiKey: string | null,
  baseUrl: string | null,
): Promise<{ ok: boolean; message: string }> {
  try {
    const sig = AbortSignal.timeout(8000);
    if (type === "openweather") {
      if (!apiKey) return { ok: false, message: "API key required" };
      const r = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=London&appid=${apiKey}`, { signal: sig });
      if (r.ok) return { ok: true, message: "Connected — weather data received" };
      const b = await r.json().catch(() => ({})) as { message?: string };
      return { ok: false, message: `Error ${r.status}: ${b.message ?? r.statusText}` };
    }
    if (type === "travelpayouts") {
      if (!apiKey) return { ok: false, message: "API token required" };
      const r = await fetch(
        `https://api.travelpayouts.com/v2/prices/month-matrix?currency=usd&origin=DXB&destination=LON&show_to_affiliates=true&token=${apiKey}`,
        { signal: sig },
      );
      if (r.ok) return { ok: true, message: "Connected — Travelpayouts API accessible" };
      return { ok: false, message: `Error ${r.status}: ${r.statusText}` };
    }
    if (type === "resend") {
      if (!apiKey) return { ok: false, message: "API key required" };
      const r = await fetch("https://api.resend.com/domains", {
        headers: { Authorization: `Bearer ${apiKey}` }, signal: sig,
      });
      if (r.ok) return { ok: true, message: "Connected — Resend API accessible" };
      return { ok: false, message: `Error ${r.status}: ${r.statusText}` };
    }
    if (type === "stripe") {
      if (!apiKey) return { ok: false, message: "Secret key required" };
      const r = await fetch("https://api.stripe.com/v1/account", {
        headers: { Authorization: `Bearer ${apiKey}` }, signal: sig,
      });
      if (r.ok) return { ok: true, message: "Connected — Stripe account verified" };
      return { ok: false, message: `Error ${r.status}: ${r.statusText}` };
    }
    if (type === "mapbox") {
      if (!apiKey) return { ok: false, message: "Access token required" };
      const r = await fetch(`https://api.mapbox.com/tokens/v2?access_token=${apiKey}`, { signal: sig });
      if (r.ok) return { ok: true, message: "Connected — Mapbox token valid" };
      return { ok: false, message: `Error ${r.status}: ${r.statusText}` };
    }
    if (type === "google_analytics") {
      return { ok: true, message: "GA4 configured — measurement ID saved" };
    }
    if (baseUrl) {
      const r = await fetch(baseUrl, { signal: sig });
      if (r.status < 500) return { ok: true, message: `Reached endpoint — ${r.status} ${r.statusText}` };
      return { ok: false, message: `Error ${r.status}: ${r.statusText}` };
    }
    return { ok: false, message: "Nothing to test — provide an API key or base URL" };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Connection failed" };
  }
}

// ── Integrations CRUD ─────────────────────────────────────────────────────────

router.get("/admin/integrations", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db.select().from(integrationsTable).orderBy(desc(integrationsTable.createdAt));
    res.json(rows.map(maskIntegrationRow));
  } catch (err) {
    logger.error({ err }, "admin/integrations GET failed");
    res.status(500).json({ error: "Failed to load integrations." });
  }
});

router.post("/admin/integrations", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { name, type, category, description, icon, apiKey, apiSecret, baseUrl, extraConfig } =
    req.body as Record<string, string | undefined>;
  if (!name?.trim() || !type?.trim()) {
    res.status(400).json({ error: "name and type are required." });
    return;
  }
  try {
    const [row] = await db.insert(integrationsTable).values({
      name:        name.trim(),
      type:        type.trim(),
      category:    (category ?? "custom").trim(),
      description: description?.trim() ?? null,
      icon:        icon?.trim() || "🔌",
      apiKey:      safeEncrypt(apiKey),
      apiSecret:   safeEncrypt(apiSecret),
      baseUrl:     baseUrl?.trim() || null,
      extraConfig: extraConfig ?? null,
    }).returning();
    const adminUsers = readJSON<AdminUser>(ADMIN_USERS_FILE);
    const adminUser  = adminUsers.find(u => u.id === req.session.adminId);
    audit(adminUser?.email ?? "admin", `integration_create name=${name} type=${type}`, req);
    res.json(maskIntegrationRow(row!));
  } catch (err) {
    logger.error({ err }, "admin/integrations POST failed");
    res.status(500).json({ error: "Failed to create integration." });
  }
});

router.put("/admin/integrations/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params["id"]);
  if (!id || isNaN(id)) { res.status(400).json({ error: "Invalid ID." }); return; }
  const body = req.body as Record<string, unknown>;
  try {
    const patch: Partial<typeof integrationsTable.$inferInsert> = { updatedAt: new Date() };
    if (typeof body["name"]        === "string") patch.name        = body["name"].trim();
    if (typeof body["type"]        === "string") patch.type        = body["type"].trim();
    if (typeof body["category"]    === "string") patch.category    = body["category"].trim();
    if (typeof body["description"] === "string") patch.description = body["description"].trim() || null;
    if (typeof body["icon"]        === "string") patch.icon        = body["icon"].trim() || "🔌";
    if (typeof body["baseUrl"]     === "string") patch.baseUrl     = body["baseUrl"].trim() || null;
    if (typeof body["extraConfig"] === "string") patch.extraConfig = body["extraConfig"] || null;
    if (body["enabled"] !== undefined)           patch.enabled     = Boolean(body["enabled"]);
    // Only re-encrypt if a new plaintext value was provided (not bullets placeholder)
    const newKey    = typeof body["apiKey"]    === "string" ? body["apiKey"]    : "";
    const newSecret = typeof body["apiSecret"] === "string" ? body["apiSecret"] : "";
    if (newKey    && !newKey.includes("•"))    patch.apiKey    = safeEncrypt(newKey);
    if (newSecret && !newSecret.includes("•")) patch.apiSecret = safeEncrypt(newSecret);

    const [row] = await db.update(integrationsTable).set(patch)
      .where(eq(integrationsTable.id, id)).returning();
    if (!row) { res.status(404).json({ error: "Integration not found." }); return; }
    const adminUsers = readJSON<AdminUser>(ADMIN_USERS_FILE);
    const adminUser  = adminUsers.find(u => u.id === req.session.adminId);
    audit(adminUser?.email ?? "admin", `integration_update id=${id} name=${row.name}`, req);
    res.json(maskIntegrationRow(row));
  } catch (err) {
    logger.error({ err }, "admin/integrations PUT failed");
    res.status(500).json({ error: "Failed to update integration." });
  }
});

router.delete("/admin/integrations/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params["id"]);
  if (!id || isNaN(id)) { res.status(400).json({ error: "Invalid ID." }); return; }
  try {
    const [row] = await db.delete(integrationsTable).where(eq(integrationsTable.id, id)).returning();
    if (!row) { res.status(404).json({ error: "Not found." }); return; }
    const adminUsers = readJSON<AdminUser>(ADMIN_USERS_FILE);
    const adminUser  = adminUsers.find(u => u.id === req.session.adminId);
    audit(adminUser?.email ?? "admin", `integration_delete id=${id} name=${row.name}`, req);
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "admin/integrations DELETE failed");
    res.status(500).json({ error: "Failed to delete integration." });
  }
});

router.post("/admin/integrations/:id/toggle", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params["id"]);
  if (!id || isNaN(id)) { res.status(400).json({ error: "Invalid ID." }); return; }
  try {
    const [current] = await db.select({ enabled: integrationsTable.enabled })
      .from(integrationsTable).where(eq(integrationsTable.id, id)).limit(1);
    if (!current) { res.status(404).json({ error: "Not found." }); return; }
    const [row] = await db.update(integrationsTable)
      .set({ enabled: !current.enabled, updatedAt: new Date() })
      .where(eq(integrationsTable.id, id)).returning();
    res.json(maskIntegrationRow(row!));
  } catch (err) {
    logger.error({ err }, "admin/integrations toggle failed");
    res.status(500).json({ error: "Failed to toggle." });
  }
});

router.post("/admin/integrations/:id/test", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params["id"]);
  if (!id || isNaN(id)) { res.status(400).json({ error: "Invalid ID." }); return; }
  try {
    const [row] = await db.select().from(integrationsTable)
      .where(eq(integrationsTable.id, id)).limit(1);
    if (!row) { res.status(404).json({ error: "Not found." }); return; }
    const rawKey = safeDecrypt(row.apiKey);
    const result = await runConnectionTest(row.type, rawKey, row.baseUrl);
    const newStatus = result.ok ? "active" : "error";
    await db.update(integrationsTable).set({
      status: newStatus, lastTestedAt: new Date(),
      lastTestResult: result.message, updatedAt: new Date(),
    }).where(eq(integrationsTable.id, id));
    const adminUsers = readJSON<AdminUser>(ADMIN_USERS_FILE);
    const adminUser  = adminUsers.find(u => u.id === req.session.adminId);
    audit(adminUser?.email ?? "admin", `integration_test id=${id} name=${row.name} ok=${result.ok}`, req);
    res.json({ ok: result.ok, message: result.message, status: newStatus });
  } catch (err) {
    logger.error({ err }, "admin/integrations test failed");
    res.status(500).json({ error: "Test failed." });
  }
});

// ── Loyalty Settings ────────────────────────────────────────────────────────

router.get("/admin/loyalty/settings", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const [row] = await db.select().from(loyaltySettingsTable).limit(1);
    if (!row) {
      // Return defaults if no row exists
      res.json({
        enabled: true, hotelEarnRate: 10, flightEarnRate: 5, destinationEarnRate: 2,
        welcomeBonus: 100, redemptionRate: 100, pointsExpiration: false,
        expirationDays: 365, minRedemption: 500,
      });
      return;
    }
    res.json(row);
  } catch (err) {
    logger.error({ err }, "admin/loyalty/settings GET: failed");
    res.status(500).json({ error: "Failed to load loyalty settings." });
  }
});

router.put("/admin/loyalty/settings", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const {
    enabled, hotelEarnRate, flightEarnRate, destinationEarnRate,
    welcomeBonus, redemptionRate, pointsExpiration, expirationDays, minRedemption,
  } = req.body as {
    enabled?: boolean; hotelEarnRate?: number; flightEarnRate?: number; destinationEarnRate?: number;
    welcomeBonus?: number; redemptionRate?: number; pointsExpiration?: boolean;
    expirationDays?: number; minRedemption?: number;
  };
  try {
    const [existing] = await db.select().from(loyaltySettingsTable).limit(1);
    const updates = {
      ...(enabled !== undefined && { enabled }),
      ...(hotelEarnRate !== undefined && { hotelEarnRate }),
      ...(flightEarnRate !== undefined && { flightEarnRate }),
      ...(destinationEarnRate !== undefined && { destinationEarnRate }),
      ...(welcomeBonus !== undefined && { welcomeBonus }),
      ...(redemptionRate !== undefined && { redemptionRate }),
      ...(pointsExpiration !== undefined && { pointsExpiration }),
      ...(expirationDays !== undefined && { expirationDays }),
      ...(minRedemption !== undefined && { minRedemption }),
      updatedAt: new Date(),
    };
    if (existing) {
      await db.update(loyaltySettingsTable).set(updates).where(eq(loyaltySettingsTable.id, existing.id));
    } else {
      await db.insert(loyaltySettingsTable).values({ ...updates });
    }
    const [row] = await db.select().from(loyaltySettingsTable).limit(1);
    const adminUsers = readJSON<AdminUser>(ADMIN_USERS_FILE);
    const adminUser  = adminUsers.find(u => u.id === req.session.adminId);
    audit(adminUser?.email ?? "admin", `loyalty_settings_update enabled=${enabled}`, req);
    res.json(row);
  } catch (err) {
    logger.error({ err }, "admin/loyalty/settings PUT: failed");
    res.status(500).json({ error: "Failed to update loyalty settings." });
  }
});

// ── Site Settings ────────────────────────────────────────────────────────────

router.get("/admin/site-settings", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db.select().from(siteSettingsTable);
    const settings: Record<string, string> = {};
    for (const row of rows) settings[row.key] = row.value;
    res.json(settings);
  } catch (err) {
    logger.error({ err }, "admin/site-settings GET: failed");
    res.status(500).json({ error: "Failed to load site settings." });
  }
});

router.put("/admin/site-settings", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const updates = req.body as Record<string, string>;
  if (!updates || typeof updates !== "object") {
    res.status(400).json({ error: "Body must be a key-value object." });
    return;
  }
  try {
    for (const [key, value] of Object.entries(updates)) {
      await db.insert(siteSettingsTable)
        .values({ key, value, updatedAt: new Date() })
        .onConflictDoUpdate({ target: siteSettingsTable.key, set: { value, updatedAt: new Date() } });
    }
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "admin/site-settings PUT: failed");
    res.status(500).json({ error: "Failed to update site settings." });
  }
});

// ── GET /api/loyalty/settings — public endpoint for user-facing checks ────────
// (accessible without admin auth so the frontend can check if loyalty is enabled)

// ── Admin Booking Stats ─────────────────────────────────────────────────────

router.get("/admin/bookings/stats", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const td  = new Date().toISOString().split("T")[0]!;
    const all = await db.select().from(bookingsTable);
    const total     = all.length;
    const upcoming  = all.filter(b => b.status !== "canceled" && (!b.departureDate || b.departureDate >= td)).length;
    const completed = all.filter(b => b.status !== "canceled" && !!b.departureDate && b.departureDate < td).length;
    const canceled  = all.filter(b => b.status === "canceled").length;
    const revenue   = all.reduce((sum, b) => sum + (b.amount ? Number(b.amount) : 0), 0);
    res.json({ total, upcoming, completed, canceled, revenue: revenue.toFixed(2) });
  } catch (err) {
    logger.error({ err }, "admin/bookings/stats failed");
    res.status(500).json({ error: "Failed to load booking stats." });
  }
});

router.get("/admin/bookings", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const limit  = Math.min(Number((req.query as Record<string, string>)["limit"]  ?? "50"),  200);
  const offset = Number((req.query as Record<string, string>)["offset"] ?? "0");
  try {
    const rows = await db.select().from(bookingsTable)
      .orderBy(desc(bookingsTable.createdAt))
      .limit(limit)
      .offset(offset);
    res.json({ bookings: rows, limit, offset });
  } catch (err) {
    logger.error({ err }, "admin/bookings GET failed");
    res.status(500).json({ error: "Failed to load bookings." });
  }
});

export default router;

