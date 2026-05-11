import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { createHmac } from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router: IRouter = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SUBSCRIBERS_FILE = path.resolve(__dirname, "../data/subscribers.json");
const MESSAGES_FILE = path.resolve(__dirname, "../data/messages.json");

const SECRET = process.env["SESSION_SECRET"] ?? "REDACTED";
const ADMIN_PASSWORD = process.env["ADMIN_PASSWORD"] ?? "REDACTED";
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function signToken(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): boolean {
  try {
    const dotIdx = token.lastIndexOf(".");
    if (dotIdx === -1) return false;
    const encoded = token.slice(0, dotIdx);
    const sig = token.slice(dotIdx + 1);
    const expected = createHmac("sha256", SECRET).update(encoded).digest("base64url");
    if (sig !== expected) return false;
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString()) as { iat: number; role: string };
    return payload.role === "admin" && Date.now() - payload.iat < TOKEN_TTL_MS;
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers["authorization"] as string | undefined;
  const headerToken = req.headers["x-admin-token"] as string | undefined;
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : headerToken;
  if (!token || !verifyToken(token)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

function readJSON<T>(file: string): T[] {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T[];
  } catch {
    return [];
  }
}

// ── Login ─────────────────────────────────────────────────────────────────────
router.post("/admin/login", (req: Request, res: Response): void => {
  const { password } = req.body as { password?: string };
  if (!password || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }
  const token = signToken({ iat: Date.now(), role: "admin" });
  res.json({ token });
});

// ── Verify token ──────────────────────────────────────────────────────────────
router.get("/admin/verify", requireAdmin, (_req: Request, res: Response): void => {
  res.json({ ok: true });
});

// ── Stats ─────────────────────────────────────────────────────────────────────
router.get("/admin/stats", requireAdmin, (_req: Request, res: Response): void => {
  const subscribers = readJSON<unknown>(SUBSCRIBERS_FILE);
  const messages = readJSON<unknown>(MESSAGES_FILE);
  res.json({
    subscribers: subscribers.length,
    messages: messages.length,
    destinations: 12,
    hotels: 18,
  });
});

// ── Subscribers ───────────────────────────────────────────────────────────────
router.get("/admin/subscribers", requireAdmin, (_req: Request, res: Response): void => {
  const subscribers = readJSON<unknown>(SUBSCRIBERS_FILE);
  res.json([...subscribers].reverse());
});

// ── Contact messages ──────────────────────────────────────────────────────────
router.get("/admin/messages", requireAdmin, (_req: Request, res: Response): void => {
  const messages = readJSON<unknown>(MESSAGES_FILE);
  res.json([...messages].reverse());
});

export default router;
