import { Router, type IRouter, type Request, type Response } from "express";
import { createHash } from "crypto";
import { db } from "@workspace/db";
import {
  analyticsEventsTable,
  destinationViewsTable,
  hotelViewsTable,
  searchesTable,
} from "@workspace/db";

const router: IRouter = Router();

// Salt prevents reverse-lookup of hashed IPs (GDPR-friendly)
const IP_SALT = process.env["ANALYTICS_IP_SALT"] ?? "gozy-analytics-salt-2026";

function hashIP(req: Request): string {
  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown";
  return createHash("sha256").update(IP_SALT + ip).digest("hex").slice(0, 16);
}

// ── POST /api/analytics/track ─────────────────────────────────────────────────
// Page view — fires on every route change in the Next.js app
router.post("/analytics/track", async (req: Request, res: Response): Promise<void> => {
  const { path: p, locale, device, referrer } = req.body as {
    path?: string; locale?: string; device?: string; referrer?: string;
  };

  if (!p || typeof p !== "string") {
    res.status(400).json({ error: "path required" });
    return;
  }

  // Skip internal paths — no UX analytics value
  if (p.startsWith("/api") || p.startsWith("/admin") || p.startsWith("/_next")) {
    res.json({ ok: true });
    return;
  }

  try {
    await db.insert(analyticsEventsTable).values({
      path:     p.slice(0, 200),
      locale:   (locale   ?? "unknown").slice(0, 10),
      device:   (device   ?? "unknown").slice(0, 20),
      referrer: (referrer ?? "direct").slice(0, 200),
      ipHash:   hashIP(req),
    });
  } catch (err) {
    req.log.warn({ err }, "analytics/track: DB insert failed (non-fatal)");
  }

  res.json({ ok: true });
});

// ── POST /api/analytics/destination ──────────────────────────────────────────
// Fires when a user lands on a destination detail page
router.post("/analytics/destination", async (req: Request, res: Response): Promise<void> => {
  const { slug, locale } = req.body as { slug?: string; locale?: string };

  if (!slug || typeof slug !== "string") {
    res.json({ ok: true }); // non-fatal
    return;
  }

  try {
    await db.insert(destinationViewsTable).values({
      slug:   slug.slice(0, 100).toLowerCase().replace(/\s+/g, "-"),
      locale: (locale ?? "unknown").slice(0, 10),
      ipHash: hashIP(req),
    });
  } catch (err) {
    req.log.warn({ err }, "analytics/destination: DB insert failed (non-fatal)");
  }

  res.json({ ok: true });
});

// ── POST /api/analytics/hotel ─────────────────────────────────────────────────
// Fires when hotel search results are shown for a destination
router.post("/analytics/hotel", async (req: Request, res: Response): Promise<void> => {
  const { hotelId, destination, locale } = req.body as {
    hotelId?: string; destination?: string; locale?: string;
  };

  if (!hotelId || typeof hotelId !== "string") {
    res.json({ ok: true }); // non-fatal
    return;
  }

  try {
    await db.insert(hotelViewsTable).values({
      hotelId:     hotelId.slice(0, 100),
      destination: (destination ?? "").slice(0, 100),
      locale:      (locale ?? "unknown").slice(0, 10),
      ipHash:      hashIP(req),
    });
  } catch (err) {
    req.log.warn({ err }, "analytics/hotel: DB insert failed (non-fatal)");
  }

  res.json({ ok: true });
});

// ── POST /api/analytics/search ────────────────────────────────────────────────
// Fires when a user submits a flight or hotel search form
router.post("/analytics/search", async (req: Request, res: Response): Promise<void> => {
  const { type, origin, destination, departureDate, returnDate, passengers, locale } =
    req.body as {
      type?: string; origin?: string; destination?: string;
      departureDate?: string; returnDate?: string; passengers?: number; locale?: string;
    };

  if (!destination || typeof destination !== "string") {
    res.json({ ok: true }); // non-fatal
    return;
  }

  try {
    await db.insert(searchesTable).values({
      type:          type === "hotel" ? "hotel" : "flight",
      origin:        origin?.slice(0, 100) ?? null,
      destination:   destination.slice(0, 100),
      departureDate: departureDate ?? null,
      returnDate:    returnDate ?? null,
      passengers:    typeof passengers === "number" ? Math.max(1, Math.min(20, passengers)) : 1,
      locale:        (locale ?? "unknown").slice(0, 10),
      ipHash:        hashIP(req),
    });
  } catch (err) {
    req.log.warn({ err }, "analytics/search: DB insert failed (non-fatal)");
  }

  res.json({ ok: true });
});

export default router;
