import { Router, type IRouter } from "express";
import { Resend } from "resend";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router: IRouter = Router();

// ── Subscriber JSON store ─────────────────────────────────────────────────────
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

// ── In-memory rate limiter: max 3 signups per IP per 10 min ──────────────────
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

// ── Sanitize ──────────────────────────────────────────────────────────────────
function sanitize(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>/g, "").trim().toLowerCase();
}

// ── Notification email HTML ───────────────────────────────────────────────────
function buildNotificationHtml(email: string, locale: string, timestamp: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>New Newsletter Subscriber</title></head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 0;">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.08);max-width:520px;width:100%;">
        <tr>
          <td style="background:linear-gradient(135deg,#0070e0,#0050a8);padding:28px 36px;text-align:center;">
            <p style="margin:0 0 4px;font-size:20px;font-weight:700;color:#fff;">✈ Gozy Travel</p>
            <p style="margin:0;font-size:12px;color:rgba(255,255,255,.7);letter-spacing:.5px;text-transform:uppercase;">New Newsletter Subscriber</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 36px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8faff;border:1px solid #e2eaf6;border-radius:12px;margin-bottom:20px;">
              <tr><td style="padding:20px 24px;">
                <p style="margin:0 0 10px;font-size:11px;font-weight:600;color:#0070e0;letter-spacing:.8px;text-transform:uppercase;">Subscriber</p>
                <p style="margin:0 0 6px;font-size:16px;font-weight:700;color:#111827;">
                  <a href="mailto:${email}" style="color:#0070e0;text-decoration:none;">${email}</a>
                </p>
                <p style="margin:0;font-size:13px;color:#6b7280;">Language: <strong>${locale.toUpperCase()}</strong></p>
              </td></tr>
            </table>
            <p style="margin:0;font-size:13px;color:#9ca3af;">Subscribed on ${timestamp}</p>
          </td>
        </tr>
      </table>
      <p style="margin:16px 0 0;font-size:11px;color:#b0bec5;">Gozy Travel · gozytravel.com</p>
    </td></tr>
  </table>
</body>
</html>`;
}

// ── Route ─────────────────────────────────────────────────────────────────────
router.post("/newsletter/subscribe", async (req, res): Promise<void> => {
  // Rate limiting
  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown";

  if (isRateLimited(ip)) {
    res.status(429).json({ error: "Too many requests. Please wait a few minutes." });
    return;
  }

  // Honeypot
  if (req.body._hp && req.body._hp !== "") {
    res.status(201).json({ message: "Successfully subscribed!", email: "" });
    return;
  }

  const email = sanitize(req.body.email ?? "");
  const locale = typeof req.body.locale === "string" ? req.body.locale.slice(0, 10) : "en";

  // Validate
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Please enter a valid email address." });
    return;
  }

  // Duplicate check
  const subscribers = readSubscribers();
  const alreadyExists = subscribers.some((s) => s.email === email);
  if (alreadyExists) {
    res.status(409).json({ error: "This email is already subscribed." });
    return;
  }

  // Save locally
  const now = new Date();
  const timestamp = now.toLocaleString("en-GB", {
    timeZone: "Asia/Dubai",
    dateStyle: "full",
    timeStyle: "short",
  }) + " (GST)";

  subscribers.push({ email, subscribedAt: now.toISOString(), locale });
  writeSubscribers(subscribers);

  req.log.info({ email, locale }, "New newsletter subscriber");

  // Send Resend notification (non-blocking — don't fail the request if email fails)
  const apiKey = process.env["RESEND_API_KEY"];
  if (apiKey) {
    const resend = new Resend(apiKey);
    const toEmail = process.env["CONTACT_EMAIL"] ?? "support@gozytravel.com";
    const fromAddress = process.env["RESEND_FROM_EMAIL"] ?? "Gozy Travel <onboarding@resend.dev>";

    resend.emails
      .send({
        from: fromAddress,
        to: [toEmail],
        subject: `[Newsletter] New subscriber: ${email}`,
        html: buildNotificationHtml(email, locale, timestamp),
      })
      .then(({ error }) => {
        if (error) req.log.warn({ error }, "Newsletter notification email failed");
      })
      .catch((err: unknown) => {
        req.log.warn({ err }, "Newsletter notification email threw");
      });
  }

  res.status(201).json({
    message: "Successfully subscribed to the newsletter!",
    email,
  });
});

// ── GET subscribers count (simple admin endpoint) ─────────────────────────────
router.get("/newsletter/subscribers/count", (_req, res) => {
  const subscribers = readSubscribers();
  res.json({ count: subscribers.length });
});

export default router;
