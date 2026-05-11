import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { logger } from "../lib/logger";

const router: IRouter = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DATA_DIR = path.resolve(__dirname, "../data");
const SUBSCRIBERS_FILE = path.join(DATA_DIR, "subscribers.json");
const MESSAGES_FILE   = path.join(DATA_DIR, "messages.json");
const ANALYTICS_FILE  = path.join(DATA_DIR, "analytics.json");
const ADMIN_USERS_FILE = path.join(DATA_DIR, "admin-users.json");
const AUDIT_LOG_FILE  = path.join(DATA_DIR, "admin-audit.json");
const REVIEWS_FILE    = path.join(DATA_DIR, "reviews.json");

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
}

interface AuditEntry {
  ts: string;
  email: string;
  action: string;
  ip: string;
  userAgent: string;
}

interface Review {
  id: string;
  type: "hotel" | "destination";
  targetId: string;
  userName: string;
  email: string;
  rating: number;
  title: string;
  text: string;
  locale: string;
  helpful: number;
  status: "approved" | "pending" | "rejected";
  createdAt: string;
}

// ── Session augmentation ──────────────────────────────────────────────────────
declare module "express-session" {
  interface SessionData {
    adminId: string;
    email: string;
    role: string;
  }
}

// ── Data helpers ──────────────────────────────────────────────────────────────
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

// ── Rate limiting ─────────────────────────────────────────────────────────────
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  entry.count++;
  return entry.count <= MAX_ATTEMPTS;
}

function clearRateLimit(ip: string): void {
  loginAttempts.delete(ip);
}

// ── Audit logging ─────────────────────────────────────────────────────────────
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
  if (req.session?.adminId) {
    next();
    return;
  }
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
router.post("/admin/login", (req: Request, res: Response): void => {
  const ip = getIP(req);
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: "Too many login attempts. Try again in 15 minutes." });
    return;
  }

  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }

  const users = readJSON<AdminUser>(ADMIN_USERS_FILE);
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  void (async () => {
    // Always run bcrypt compare to prevent timing attacks
    const dummyHash = "$2a$12$dummy.hash.for.timing.attack.prevention.only.XXXXXXXXXXXXXXXX";
    const hash = user?.passwordHash ?? dummyHash;
    const valid = await bcrypt.compare(password, hash);

    if (!user || !valid) {
      audit(email, "login_failed", req);
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    // Regenerate session to prevent fixation
    req.session.regenerate((err) => {
      if (err) {
        res.status(500).json({ error: "Session error." });
        return;
      }

      req.session.adminId = user.id;
      req.session.email = user.email;
      req.session.role = user.role;

      const rememberMe = (req.body as { rememberMe?: boolean }).rememberMe;
      if (rememberMe) {
        req.session.cookie.maxAge = 7 * 24 * 60 * 60 * 1000;
      }

      // Update last login
      const idx = users.findIndex(u => u.id === user.id);
      if (idx >= 0) {
        users[idx]!.lastLogin = new Date().toISOString();
        writeJSON(ADMIN_USERS_FILE, users);
      }

      clearRateLimit(ip);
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
    res.clearCookie("gozy_admin_sid");
    res.json({ ok: true });
  });
});

// ── GET /api/admin/verify ─────────────────────────────────────────────────────
router.get("/admin/verify", requireAdmin, (req: Request, res: Response): void => {
  res.json({ ok: true, email: req.session.email, role: req.session.role });
});

// ── GET /api/admin/stats ──────────────────────────────────────────────────────
router.get("/admin/stats", requireAdmin, (_req: Request, res: Response): void => {
  const subscribers = readJSON<unknown>(SUBSCRIBERS_FILE);
  const messages    = readJSON<unknown>(MESSAGES_FILE);
  const analytics   = readJSON<{ ts: number }>(ANALYTICS_FILE);
  const reviews     = readJSON<Review>(REVIEWS_FILE);
  const now = Date.now();
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  res.json({
    subscribers: subscribers.length,
    messages: messages.length,
    destinations: 12,
    hotels: 18,
    reviews: reviews.filter(r => r.status === "approved").length,
    pendingReviews: reviews.filter(r => r.status === "pending").length,
    visitorsToday:  analytics.filter(e => e.ts >= todayStart.getTime()).length,
    visitorsWeek:   analytics.filter(e => e.ts >= now - 7  * 86400000).length,
    visitorsMonth:  analytics.filter(e => e.ts >= now - 30 * 86400000).length,
    visitorsTotal:  analytics.length,
  });
});

// ── GET /api/admin/analytics ──────────────────────────────────────────────────
router.get("/admin/analytics", requireAdmin, (_req: Request, res: Response): void => {
  interface AnalyticsEvent { path: string; locale: string; device: string; referrer: string; ts: number; }
  const events = readJSON<AnalyticsEvent>(ANALYTICS_FILE);
  const now = Date.now();
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);

  const dailyMap = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    const key = new Date(now - i * 86400000).toISOString().split("T")[0]!;
    dailyMap.set(key, 0);
  }
  for (const e of events) {
    const key = new Date(e.ts).toISOString().split("T")[0]!;
    if (dailyMap.has(key)) dailyMap.set(key, (dailyMap.get(key) ?? 0) + 1);
  }

  const pageMap   = new Map<string, number>();
  const localeMap = new Map<string, number>();
  const deviceMap = new Map<string, number>();
  for (const e of events) {
    pageMap.set(e.path, (pageMap.get(e.path) ?? 0) + 1);
    const l = e.locale ?? "unknown"; localeMap.set(l, (localeMap.get(l) ?? 0) + 1);
    const d = e.device ?? "unknown"; deviceMap.set(d, (deviceMap.get(d) ?? 0) + 1);
  }

  res.json({
    today:  events.filter(e => e.ts >= todayStart.getTime()).length,
    week:   events.filter(e => e.ts >= now - 7  * 86400000).length,
    month:  events.filter(e => e.ts >= now - 30 * 86400000).length,
    total:  events.length,
    dailyVisitors: [...dailyMap.entries()].map(([date, count]) => ({ date: date.slice(5), count })),
    topPages: [...pageMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([path, count]) => ({ path, count })),
    locales: [...localeMap.entries()].sort((a, b) => b[1] - a[1]).map(([locale, count]) => ({ locale, count })),
    devices: [...deviceMap.entries()].sort((a, b) => b[1] - a[1]).map(([device, count]) => ({ device, count })),
  });
});

