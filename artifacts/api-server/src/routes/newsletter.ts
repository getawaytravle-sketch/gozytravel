import { Router, type IRouter } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router: IRouter = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, "../data/subscribers.json");

interface Subscriber {
  email: string;
  subscribedAt: string;
  locale: string;
}

function readSubscribers(): Subscriber[] {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw) as Subscriber[];
  } catch {
    return [];
  }
}

function writeSubscribers(list: Subscriber[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), "utf8");
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 10 * 60 * 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT) return true;
  entry.count++;
  return false;
}

function sanitize(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>/g, "").trim().toLowerCase();
}

router.post("/newsletter/subscribe", async (req, res): Promise<void> => {
  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown";

  if (isRateLimited(ip)) {
    res.status(429).json({ error: "Too many requests. Please wait a few minutes." });
    return;
  }

  if (req.body._hp && req.body._hp !== "") {
    res.status(201).json({ message: "Successfully subscribed!", email: "" });
    return;
  }

  const email = sanitize(req.body.email ?? "");
  const locale = typeof req.body.locale === "string" ? req.body.locale.slice(0, 10) : "en";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Please enter a valid email address." });
    return;
  }

  const subscribers = readSubscribers();
  const alreadyExists = subscribers.some((s) => s.email === email);
  if (alreadyExists) {
    res.status(409).json({ error: "This email is already subscribed." });
    return;
  }

  subscribers.push({ email, subscribedAt: new Date().toISOString(), locale });
  writeSubscribers(subscribers);

  req.log.info({ email, locale }, "New newsletter subscriber");

  res.status(201).json({
    message: "Successfully subscribed to the newsletter!",
    email,
  });
});

router.get("/newsletter/subscribers/count", (_req, res) => {
  const subscribers = readSubscribers();
  res.json({ count: subscribers.length });
});

export default router;
