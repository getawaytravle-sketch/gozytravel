import { Router, type IRouter } from "express";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import { contactMessagesTable } from "@workspace/db";
import { contactLimiter } from "../lib/rateLimiter";

const router: IRouter = Router();

function sanitize(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>/g, "").trim();
}

// contactLimiter: 5 messages per 15-min sliding window per IP, persistent.
router.post("/contact", contactLimiter, async (req, res): Promise<void> => {
  // Honeypot — bots fill hidden fields, humans don't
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

  try {
    await db.insert(contactMessagesTable).values({
      id: `msg-${Date.now()}-${randomUUID().slice(0, 8)}`,
      firstName,
      lastName,
      email,
      subject,
      message,
    });
  } catch (err) {
    req.log.error({ err, from: email }, "contact: DB insert failed");
    res.status(500).json({ error: "Failed to save message. Please try again." });
    return;
  }

  req.log.info({ from: email, subject }, "New contact message saved");
  res.status(201).json({ ok: true });
});

export default router;
