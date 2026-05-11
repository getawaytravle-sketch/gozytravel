import { Router, type IRouter } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router: IRouter = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MESSAGES_FILE = path.resolve(__dirname, "../data/messages.json");

interface ContactMessage {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

function readMessages(): ContactMessage[] {
  try {
    const raw = fs.readFileSync(MESSAGES_FILE, "utf8");
    return JSON.parse(raw) as ContactMessage[];
  } catch {
    return [];
  }
}

function writeMessages(list: ContactMessage[]): void {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(list, null, 2), "utf8");
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 15 * 60 * 1000;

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
  return val.replace(/<[^>]*>/g, "").trim();
}

router.post("/contact", async (req, res): Promise<void> => {
  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown";

  if (isRateLimited(ip)) {
    res.status(429).json({ error: "Too many requests. Please try again later." });
    return;
  }

  if (req.body._hp && req.body._hp !== "") {
    res.status(201).json({ ok: true });
    return;
  }

  const firstName = sanitize(req.body.firstName);
  const lastName  = sanitize(req.body.lastName);
  const email     = sanitize(req.body.email);
  const subject   = sanitize(req.body.subject);
  const message   = sanitize(req.body.message);

  const errors: Record<string, string> = {};
  if (!firstName || firstName.length < 1) errors["firstName"] = "First name is required";
  if (!lastName  || lastName.length  < 1) errors["lastName"]  = "Last name is required";
  if (!email     || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors["email"] = "Valid email is required";
  if (!subject   || subject.length   < 1) errors["subject"]   = "Subject is required";
  if (!message   || message.length   < 10) errors["message"]  = "Message must be at least 10 characters";
  if (firstName.length > 100) errors["firstName"] = "Too long";
  if (lastName.length  > 100) errors["lastName"]  = "Too long";
  if (subject.length   > 200) errors["subject"]   = "Too long";
  if (message.length   > 5000) errors["message"]  = "Message too long (max 5000 characters)";

  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: "Validation failed", fields: errors });
    return;
  }

  const messages = readMessages();
  const newMsg: ContactMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    firstName,
    lastName,
    email,
    subject,
    message,
    createdAt: new Date().toISOString(),
  };
  messages.push(newMsg);
  writeMessages(messages);

  req.log.info({ from: email, subject }, "New contact message saved");
  res.status(201).json({ ok: true });
});

export default router;
