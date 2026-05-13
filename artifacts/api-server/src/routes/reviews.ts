import { Router, type IRouter, type Request, type Response } from "express";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import { reviewsTable } from "@workspace/db";
import { eq, and, desc, sql, avg, count } from "drizzle-orm";
import { reviewsLimiter } from "../lib/rateLimiter";

const router: IRouter = Router();

// Map DB row (body field) to public API shape (text field) for backward compat
function toPublicReview(r: typeof reviewsTable.$inferSelect, includeEmail = false) {
  const { body, email, ...rest } = r;
  return includeEmail
    ? { ...rest, text: body, email }
    : { ...rest, text: body };
}

// ── GET /api/reviews ──────────────────────────────────────────────────────────
router.get("/reviews", async (req: Request, res: Response): Promise<void> => {
  const { type, targetId, limit: rawLimit } = req.query as {
    type?: string; targetId?: string; limit?: string;
  };

  const limit = Math.min(parseInt(rawLimit ?? "20", 10) || 20, 50);

  try {
    const conditions = [eq(reviewsTable.status, "approved")];
    if (type)     conditions.push(eq(reviewsTable.type, type));
    if (targetId) conditions.push(eq(reviewsTable.targetId, targetId));

    const rows = await db
      .select()
      .from(reviewsTable)
      .where(and(...conditions))
      .orderBy(desc(reviewsTable.helpful))
      .limit(limit);

    res.json(rows.map(r => toPublicReview(r)));
  } catch (err) {
    req.log.error({ err }, "reviews: GET failed");
    res.status(500).json({ error: "Failed to load reviews." });
  }
});

// ── GET /api/reviews/summary ──────────────────────────────────────────────────
router.get("/reviews/summary", async (req: Request, res: Response): Promise<void> => {
  const { type, targetId } = req.query as { type?: string; targetId?: string };

  try {
    const conditions = [eq(reviewsTable.status, "approved")];
    if (type)     conditions.push(eq(reviewsTable.type, type));
    if (targetId) conditions.push(eq(reviewsTable.targetId, targetId));

    const [summary] = await db
      .select({
        count:   count(),
        average: avg(reviewsTable.rating),
      })
      .from(reviewsTable)
      .where(and(...conditions));

    if (!summary || summary.count === 0) {
      res.json({ count: 0, average: 0, distribution: {} });
      return;
    }

    // Distribution breakdown
    const dist = await db
      .select({
        rating: reviewsTable.rating,
        count:  sql<number>`COUNT(*)::int`,
      })
      .from(reviewsTable)
      .where(and(...conditions))
      .groupBy(reviewsTable.rating);

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const d of dist) {
      if (d.rating >= 1 && d.rating <= 5) distribution[d.rating] = d.count;
    }

    res.json({
      count:    summary.count,
      average:  Math.round(Number(summary.average ?? 0) * 10) / 10,
      distribution,
    });
  } catch (err) {
    req.log.error({ err }, "reviews/summary: query failed");
    res.status(500).json({ error: "Failed to load review summary." });
  }
});

// ── POST /api/reviews ─────────────────────────────────────────────────────────
// reviewsLimiter: 3 submissions per hour per IP, persistent.
router.post("/reviews", reviewsLimiter, async (req: Request, res: Response): Promise<void> => {
  const { type, targetId, userName, email, rating, title, text, locale } = req.body as {
    type?: string; targetId?: string; userName?: string; email?: string;
    rating?: number; title?: string; text?: string; locale?: string;
  };

  if (
    !type || !["hotel", "destination"].includes(type) ||
    !targetId || typeof targetId !== "string" ||
    !userName || typeof userName !== "string" || userName.trim().length < 2 ||
    !email || typeof email !== "string" ||
    typeof rating !== "number" || rating < 1 || rating > 5 ||
    !title || typeof title !== "string" || title.trim().length < 3 ||
    !text || typeof text !== "string" || text.trim().length < 10
  ) {
    res.status(400).json({ error: "Invalid review data." });
    return;
  }

  try {
    await db.insert(reviewsTable).values({
      id:       randomUUID(),
      type,
      targetId: targetId.trim().toLowerCase(),
      userName: userName.trim().slice(0, 80),
      email:    email.trim().toLowerCase().slice(0, 200),
      rating:   Math.round(rating),
      title:    title.trim().slice(0, 120),
      body:     text.trim().slice(0, 2000),
      locale:   (locale ?? "en").slice(0, 5),
      helpful:  0,
      status:   "pending",
    });
  } catch (err) {
    req.log.error({ err }, "reviews: POST insert failed");
    res.status(500).json({ error: "Failed to submit review. Please try again." });
    return;
  }

  res.status(201).json({ ok: true, message: "Review submitted and awaiting moderation." });
});

// ── POST /api/reviews/:id/helpful ─────────────────────────────────────────────
router.post("/reviews/:id/helpful", async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };

  try {
    const [updated] = await db
      .update(reviewsTable)
      .set({ helpful: sql`${reviewsTable.helpful} + 1` })
      .where(and(eq(reviewsTable.id, id), eq(reviewsTable.status, "approved")))
      .returning({ helpful: reviewsTable.helpful });

    if (!updated) {
      res.status(404).json({ error: "Review not found." });
      return;
    }

    res.json({ ok: true, helpful: updated.helpful });
  } catch (err) {
    req.log.error({ err, id }, "reviews/helpful: update failed");
    res.status(500).json({ error: "Failed to update review." });
  }
});

export default router;