// ── GET /api/admin/subscribers ────────────────────────────────────────────────
router.get("/admin/subscribers", requireAdmin, (_req: Request, res: Response): void => {
  res.json([...readJSON<unknown>(SUBSCRIBERS_FILE)].reverse());
});

// ── GET /api/admin/messages ───────────────────────────────────────────────────
router.get("/admin/messages", requireAdmin, (_req: Request, res: Response): void => {
  res.json([...readJSON<unknown>(MESSAGES_FILE)].reverse());
});

// ── GET /api/admin/reviews ────────────────────────────────────────────────────
router.get("/admin/reviews", requireAdmin, (req: Request, res: Response): void => {
  const { status } = req.query as { status?: string };
  let reviews = readJSON<Review>(REVIEWS_FILE);
  if (status) reviews = reviews.filter(r => r.status === status);
  res.json([...reviews].reverse());
});

// ── PATCH /api/admin/reviews/:id ──────────────────────────────────────────────
router.patch("/admin/reviews/:id", requireAdmin, (req: Request, res: Response): void => {
  const { id } = req.params as { id: string };
  const { status } = req.body as { status?: "approved" | "rejected" };
  if (!status || !["approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be approved or rejected" });
    return;
  }
  const reviews = readJSON<Review>(REVIEWS_FILE);
  const idx = reviews.findIndex(r => r.id === id);
  if (idx === -1) { res.status(404).json({ error: "Review not found" }); return; }
  reviews[idx]!.status = status;
  writeJSON(REVIEWS_FILE, reviews);
  audit(req.session.email ?? "admin", `review_${status}:${id}`, req);
  res.json({ ok: true, review: reviews[idx] });
});

// ── GET /api/admin/audit ──────────────────────────────────────────────────────
router.get("/admin/audit", requireAdmin, (_req: Request, res: Response): void => {
  res.json([...readJSON<AuditEntry>(AUDIT_LOG_FILE)].reverse().slice(0, 100));
});

export default router;
