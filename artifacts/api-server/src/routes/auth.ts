import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import { db } from "@workspace/db";
import {
  usersTable, userLoyaltyTable,
  loginAttemptsTable, auditLogsTable, AUDIT_ACTIONS,
  signupCodesTable,
} from "@workspace/db";
import { eq, and, gt, desc, sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import {
  sendWelcomeEmail, sendVerificationEmail,
  sendPasswordResetEmail, sendOTPEmail,
} from "../lib/email";
import { generateToken, requireUser } from "../lib/userSession";
import { userLoginLimiter, resetUserLoginLimit } from "../lib/rateLimiter";

// ── Helpers ───────────────────────────────────────────────────────────────────

const router = Router();

function getIp(req: Request): string {
  return (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
    ?? req.socket.remoteAddress
    ?? "unknown";
}

function getUa(req: Request): string {
  return (req.headers["user-agent"] as string | undefined) ?? "unknown";
}

function logAudit(opts: {
  userId?:   number;
  email?:    string;
  action:    string;
  ip?:       string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}): void {
  void db.insert(auditLogsTable).values({
    userId:    opts.userId,
    email:     opts.email,
    action:    opts.action,
    ip:        opts.ip,
    userAgent: opts.userAgent,
    metadata:  opts.metadata ? JSON.stringify(opts.metadata) : undefined,
  }).catch(err => logger.error({ err }, "audit-log: insert failed"));
}

// ── General auth rate limiter (all non-login auth routes) ─────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: "Too many attempts. Please try again in 15 minutes." },
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => getIp(req),
  skip: (req) => req.method === "OPTIONS",
});

// ── Login lockout threshold ───────────────────────────────────────────────────
const LOCKOUT_MAX    = 5;
const LOCKOUT_WINDOW = 15 * 60 * 1000; // 15 min

// ── POST /api/auth/signup ─────────────────────────────────────────────────────
router.post("/auth/signup", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, locale } = req.body as {
    name?: string; email?: string; password?: string; locale?: string;
  };

  if (!email || !password) { res.status(400).json({ error: "Email and password are required." }); return; }
  if (password.length < 8) { res.status(400).json({ error: "Password must be at least 8 characters." }); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ error: "Invalid email address." }); return; }

  const ip             = getIp(req);
  const ua             = getUa(req);
  const normalizedEmail = email.toLowerCase();

  try {
    // ── Guard: OTP must be verified before account creation ─────────────────
    const [codeEntry] = await db.select()
      .from(signupCodesTable)
      .where(and(
        eq(signupCodesTable.email, normalizedEmail),
        eq(signupCodesTable.verified, true),
        gt(signupCodesTable.expiry, new Date()),
      ))
      .limit(1);
    if (!codeEntry) {
      res.status(403).json({ error: "Email not verified. Please complete OTP verification first." }); return;
    }

    const existing = await db.select({ id: usersTable.id }).from(usersTable)
      .where(eq(usersTable.email, normalizedEmail)).limit(1);
    if (existing.length > 0) { res.status(409).json({ error: "An account with this email already exists." }); return; }

    const passwordHash = await bcrypt.hash(password, 12);

    const [user] = await db.insert(usersTable).values({
      name:          name?.trim() ?? "",
      email:         normalizedEmail,
      passwordHash,
      role:          "customer",
      locale:        locale ?? codeEntry.locale ?? "ar",
      emailVerified: true, // email was confirmed via OTP before this step
    }).returning({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, locale: usersTable.locale });

    if (!user) { res.status(500).json({ error: "Registration failed." }); return; }

    await db.insert(userLoyaltyTable).values({ userId: user.id }).onConflictDoNothing();

    // Clean up the used OTP row
    void db.delete(signupCodesTable).where(eq(signupCodesTable.email, normalizedEmail));

    // Welcome email — no verify link needed (email already confirmed via OTP)
    void sendWelcomeEmail(user.email, user.name, undefined, user.locale ?? locale);

    logAudit({ userId: user.id, email: user.email, action: AUDIT_ACTIONS.SIGNUP, ip, userAgent: ua });

    req.session.regenerate((err) => {
      if (err) { res.status(500).json({ error: "Session error." }); return; }
      req.session.userId   = user!.id;
      req.session.userRole = user!.role;
      req.session.email    = user!.email;
      res.status(201).json({
        ok: true,
        user: { id: user!.id, name: user!.name, email: user!.email, role: user!.role, emailVerified: true },
      });
    });
  } catch (err) {
    logger.error({ err }, "auth/signup: failed");
    res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post("/auth/login", userLoginLimiter, async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) { res.status(400).json({ error: "Email and password are required." }); return; }

  const normalizedEmail = email.toLowerCase();
  const ip  = getIp(req);
  const ua  = getUa(req);

  try {
    // ── Per-user lockout: count recent failures for this email ─────────────
    const cutoff = new Date(Date.now() - LOCKOUT_WINDOW);
    const [failRow] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(loginAttemptsTable)
      .where(and(
        eq(loginAttemptsTable.email, normalizedEmail),
        eq(loginAttemptsTable.success, false),
        gt(loginAttemptsTable.createdAt, cutoff),
      ));
    const failCount = failRow?.count ?? 0;

    if (failCount >= LOCKOUT_MAX) {
      logAudit({ email: normalizedEmail, action: AUDIT_ACTIONS.LOGIN_BLOCKED, ip, userAgent: ua, metadata: { failCount } });
      res.status(429).json({ error: "Account temporarily locked due to too many failed login attempts. Please try again in 15 minutes." });
      return;
    }

    // ── Credential check ───────────────────────────────────────────────────
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, normalizedEmail)).limit(1);

    if (!user) {
      void db.insert(loginAttemptsTable).values({ email: normalizedEmail, ip, userAgent: ua, success: false, failReason: "user_not_found" });
      logAudit({ email: normalizedEmail, action: AUDIT_ACTIONS.LOGIN_FAILED, ip, userAgent: ua, metadata: { reason: "user_not_found" } });
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }

    if (user.disabled) {
      logAudit({ userId: user.id, email: normalizedEmail, action: AUDIT_ACTIONS.LOGIN_BLOCKED, ip, userAgent: ua, metadata: { reason: "account_disabled" } });
      res.status(403).json({ error: "Account disabled. Contact support." });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);

    if (!valid) {
      void db.insert(loginAttemptsTable).values({ email: normalizedEmail, userId: user.id, ip, userAgent: ua, success: false, failReason: "wrong_password" });
      logAudit({ userId: user.id, email: normalizedEmail, action: AUDIT_ACTIONS.LOGIN_FAILED, ip, userAgent: ua });
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }

    // ── Success ────────────────────────────────────────────────────────────
    void resetUserLoginLimit(ip);
    void db.insert(loginAttemptsTable).values({ email: normalizedEmail, userId: user.id, ip, userAgent: ua, success: true });
    logAudit({ userId: user.id, email: normalizedEmail, action: AUDIT_ACTIONS.LOGIN_SUCCESS, ip, userAgent: ua });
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
  const userId = req.session.userId;
  const email  = req.session.email;
  const ip     = getIp(req);
  const ua     = getUa(req);
  req.session.destroy(() => {
    if (userId) logAudit({ userId, email, action: AUDIT_ACTIONS.LOGOUT, ip, userAgent: ua });
    res.json({ ok: true });
  });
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

