import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { analyticsEventsTable } from "@workspace/db";

const router: IRouter = Router();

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
    });
  } catch (err) {
    // Analytics failures must never surface as user-visible errors
    req.log.warn({ err }, "analytics/track: DB insert failed (non-fatal)");
  }

  res.json({ ok: true });
});

export default router;
