import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import {
  usersTable, userLoyaltyTable, userActivityTable,
  savedSearchesTable, favoriteDestinationsTable,
} from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import { requireUser } from "../lib/userSession";

const router = Router();

// ── GET /api/user/profile ─────────────────────────────────────────────────────
router.get("/user/profile", requireUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const [user] = await db.select({
      id: usersTable.id, name: usersTable.name, email: usersTable.email,
      role: usersTable.role, locale: usersTable.locale, emailVerified: usersTable.emailVerified,
      createdAt: usersTable.createdAt, lastLogin: usersTable.lastLogin,
    }).from(usersTable).where(eq(usersTable.id, req.session.userId!)).limit(1);
    if (!user) { res.status(404).json({ error: "User not found." }); return; }
    res.json(user);
  } catch (err) {
    logger.error({ err }, "user/profile GET: failed");
    res.status(500).json({ error: "Failed to load profile." });
  }
});

// ── PATCH /api/user/profile ───────────────────────────────────────────────────
router.patch("/user/profile", requireUser, async (req: Request, res: Response): Promise<void> => {
  const { name, locale } = req.body as { name?: string; locale?: string };
  try {
    const [updated] = await db.update(usersTable)
      .set({ ...(name !== undefined ? { name: name.trim() } : {}), ...(locale ? { locale } : {}), updatedAt: new Date() })
      .where(eq(usersTable.id, req.session.userId!))
      .returning({ id: usersTable.id, name: usersTable.name, email: usersTable.email, locale: usersTable.locale });
    res.json(updated);
  } catch (err) {
    logger.error({ err }, "user/profile PATCH: failed");
    res.status(500).json({ error: "Failed to update profile." });
  }
});

// ── PATCH /api/user/security (change password) ────────────────────────────────
router.patch("/user/security", requireUser, async (req: Request, res: Response): Promise<void> => {
  const { currentPassword, newPassword } = req.body as { currentPassword?: string; newPassword?: string };
  if (!currentPassword || !newPassword) { res.status(400).json({ error: "Both passwords are required." }); return; }
  if (newPassword.length < 8) { res.status(400).json({ error: "New password must be at least 8 characters." }); return; }
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId!)).limit(1);
    if (!user) { res.status(404).json({ error: "User not found." }); return; }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) { res.status(401).json({ error: "Current password is incorrect." }); return; }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await db.update(usersTable).set({ passwordHash, updatedAt: new Date() }).where(eq(usersTable.id, user.id));
    res.json({ ok: true, message: "Password updated successfully." });
  } catch (err) {
    logger.error({ err }, "user/security PATCH: failed");
    res.status(500).json({ error: "Failed to update password." });
  }
});

// ── GET /api/user/saved-searches ─────────────────────────────────────────────
router.get("/user/saved-searches", requireUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db.select().from(savedSearchesTable)
      .where(eq(savedSearchesTable.userId, req.session.userId!))
      .orderBy(desc(savedSearchesTable.createdAt));
    res.json(rows);
  } catch (err) {
    logger.error({ err }, "user/saved-searches GET: failed");
    res.status(500).json({ error: "Failed to load saved searches." });
  }
});

// ── POST /api/user/saved-searches ─────────────────────────────────────────────
router.post("/user/saved-searches", requireUser, async (req: Request, res: Response): Promise<void> => {
  const { type, params, label } = req.body as { type?: string; params?: object; label?: string };
  if (!type || !params) { res.status(400).json({ error: "type and params are required." }); return; }
  try {
    const [row] = await db.insert(savedSearchesTable)
      .values({ userId: req.session.userId!, type, params, label: label ?? "" })
      .returning();
    // Increment searches count in loyalty (non-fatal, fire-and-forget)
    void db.update(userLoyaltyTable)
      .set({ searchesCount: sql`${userLoyaltyTable.searchesCount} + 1`, activityScore: sql`${userLoyaltyTable.activityScore} + 5`, updatedAt: new Date() })
      .where(eq(userLoyaltyTable.userId, req.session.userId!))
      .catch(() => {/* non-fatal */});
    res.status(201).json(row);
  } catch (err) {
    logger.error({ err }, "user/saved-searches POST: failed");
    res.status(500).json({ error: "Failed to save search." });
  }
});