// ── GET /api/auth/login-history ───────────────────────────────────────────────
router.get("/auth/login-history", requireUser, async (req: Request, res: Response): Promise<void> => {
  try {
    const history = await db
      .select({
        id:        loginAttemptsTable.id,
        ip:        loginAttemptsTable.ip,
        userAgent: loginAttemptsTable.userAgent,
        success:   loginAttemptsTable.success,
        createdAt: loginAttemptsTable.createdAt,
      })
      .from(loginAttemptsTable)
      .where(eq(loginAttemptsTable.userId, req.session.userId!))
      .orderBy(desc(loginAttemptsTable.createdAt))
      .limit(20);
    res.json(history);
  } catch (err) {
    logger.error({ err }, "auth/login-history: failed");
    res.status(500).json({ error: "Failed to load login history." });
  }
});

// ── POST /api/auth/forgot-password ───────────────────────────────────────────
router.post("/auth/forgot-password", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body as { email?: string };
  res.json({ ok: true, message: "If this email exists, a reset link has been sent." });
  if (!email) return;
  const ip = getIp(req);
  const ua = getUa(req);
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user || user.disabled) return;
    const token  = generateToken();
    const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes — single-use
    await db.update(usersTable).set({ passwordResetToken: token, passwordResetExpiry: expiry }).where(eq(usersTable.id, user.id));
    void sendPasswordResetEmail(user.email, user.name, token, user.locale);
    logAudit({ userId: user.id, email: user.email, action: AUDIT_ACTIONS.PASSWORD_RESET_REQUESTED, ip, userAgent: ua });
  } catch (err) { logger.error({ err }, "auth/forgot-password: failed"); }
});

