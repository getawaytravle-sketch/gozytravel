import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { bookingsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { logger } from "../lib/logger";
import { requireUser } from "../lib/userSession";

const router = Router();

function todayStr(): string {
  return new Date().toISOString().split("T")[0]!;
}

function computeStats(rows: (typeof bookingsTable.$inferSelect)[]) {
  const td = todayStr();
  return {
    total:     rows.length,
    upcoming:  rows.filter(b => b.status !== "canceled" && (!b.departureDate || b.departureDate >= td)).length,
    completed: rows.filter(b => b.status !== "canceled" && !!b.departureDate && b.departureDate < td).length,
    canceled:  rows.filter(b => b.status === "canceled").length,
  };
}

// GET /api/bookings — list + stats for authenticated user
router.get("/bookings", requireUser, async (req: Request, res: Response): Promise<void> => {
  const userId = req.session.userId!;
  try {
    const bookings = await db
      .select().from(bookingsTable)
      .where(eq(bookingsTable.userId, userId))
      .orderBy(desc(bookingsTable.createdAt));
    res.json({ bookings, stats: computeStats(bookings) });
  } catch (err) {
    logger.error({ err }, "bookings GET failed");
    res.status(500).json({ error: "Failed to load bookings." });
  }
});

// GET /api/bookings/:id — single booking detail
router.get("/bookings/:id", requireUser, async (req: Request, res: Response): Promise<void> => {
  const userId = req.session.userId!;
  const id = Number(req.params["id"]);
  if (!id || isNaN(id)) { res.status(400).json({ error: "Invalid ID." }); return; }
  try {
    const [booking] = await db.select().from(bookingsTable)
      .where(and(eq(bookingsTable.id, id), eq(bookingsTable.userId, userId)))
      .limit(1);
    if (!booking) { res.status(404).json({ error: "Booking not found." }); return; }
    res.json(booking);
  } catch (err) {
    logger.error({ err }, "bookings/:id GET failed");
    res.status(500).json({ error: "Failed to load booking." });
  }
});

// POST /api/bookings — create booking manually
router.post("/bookings", requireUser, async (req: Request, res: Response): Promise<void> => {
  const userId = req.session.userId!;
  const body = req.body as Record<string, unknown>;

  const bookingType      = typeof body["bookingType"]      === "string" ? body["bookingType"]      : null;
  const bookingReference = typeof body["bookingReference"] === "string" ? body["bookingReference"] : null;
  const destination      = typeof body["destination"]      === "string" ? body["destination"]      : null;

  if (!bookingType || !bookingReference || !destination) {
    res.status(400).json({ error: "bookingType, bookingReference, and destination are required." });
    return;
  }
  try {
    const [booking] = await db.insert(bookingsTable).values({
      userId,
      bookingType,
      provider:         typeof body["provider"]         === "string" ? body["provider"]         : "manual",
      bookingReference,
      origin:           typeof body["origin"]           === "string" ? body["origin"]           : null,
      destination,
      departureDate:    typeof body["departureDate"]    === "string" ? body["departureDate"]    : null,
      returnDate:       typeof body["returnDate"]       === "string" ? body["returnDate"]       : null,
      amount:           body["amount"] != null ? String(body["amount"]) : null,
      currency:         typeof body["currency"]         === "string" ? body["currency"]         : "USD",
      status:           typeof body["status"]           === "string" ? body["status"]           : "confirmed",
      passengerCount:   typeof body["passengerCount"]   === "number" ? body["passengerCount"]   : 1,
      cabinClass:       typeof body["cabinClass"]       === "string" ? body["cabinClass"]       : null,
      hotelName:        typeof body["hotelName"]        === "string" ? body["hotelName"]        : null,
      nights:           typeof body["nights"]           === "number" ? body["nights"]           : null,
      metadata:         typeof body["metadata"]         === "string" ? body["metadata"]         : null,
    }).returning();
    res.json(booking);
  } catch (err) {
    logger.error({ err }, "bookings POST failed");
    res.status(500).json({ error: "Failed to create booking." });
  }
});

// PATCH /api/bookings/:id/cancel — cancel a booking
router.patch("/bookings/:id/cancel", requireUser, async (req: Request, res: Response): Promise<void> => {
  const userId = req.session.userId!;
  const id = Number(req.params["id"]);
  if (!id || isNaN(id)) { res.status(400).json({ error: "Invalid ID." }); return; }
  try {
    const [row] = await db.select({ id: bookingsTable.id, status: bookingsTable.status })
      .from(bookingsTable)
      .where(and(eq(bookingsTable.id, id), eq(bookingsTable.userId, userId)))
      .limit(1);
    if (!row) { res.status(404).json({ error: "Booking not found." }); return; }
    if (row.status === "canceled") { res.status(400).json({ error: "Already canceled." }); return; }
    const [updated] = await db.update(bookingsTable)
      .set({ status: "canceled", updatedAt: new Date() })
      .where(eq(bookingsTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    logger.error({ err }, "bookings cancel failed");
    res.status(500).json({ error: "Failed to cancel booking." });
  }
});

// DELETE /api/bookings/:id — remove a booking from history
router.delete("/bookings/:id", requireUser, async (req: Request, res: Response): Promise<void> => {
  const userId = req.session.userId!;
  const id = Number(req.params["id"]);
  if (!id || isNaN(id)) { res.status(400).json({ error: "Invalid ID." }); return; }
  try {
    const [row] = await db.delete(bookingsTable)
      .where(and(eq(bookingsTable.id, id), eq(bookingsTable.userId, userId)))
      .returning();
    if (!row) { res.status(404).json({ error: "Not found." }); return; }
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "bookings DELETE failed");
    res.status(500).json({ error: "Failed to delete booking." });
  }
});

// ── Travelpayouts webhook ─────────────────────────────────────────────────────
// Set your postback URL in Travelpayouts dashboard:
//   https://gozytravel.com/api/webhooks/travelpayouts
//
// Embed user_id in the sub-ID marker so we can match the conversion to a user:
//   https://search.aviasales.com/?marker=PARTNER_ID.USER_ID&...
//
// Travelpayouts sends: marker, click_id, gate_id, flight_id, price, currency, depart_date, etc.
router.post("/webhooks/travelpayouts", async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Record<string, unknown>;

    // Extract user_id from sub-ID part of marker (e.g. "123456.789" → userId 789)
    const marker = String(body["marker"] ?? "");
    const parts  = marker.split(".");
    const userId = parts.length > 1 ? Number(parts[parts.length - 1]) : null;

    if (!userId || isNaN(userId)) {
      // Acknowledge but skip — no user to associate with
      res.json({ ok: true, message: "Received — no user match." });
      return;
    }

    const bookingRef  = String(body["click_id"] ?? body["flight_id"] ?? body["reference"] ?? "");
    const destination = String(body["destination"] ?? body["dest"] ?? body["to"] ?? "");
    const origin      = body["origin"] ? String(body["origin"]) : (body["from"] ? String(body["from"]) : null);
    const amount      = body["price"] != null ? String(body["price"]) : null;
    const currency    = String(body["currency"] ?? "USD");
    const departDate  = body["depart_date"] ? String(body["depart_date"]) : null;
    const returnDate  = body["return_date"] ? String(body["return_date"]) : null;
    const bType       = body["type"] === "hotel" ? "hotel" : "flight";
    const hotelName   = body["hotel_name"] ? String(body["hotel_name"]) : null;
    const nights      = body["nights"] ? Number(body["nights"]) : null;

    if (!bookingRef || !destination) {
      res.json({ ok: true, message: "Insufficient data in postback." });
      return;
    }

    await db.insert(bookingsTable).values({
      userId,
      bookingType:      bType,
      provider:         "travelpayouts",
      bookingReference: bookingRef,
      origin,
      destination,
      departureDate:    departDate,
      returnDate:       returnDate,
      amount,
      currency,
      status:           "confirmed",
      hotelName,
      nights:           nights && !isNaN(nights) ? nights : null,
      metadata:         JSON.stringify(body),
    });

    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "travelpayouts webhook failed");
    res.status(500).json({ error: "Webhook processing failed." });
  }
});

export default router;
