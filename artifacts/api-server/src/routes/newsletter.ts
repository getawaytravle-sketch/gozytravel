import { Router, type IRouter } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { newsletterLimiter } from "../lib/rateLimiter";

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

function sanitize(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>/g, "").trim().toLowerCase();
}

// newsletterLimiter: 3 attempts per 10-min sliding window per IP, persistent.
router.post("/newsletter/subscribe", newsletterLimiter, async (req, res): Promise<void> => {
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
