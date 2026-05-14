import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import { db } from "@workspace/db";
import {
  usersTable, userLoyaltyTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";
import { sendVerificationEmail, sendPasswordResetEmail } from "../lib/email";
import { generateToken, requireUser } from "../lib/userSession";

// ── In-memory signup verification code store ──────────────────────────────────
// Each entry: { hashedCode, expiry, attempts }
interface SignupCodeEntry { hashedCode: string; expiry: number; attempts: number; verified: boolean; }
const signupCodes = new Map<string, SignupCodeEntry>();

// Cleanup stale entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of signupCodes) { if (v.expiry < now) signupCodes.delete(k); }
}, 10 * 60 * 1000);

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: "Too many attempts. Please try again in 15 minutes." },
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) =>
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
    ?? req.socket.remoteAddress
    ?? "unknown",
  skip: (req) => req.method === "OPTIONS",
});

// ── POST /api/auth/signup ─────────────────────────────────────────────────────
router.post("/auth/signup", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, locale } = req.body as {
    name?: string; email?: string; password?: string; locale?: string;
  };

  if (!email || !password) { res.status(400).json({ error: "Email and password are required." }); return; }
  if (password.length < 8) { res.status(400).json({ error: "Password must be at least 8 characters." }); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ error: "Invalid email address." }); return; }

  try {
    const existing = await db.select({ id: usersTable.id }).from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (existing.length > 0) { res.status(409).json({ error: "An account with this email already exists." }); return; }

    const passwordHash = await bcrypt.hash(password, 12);
    const verifyToken  = generateToken();
    const verifyExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const [user] = await db.insert(usersTable).values({
      name: name?.trim() ?? "",
      email: email.toLowerCase(),
      passwordHash,
      role: "customer",
      locale: locale ?? "en",
      emailVerified: false,
      emailVerifyToken: verifyToken,
      emailVerifyExpiry: verifyExpiry,
    }).returning({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role });

    if (!user) { res.status(500).json({ error: "Registration failed." }); return; }
    await db.insert(userLoyaltyTable).values({ userId: user.id }).onConflictDoNothing();
    void sendVerificationEmail(user.email, user.name, verifyToken);

    req.session.regenerate((err) => {
      if (err) { res.status(500).json({ error: "Session error." }); return; }
      req.session.userId   = user!.id;
      req.session.userRole = user!.role;
      req.session.email    = user!.email;
      res.status(201).json({ ok: true, user: { id: user!.id, name: user!.name, email: user!.email, role: user!.role, emailVerified: false } });
    });
  } catch (err) {
    logger.error({ err }, "auth/signup: failed");
    res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post("/auth/login", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) { res.status(400).json({ error: "Email and password are required." }); return; }

  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) { res.status(401).json({ error: "Invalid credentials." }); return; }
    if (user.disabled) { res.status(403).json({ error: "Account disabled. Contact support." }); return; }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) { res.status(401).json({ error: "Invalid credentials." }); return; }

    await db.update(usersTable).set({ lastLogin: new Date() }).where(eq(usersTable.id, user.id));

    req.session.regenerate((err) => {
      if (err) { res.status(500).json({ error: "Session error." }); return; }
      req.session.userId   = user.id;
      req.session.userRole = user.role;
      req.session.email    = user.email;
      res.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, emailVerified: user.emailVerified, locale: user.locale } });
    });
  } catch (err) {
    logger.error({ err }, "auth/login: failed");
    res.status(500).json({ error: "Login failed. Please try again." });
  }
});

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
router.post("/auth/logout", (req: Request, res: Response): void => {
  req.session.destroy(() => res.json({ ok: true }));
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get("/auth/me", requireUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const [user] = await db.select({
      id: usersTable.id, name: usersTable.name, email: usersTable.email,
      role: usersTable.role, locale: usersTable.locale, emailVerified: usersTable.emailVerified,
      createdAt: usersTable.createdAt, lastLogin: usersTable.lastLogin,
    }).from(usersTable).where(eq(usersTable.id, req.session.userId!)).limit(1);
    if (!user) { res.status(404).json({ error: "User not found." }); return; }
    res.json(user);
  } catch (err) {
    logger.error({ err }, "auth/me: failed");
    res.status(500).json({ error: "Failed to load user." });
  }
});

// ── POST /api/auth/forgot-password ───────────────────────────────────────────
router.post("/auth/forgot-password", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body as { email?: string };
  res.json({ ok: true, message: "If this email exists, a reset link has been sent." });
  if (!email) return;
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user || user.disabled) return;
    const token  = generateToken();
    const expiry = new Date(Date.now() + 60 * 60 * 1000);
    await db.update(usersTable).set({ passwordResetToken: token, passwordResetExpiry: expiry }).where(eq(usersTable.id, user.id));
    void sendPasswordResetEmail(user.email, user.name, token);
  } catch (err) { logger.error({ err }, "auth/forgot-password: failed"); }
});

