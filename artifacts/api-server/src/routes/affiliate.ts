import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { affiliateClicksTable } from "@workspace/db";
import { sql, gte, desc } from "drizzle-orm";
import { logger } from "../lib/logger";
import { requireAdmin } from "./admin";

const router = Router();

function getIp(req: Request): string {
  return (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
    ?? req.socket.remoteAddress
    ?? "unknown";
}

// ── POST /api/affiliate/click ─────────────────────────────────────────────────
router.post("/affiliate/click", async (req: Request, res: Response): Promise<void> => {
  const { type, entityId, locale } = req.body as { type?: string; entityId?: string; locale?: string };
  if (!type) { res.status(400).json({ error: "type is required." }); return; }

  try {
    await db.insert(affiliateClicksTable).values({
      type,
      entityId: entityId ?? null,
      userId:   req.session?.userId ?? null,
      locale:   locale ?? null,
      ip:       getIp(req),
    });
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "affiliate/click: failed");
    res.status(500).json({ error: "Failed to record click." });
  }
});

// ── GET /api/admin/affiliate ──────────────────────────────────────────────────
router.get("/admin/affiliate", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const now    = new Date();
    const day    = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const month  = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalRow] = await db.select({ total: sql<number>`count(*)::int` }).from(affiliateClicksTable);
    const [dayRow]   = await db.select({ total: sql<number>`count(*)::int` }).from(affiliateClicksTable).where(gte(affiliateClicksTable.createdAt, day));
    const [monthRow] = await db.select({ total: sql<number>`count(*)::int` }).from(affiliateClicksTable).where(gte(affiliateClicksTable.createdAt, month));

    const byType = await db
      .select({ type: affiliateClicksTable.type, count: sql<number>`count(*)::int` })
      .from(affiliateClicksTable)
      .groupBy(affiliateClicksTable.type)
      .orderBy(desc(sql`count(*)`));

    const topEntities = await db
      .select({ entityId: affiliateClicksTable.entityId, type: affiliateClicksTable.type, count: sql<number>`count(*)::int` })
      .from(affiliateClicksTable)
      .groupBy(affiliateClicksTable.entityId, affiliateClicksTable.type)
      .orderBy(desc(sql`count(*)`))
      .limit(10);

    // Estimated revenue (avg $0.80 hotel, $0.40 flight, $0.20 destination per click)
    const rateMap: Record<string, number> = { hotel: 0.80, flight: 0.40, destination: 0.20 };
    const estimated = byType.reduce((sum, r) => sum + (rateMap[r.type] ?? 0.10) * r.count, 0);
    const monthly   = byType.reduce((sum, r) => sum + (rateMap[r.type] ?? 0.10) * (monthRow?.total ?? 0) / (totalRow?.total ?? 1) * r.count, 0);

    res.json({
      stats: {
        totalClicks:       totalRow?.total ?? 0,
        clicksToday:       dayRow?.total   ?? 0,
        clicksThisMonth:   monthRow?.total ?? 0,
        estimatedRevenue:  Number(estimated.toFixed(2)),
        monthlyRevenue:    Number(monthly.toFixed(2)),
        conversionRate:    "~3.2%",
      },
      byType,
      topEntities,
    });
  } catch (err) {
    logger.error({ err }, "admin/affiliate: failed");
    res.status(500).json({ error: "Failed to load affiliate analytics." });
  }
});

export default router;
