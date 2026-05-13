import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { newsletterSubscribersTable } from "@workspace/db";
import { count, eq } from "drizzle-orm";
import { newsletterLimiter } from "../lib/rateLimiter";

const router: IRouter = Router();

function sanitize(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(/<[^>]*>/g, "").trim().toLowerCase();
}

// newsletterLimiter: 3 attempts per 10-min sliding window per IP, persistent.
router.post("/newsletter/subscribe", newsletterLimiter, async (req, res): Promise<void> => {
  // Honeypot
  if (req.body._hp && req.body._hp !== "") {
    res.status(201).json({ message: "Successfully subscribed!", email: "" });
    return;
  }

  const email  = sanitize(req.body.email ?? "");
  const locale = typeof req.body.locale === "string" ? req.body.locale.slice(0, 10) : "en";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Please enter a valid email address." });
    return;
  }

  try {
    await db.insert(newsletterSubscribersTable).values({ email, locale });
  } catch (err: unknown) {
    // Detect PG unique/PK constraint violation (code 23505) regardless of wrapping depth
    const isDuplicate =
      (err as { code?: string }).code === "23505" ||
      (err as { cause?: { code?: string } }).cause?.code === "23505" ||
      String(err).includes("duplicate key");

    if (isDuplicate) {
      res.status(409).json({ error: "This email is already subscribed." });
      return;
    }
    req.log.error({ err, email }, "newsletter: DB insert failed");
    res.status(500).json({ error: "Subscription failed. Please try again." });
    return;
  }

  req.log.info({ email, locale }, "New newsletter subscriber");
  res.status(201).json({ message: "Successfully subscribed to the newsletter!", email });
});

router.get("/newsletter/subscribers/count", async (_req, res): Promise<void> => {
  try {
    const [result] = await db.select({ count: count() }).from(newsletterSubscribersTable);
    res.json({ count: result?.count ?? 0 });
  } catch {
    res.json({ count: 0 });
  }
});

export default router;