// ── POST /api/auth/reset-password ─────────────────────────────────────────────
router.post("/auth/reset-password", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { token, password } = req.body as { token?: string; password?: string };
  if (!token || !password) { res.status(400).json({ error: "Token and password are required." }); return; }
  if (password.length < 8) { res.status(400).json({ error: "Password must be at least 8 characters." }); return; }
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.passwordResetToken, token)).limit(1);
    if (!user || !user.passwordResetExpiry || user.passwordResetExpiry < new Date()) {
      res.status(400).json({ error: "Reset link is invalid or has expired." }); return;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await db.update(usersTable).set({ passwordHash, passwordResetToken: null, passwordResetExpiry: null }).where(eq(usersTable.id, user.id));
    res.json({ ok: true, message: "Password updated. Please sign in." });
  } catch (err) {
    logger.error({ err }, "auth/reset-password: failed");
    res.status(500).json({ error: "Failed to reset password." });
  }
});

// ── POST /api/auth/verify-email ───────────────────────────────────────────────
router.post("/auth/verify-email", async (req: Request, res: Response): Promise<void> => {
  const { token } = req.body as { token?: string };
  if (!token) { res.status(400).json({ error: "Token required." }); return; }
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.emailVerifyToken, token)).limit(1);
    if (!user || !user.emailVerifyExpiry || user.emailVerifyExpiry < new Date()) {
      res.status(400).json({ error: "Verification link is invalid or has expired." }); return;
    }
    await db.update(usersTable).set({ emailVerified: true, emailVerifyToken: null, emailVerifyExpiry: null }).where(eq(usersTable.id, user.id));
    res.json({ ok: true, message: "Email verified successfully!" });
  } catch (err) {
    logger.error({ err }, "auth/verify-email: failed");
    res.status(500).json({ error: "Verification failed." });
  }
});

// ── POST /api/auth/send-signup-code ──────────────────────────────────────────
router.post("/auth/send-signup-code", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body as { email?: string };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Valid email is required." }); return;
  }

  const normalizedEmail = email.toLowerCase();

  // Check if email already registered
  const [existing] = await db.select({ id: usersTable.id })
    .from(usersTable).where(eq(usersTable.email, normalizedEmail)).limit(1);
  if (existing) { res.status(409).json({ error: "An account with this email already exists." }); return; }

  // Rate-limit: don't resend if a valid non-expired code exists and was sent < 60s ago
  const existing_entry = signupCodes.get(normalizedEmail);
  if (existing_entry && existing_entry.expiry - Date.now() > 9 * 60 * 1000) {
    res.status(429).json({ error: "A code was recently sent. Please wait before requesting another." }); return;
  }

  const rawCode    = String(Math.floor(100000 + Math.random() * 900000));
  const hashedCode = crypto.createHash("sha256").update(rawCode).digest("hex");
  signupCodes.set(normalizedEmail, { hashedCode, expiry: Date.now() + 10 * 60 * 1000, attempts: 0, verified: false });

  // Fire-and-forget: send the code via email
  void (async () => {
    try {
      const { sendVerificationCode } = await import("../lib/email");
      await sendVerificationCode(normalizedEmail, rawCode);
    } catch (err) {
      logger.error({ err }, "auth/send-signup-code: failed to send email");
    }
  })();

  res.json({ ok: true, message: "Verification code sent to your email." });
});

// ── POST /api/auth/verify-signup-code ─────────────────────────────────────────
router.post("/auth/verify-signup-code", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { email, code } = req.body as { email?: string; code?: string };
  if (!email || !code) { res.status(400).json({ error: "Email and code are required." }); return; }

  const normalizedEmail = email.toLowerCase();
  const entry = signupCodes.get(normalizedEmail);

  if (!entry || entry.expiry < Date.now()) {
    res.status(400).json({ error: "Verification code has expired. Please request a new one." }); return;
  }

  entry.attempts++;
  if (entry.attempts > 5) {
    signupCodes.delete(normalizedEmail);
    res.status(429).json({ error: "Too many incorrect attempts. Please request a new code." }); return;
  }

  const hashedInput = crypto.createHash("sha256").update(code.trim()).digest("hex");
  if (hashedInput !== entry.hashedCode) {
    res.status(400).json({ error: `Invalid code. ${5 - entry.attempts} attempt(s) remaining.` }); return;
  }

  entry.verified = true;
  res.json({ ok: true, message: "Email verified successfully." });
});

// ── POST /api/auth/resend-verification ───────────────────────────────────────
router.post("/auth/resend-verification", requireUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId!)).limit(1);
    if (!user) { res.status(404).json({ error: "User not found." }); return; }
    if (user.emailVerified) { res.json({ ok: true, message: "Email already verified." }); return; }
    const token  = generateToken();
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.update(usersTable).set({ emailVerifyToken: token, emailVerifyExpiry: expiry }).where(eq(usersTable.id, user.id));
    void sendVerificationEmail(user.email, user.name, token);
    res.json({ ok: true, message: "Verification email sent." });
  } catch (err) {
    logger.error({ err }, "auth/resend-verification: failed");
    res.status(500).json({ error: "Failed to resend verification." });
  }
});

export default router;
