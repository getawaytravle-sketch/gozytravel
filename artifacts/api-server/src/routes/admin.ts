import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { createHmac } from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router: IRouter = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DATA_DIR = path.resolve(__dirname, "../data");
const SUBSCRIBERS_FILE = path.join(DATA_DIR, "subscribers.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");
const ANALYTICS_FILE = path.join(DATA_DIR, "analytics.json");

const SECRET = process.env["SESSION_SECRET"] ?? "REDACTED";
const ADMIN_PASSWORD = process.env["ADMIN_PASSWORD"] ?? "REDACTED";
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

// ── Rate limiting ──────────────────────────────────────────────────────────────
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip: string): { allowed: boolean } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }
  entry.count++;
  return { allowed: entry.count <= MAX_ATTEMPTS };
}

// ── Token helpers ──────────────────────────────────────────────────────────────
function signToken(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): boolean {
  try {
    const dotIdx = token.lastIndexOf(".");
    if (dotIdx === -1) return false;
    const encoded = token.slice(0, dotIdx);
    const sig = token.slice(dotIdx + 1);
    const expected = createHmac("sha256", SECRET).update(encoded).digest("base64url");
    if (sig !== expected) return false;
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString()) as { iat: number; role: string };
    return payload.role === "admin" && Date.now() - payload.iat < TOKEN_TTL_MS;
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers["authorization"] as string | undefined;
  const headerToken = req.headers["x-admin-token"] as string | undefined;
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : headerToken;
  if (!token || !verifyToken(token)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

function readJSON<T>(file: string): T[] {
  try {
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file, "utf8")) as T[];
  } catch {
    return [];
  }
}

// ── Login ──────────────────────────────────────────────────────────────────────
router.post("/admin/login", (req: Request, res: Response): void => {
  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown";
  if (!checkRateLimit(ip).allowed) {
    res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
    return;
  }
  const { password } = req.body as { password?: string };
  if (!password || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }
  const token = signToken({ iat: Date.now(), role: "admin" });
  res.json({ token });
});

// ── Verify ─────────────────────────────────────────────────────────────────────
router.get("/admin/verify", requireAdmin, (_req: Request, res: Response): void => {
  res.json({ ok: true });
});

// ── Stats ──────────────────────────────────────────────────────────────────────
router.get("/admin/stats", requireAdmin, (_req: Request, res: Response): void => {
  const subscribers = readJSON<unknown>(SUBSCRIBERS_FILE);
  const messages = readJSON<unknown>(MESSAGES_FILE);
  const analytics = readJSON<{ ts: number }>(ANALYTICS_FILE);
  const now = Date.now();
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  res.json({
    subscribers: subscribers.length,
    messages: messages.length,
    destinations: 12,
    hotels: 18,
    visitorsToday: analytics.filter(e => e.ts >= todayStart.getTime()).length,
    visitorsWeek: analytics.filter(e => e.ts >= now - 7 * 86400000).length,
    visitorsMonth: analytics.filter(e => e.ts >= now - 30 * 86400000).length,
    visitorsTotal: analytics.length,
  });
});

// ── Analytics ─────────────────────────────────────────────────────────────────
router.get("/admin/analytics", requireAdmin, (_req: Request, res: Response): void => {
  interface AnalyticsEvent { path: string; locale: string; device: string; referrer: string; ts: number; }
  const events = readJSON<AnalyticsEvent>(ANALYTICS_FILE);
  const now = Date.now();
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);

  // Build 30-day daily buckets
  const dailyMap = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    const key = new Date(now - i * 86400000).toISOString().split("T")[0]!;
    dailyMap.set(key, 0);
  }
  for (const e of events) {
    const key = new Date(e.ts).toISOString().split("T")[0]!;
    if (dailyMap.has(key)) dailyMap.set(key, (dailyMap.get(key) ?? 0) + 1);
  }

  // Top pages
  const pageMap = new Map<string, number>();
  for (const e of events) pageMap.set(e.path, (pageMap.get(e.path) ?? 0) + 1);

  // Locale breakdown
  const localeMap = new Map<string, number>();
  for (const e of events) { const l = e.locale ?? "unknown"; localeMap.set(l, (localeMap.get(l) ?? 0) + 1); }

  // Device breakdown
  const deviceMap = new Map<string, number>();
  for (const e of events) { const d = e.device ?? "unknown"; deviceMap.set(d, (deviceMap.get(d) ?? 0) + 1); }

  res.json({
    today: events.filter(e => e.ts >= todayStart.getTime()).length,
    week: events.filter(e => e.ts >= now - 7 * 86400000).length,
    month: events.filter(e => e.ts >= now - 30 * 86400000).length,
    total: events.length,
    dailyVisitors: [...dailyMap.entries()].map(([date, count]) => ({ date: date.slice(5), count })),
    topPages: [...pageMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([path, count]) => ({ path, count })),
    locales: [...localeMap.entries()].sort((a, b) => b[1] - a[1]).map(([locale, count]) => ({ locale, count })),
    devices: [...deviceMap.entries()].sort((a, b) => b[1] - a[1]).map(([device, count]) => ({ device, count })),
  });
});

// ── Subscribers ────────────────────────────────────────────────────────────────
router.get("/admin/subscribers", requireAdmin, (_req: Request, res: Response): void => {
  res.json([...readJSON<unknown>(SUBSCRIBERS_FILE)].reverse());
});

// ── Contact messages ───────────────────────────────────────────────────────────
router.get("/admin/messages", requireAdmin, (_req: Request, res: Response): void => {
  res.json([...readJSON<unknown>(MESSAGES_FILE)].reverse());
});

export default router;
