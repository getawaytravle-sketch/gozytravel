import { Router, type IRouter } from "express";
import { Resend } from "resend";

const router: IRouter = Router();

// ── In-memory rate limiter: max 5 submissions per IP per 15 min ──────────────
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

// ── Sanitize: strip HTML tags & trim ─────────────────────────────────────────
function sanitize(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>/g, "").trim();
}

// ── Email template ────────────────────────────────────────────────────────────
function buildEmailHtml(opts: {
  firstName: string;
  lastName: string;
  senderEmail: string;
  subject: string;
  message: string;
  timestamp: string;
}): string {
  const { firstName, lastName, senderEmail, subject, message, timestamp } = opts;
  const safeMessage = message.replace(/\n/g, "<br>");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>New Contact Message — Gozy Travel</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08);max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0070e0 0%,#0050a8 100%);padding:32px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">✈ Gozy Travel</p>
              <p style="margin:0;font-size:13px;color:rgba(255,255,255,.7);letter-spacing:.5px;text-transform:uppercase;">New Contact Form Submission</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px 28px;">

              <!-- Sender info card -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8faff;border:1px solid #e2eaf6;border-radius:12px;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 12px;font-size:11px;font-weight:600;color:#0070e0;letter-spacing:.8px;text-transform:uppercase;">From</p>
                    <p style="margin:0 0 4px;font-size:17px;font-weight:700;color:#111827;">${firstName} ${lastName}</p>
                    <p style="margin:0;font-size:14px;color:#4b5563;">
                      <a href="mailto:${senderEmail}" style="color:#0070e0;text-decoration:none;">${senderEmail}</a>
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Subject -->
              <p style="margin:0 0 6px;font-size:11px;font-weight:600;color:#6b7280;letter-spacing:.8px;text-transform:uppercase;">Subject</p>
              <p style="margin:0 0 24px;font-size:16px;font-weight:600;color:#111827;padding-bottom:24px;border-bottom:1px solid #f0f0f0;">${subject}</p>

              <!-- Message -->
              <p style="margin:0 0 10px;font-size:11px;font-weight:600;color:#6b7280;letter-spacing:.8px;text-transform:uppercase;">Message</p>
              <div style="font-size:15px;line-height:1.7;color:#374151;white-space:pre-wrap;">${safeMessage}</div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8faff;border-top:1px solid #e8eef6;padding:20px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;color:#9ca3af;">Received on ${timestamp}</p>
              <p style="margin:0;font-size:12px;color:#9ca3af;">
                Reply directly to this email to respond to ${firstName}.
              </p>
            </td>
          </tr>

        </table>

        <!-- Brand footer -->
        <p style="margin:20px 0 0;font-size:11px;color:#b0bec5;">
          Gozy Travel · gozytravel.com · support@gozytravel.com
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ── Route ─────────────────────────────────────────────────────────────────────
router.post("/contact", async (req, res): Promise<void> => {
  // Rate limiting
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
    ?? req.socket.remoteAddress
    ?? "unknown";

  if (isRateLimited(ip)) {
    res.status(429).json({ error: "Too many requests. Please try again later." });
    return;
  }

  // Honeypot check (bot trap — must be empty)
  if (req.body._hp && req.body._hp !== "") {
    // Silently succeed to confuse bots
    res.status(201).json({ ok: true });
    return;
  }

  // Extract & sanitize
  const firstName = sanitize(req.body.firstName);
  const lastName  = sanitize(req.body.lastName);
  const email     = sanitize(req.body.email);
  const subject   = sanitize(req.body.subject);
  const message   = sanitize(req.body.message);

  // Validation
  const errors: Record<string, string> = {};
  if (!firstName || firstName.length < 1) errors["firstName"] = "First name is required";
  if (!lastName  || lastName.length  < 1) errors["lastName"]  = "Last name is required";
  if (!email     || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors["email"] = "Valid email is required";
  if (!subject   || subject.length   < 1) errors["subject"]   = "Subject is required";
  if (!message   || message.length   < 10) errors["message"]  = "Message must be at least 10 characters";

  // Max length guards
  if (firstName.length > 100) errors["firstName"] = "Too long";
  if (lastName.length  > 100) errors["lastName"]  = "Too long";
  if (subject.length   > 200) errors["subject"]   = "Too long";
  if (message.length   > 5000) errors["message"]  = "Message too long (max 5000 characters)";

  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: "Validation failed", fields: errors });
    return;
  }

  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    req.log.error("RESEND_API_KEY is not configured");
    res.status(503).json({ error: "Email service not configured" });
    return;
  }

  const resend = new Resend(apiKey);
  const timestamp = new Date().toLocaleString("en-GB", {
    timeZone: "Asia/Dubai",
    dateStyle: "full",
    timeStyle: "short",
  }) + " (GST)";

  try {
    // CONTACT_EMAIL: set to your Resend-verified address for testing,
    // or to support@gozytravel.com once the domain is verified in Resend.
    const toEmail = process.env["CONTACT_EMAIL"] ?? "support@gozytravel.com";

    // FROM: use a verified sending domain once gozytravel.com is verified in Resend.
    // Until then, onboarding@resend.dev works for test mode.
    const fromAddress = process.env["RESEND_FROM_EMAIL"] ?? "Gozy Travel <onboarding@resend.dev>";

    const { error } = await resend.emails.send({
      from: fromAddress,
      to: [toEmail],
      replyTo: email,
      subject: `[Contact] ${subject} — from ${firstName} ${lastName}`,
      html: buildEmailHtml({ firstName, lastName, senderEmail: email, subject, message, timestamp }),
    });

    if (error) {
      req.log.error({ error }, "Resend delivery error");
      res.status(502).json({ error: "Failed to send email. Please try again." });
      return;
    }

    req.log.info({ from: email, subject }, "Contact email sent");
    res.status(201).json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Contact route unexpected error");
    res.status(500).json({ error: "An unexpected error occurred. Please try again." });
  }
});

export default router;