// ── DELETE /api/user/saved-searches/:id ──────────────────────────────────────
router.delete("/user/saved-searches/:id", requireUser, async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params["id"]);
  if (!id) { res.status(400).json({ error: "Invalid ID." }); return; }
  try {
    await db.delete(savedSearchesTable)
      .where(and(eq(savedSearchesTable.id, id), eq(savedSearchesTable.userId, req.session.userId!)));
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "user/saved-searches DELETE: failed");
    res.status(500).json({ error: "Failed to delete saved search." });
  }
});

// ── GET /api/user/favorites ───────────────────────────────────────────────────
router.get("/user/favorites", requireUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db.select().from(favoriteDestinationsTable)
      .where(eq(favoriteDestinationsTable.userId, req.session.userId!))
      .orderBy(desc(favoriteDestinationsTable.createdAt));
    res.json(rows);
  } catch (err) {
    logger.error({ err }, "user/favorites GET: failed");
    res.status(500).json({ error: "Failed to load favorites." });
  }
});

// ── POST /api/user/favorites ──────────────────────────────────────────────────
router.post("/user/favorites", requireUser, async (req: Request, res: Response): Promise<void> => {
  const { destinationSlug } = req.body as { destinationSlug?: string };
  if (!destinationSlug) { res.status(400).json({ error: "destinationSlug required." }); return; }
  try {
    const [row] = await db.insert(favoriteDestinationsTable)
      .values({ userId: req.session.userId!, destinationSlug })
      .onConflictDoNothing()
      .returning();
    res.status(201).json(row ?? { ok: true });
  } catch (err) {
    logger.error({ err }, "user/favorites POST: failed");
    res.status(500).json({ error: "Failed to add favorite." });
  }
});

// ── DELETE /api/user/favorites/:slug ─────────────────────────────────────────
router.delete("/user/favorites/:slug", requireUser, async (req: Request, res: Response): Promise<void> => {
  const slug = String(req.params["slug"] ?? "");
  try {
    await db.delete(favoriteDestinationsTable)
      .where(and(eq(favoriteDestinationsTable.destinationSlug, slug!), eq(favoriteDestinationsTable.userId, req.session.userId!)));
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "user/favorites DELETE: failed");
    res.status(500).json({ error: "Failed to remove favorite." });
  }
});

// ── GET /api/user/loyalty ─────────────────────────────────────────────────────
router.get("/user/loyalty", requireUser, async (req: Request, res: Response): Promise<void> => {
  try {
    let [loyalty] = await db.select().from(userLoyaltyTable).where(eq(userLoyaltyTable.userId, req.session.userId!)).limit(1);
    if (!loyalty) {
      const [inserted] = await db.insert(userLoyaltyTable).values({ userId: req.session.userId! }).onConflictDoNothing().returning();
      loyalty = inserted!;
    }
    // Calculate tier based on activity score
    const score = loyalty?.activityScore ?? 0;
    const tier  = score >= 1000 ? "platinum" : score >= 500 ? "gold" : score >= 200 ? "silver" : "bronze";
    res.json({ ...loyalty, tier });
  } catch (err) {
    logger.error({ err }, "user/loyalty GET: failed");
    res.status(500).json({ error: "Failed to load loyalty data." });
  }
});

// ── GET /api/user/activity ────────────────────────────────────────────────────
router.get("/user/activity", requireUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db.select().from(userActivityTable)
      .where(eq(userActivityTable.userId, req.session.userId!))
      .orderBy(desc(userActivityTable.createdAt))
      .limit(50);
    res.json(rows);
  } catch (err) {
    logger.error({ err }, "user/activity GET: failed");
    res.status(500).json({ error: "Failed to load activity." });
  }
});

export default router;