// ── POST /api/auth/reset-password ─────────────────────────────────────────────
router.post("/auth/reset-password", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { token, password } = req.body as { token?: string; password?: string };
  if (!token || !password) { res.status(400).json({ error: "Token and password are required." }); return; }
  if (password.length < 8) { res.status(400).json({ error: "Password must be at least 8 characters." }); return; }
  const ip = getIp(req);
  const ua = getUa(req);
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.passwordResetToken, token)).limit(1);
    if (!user || !user.passwordResetExpiry || user.passwordResetExpiry < new Date()) {
      res.status(400).json({ error: "Reset link is invalid or has expired." }); return;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await db.update(usersTable).set({ passwordHash, passwordResetToken: null, passwordResetExpiry: null }).where(eq(usersTable.id, user.id));
    logAudit({ userId: user.id, email: user.email, action: AUDIT_ACTIONS.PASSWORD_RESET_COMPLETED, ip, userAgent: ua });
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
  const ip = getIp(req);
  const ua = getUa(req);
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.emailVerifyToken, token)).limit(1);
    if (!user || !user.emailVerifyExpiry || user.emailVerifyExpiry < new Date()) {
      res.status(400).json({ error: "Verification link is invalid or has expired." }); return;
    }
    await db.update(usersTable).set({ emailVerified: true, emailVerifyToken: null, emailVerifyExpiry: null }).where(eq(usersTable.id, user.id));
    logAudit({ userId: user.id, email: user.email, action: AUDIT_ACTIONS.EMAIL_VERIFIED, ip, userAgent: ua });
    res.json({ ok: true, message: "Email verified successfully!" });
  } catch (err) {
    logger.error({ err }, "auth/verify-email: failed");
    res.status(500).json({ error: "Verification failed." });
  }
});

// ── POST /api/auth/send-signup-code ──────────────────────────────────────────
router.post("/auth/send-signup-code", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { email, locale } = req.body as { email?: string; locale?: string };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Valid email is required." }); return;
  }

  const normalizedEmail = email.toLowerCase();

  try {
    const [existing] = await db.select({ id: usersTable.id })
      .from(usersTable).where(eq(usersTable.email, normalizedEmail)).limit(1);
    if (existing) { res.status(409).json({ error: "An account with this email already exists." }); return; }

    // Cooldown: reject if a code was sent within the last 60 seconds
    const cooldownCutoff = new Date(Date.now() - 60 * 1000);
    const [recent] = await db
      .select({ createdAt: signupCodesTable.createdAt })
      .from(signupCodesTable)
      .where(and(
        eq(signupCodesTable.email, normalizedEmail),
        gt(signupCodesTable.createdAt, cooldownCutoff),
        gt(signupCodesTable.expiry, new Date()),
      ))
      .limit(1);
    if (recent) {
      res.status(429).json({ error: "A code was recently sent. Please wait 60 seconds before requesting another." }); return;
    }

    // Delete any old unverified codes for this email
    await db.delete(signupCodesTable).where(eq(signupCodesTable.email, normalizedEmail));

    const rawCode    = String(Math.floor(100000 + Math.random() * 900000));
    const hashedCode = crypto.createHash("sha256").update(rawCode).digest("hex");
    const expiry     = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await db.insert(signupCodesTable).values({ email: normalizedEmail, hashedCode, expiry, locale });

    void sendOTPEmail(normalizedEmail, rawCode, locale);

    res.json({ ok: true, message: "Verification code sent to your email." });
  } catch (err) {
    logger.error({ err }, "auth/send-signup-code: failed");
    res.status(500).json({ error: "Failed to send verification code. Please try again." });
  }
});

// ── POST /api/auth/verify-signup-code ─────────────────────────────────────────
router.post("/auth/verify-signup-code", authLimiter, async (req: Request, res: Response): Promise<void> => {
  const { email, code } = req.body as { email?: string; code?: string };
  if (!email || !code) { res.status(400).json({ error: "Email and code are required." }); return; }

  const normalizedEmail = email.toLowerCase();

  try {
    const [entry] = await db
      .select()
      .from(signupCodesTable)
      .where(and(
        eq(signupCodesTable.email, normalizedEmail),
        gt(signupCodesTable.expiry, new Date()),
      ))
      .orderBy(desc(signupCodesTable.createdAt))
      .limit(1);

    if (!entry) {
      res.status(400).json({ error: "Verification code has expired. Please request a new one." }); return;
    }

    const newAttempts = entry.attempts + 1;

    if (newAttempts > 5) {
      await db.delete(signupCodesTable).where(eq(signupCodesTable.id, entry.id));
      res.status(429).json({ error: "Too many incorrect attempts. Please request a new code." }); return;
    }

    const hashedInput = crypto.createHash("sha256").update(code.trim()).digest("hex");

    if (hashedInput !== entry.hashedCode) {
      await db.update(signupCodesTable)
        .set({ attempts: newAttempts })
        .where(eq(signupCodesTable.id, entry.id));
      res.status(400).json({ error: `Invalid code. ${5 - newAttempts} attempt(s) remaining.` }); return;
    }

    await db.update(signupCodesTable)
      .set({ verified: true })
      .where(eq(signupCodesTable.id, entry.id));

    res.json({ ok: true, message: "Email verified successfully." });
  } catch (err) {
    logger.error({ err }, "auth/verify-signup-code: failed");
    res.status(500).json({ error: "Verification failed. Please try again." });
  }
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
    void sendVerificationEmail(user.email, user.name, token, user.locale);
    res.json({ ok: true, message: "Verification email sent." });
  } catch (err) {
    logger.error({ err }, "auth/resend-verification: failed");
    res.status(500).json({ error: "Failed to resend verification." });
  }
});

export default router;
