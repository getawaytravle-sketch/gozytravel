import { Router, type IRouter, type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const router: IRouter = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const REVIEWS_FILE = path.join(DATA_DIR, "reviews.json");

interface Review {
  id: string;
  type: "hotel" | "destination";
  targetId: string;
  userName: string;
  email: string;
  rating: number;
  title: string;
  text: string;
  locale: string;
  helpful: number;
  status: "approved" | "pending" | "rejected";
  createdAt: string;
}

function readReviews(): Review[] {
  try {
    if (!fs.existsSync(REVIEWS_FILE)) return [];
    return JSON.parse(fs.readFileSync(REVIEWS_FILE, "utf8")) as Review[];
  } catch {
    return [];
  }
}

function writeReviews(data: Review[]): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(data, null, 2));
}

// ── Rate limiting for submissions ─────────────────────────────────────────────
const submitAttempts = new Map<string, { count: number; resetAt: number }>();

function canSubmit(ip: string): boolean {
  const now = Date.now();
  const entry = submitAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    submitAttempts.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }
  entry.count++;
  return entry.count <= 3;
}

// ── GET /api/reviews ──────────────────────────────────────────────────────────
router.get("/reviews", (req: Request, res: Response): void => {
  const { type, targetId, limit: rawLimit } = req.query as {
    type?: string;
    targetId?: string;
    limit?: string;
  };

  let reviews = readReviews().filter(r => r.status === "approved");

  if (type) reviews = reviews.filter(r => r.type === type);
  if (targetId) reviews = reviews.filter(r => r.targetId === targetId);

  const limit = Math.min(parseInt(rawLimit ?? "20", 10) || 20, 50);
  const sorted = [...reviews].sort((a, b) => b.helpful - a.helpful).slice(0, limit);

  // Strip email from public response
  res.json(sorted.map(({ email: _email, ...r }) => r));
});

// ── GET /api/reviews/summary ──────────────────────────────────────────────────
router.get("/reviews/summary", (req: Request, res: Response): void => {
  const { type, targetId } = req.query as { type?: string; targetId?: string };
  let reviews = readReviews().filter(r => r.status === "approved");
  if (type) reviews = reviews.filter(r => r.type === type);
  if (targetId) reviews = reviews.filter(r => r.targetId === targetId);

  if (reviews.length === 0) {
    res.json({ count: 0, average: 0, distribution: {} });
    return;
  }

  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  for (const r of reviews) {
    sum += r.rating;
    const key = Math.round(r.rating) as 1 | 2 | 3 | 4 | 5;
    if (key >= 1 && key <= 5) distribution[key] = (distribution[key] ?? 0) + 1;
  }

  res.json({
    count: reviews.length,
    average: Math.round((sum / reviews.length) * 10) / 10,
    distribution,
  });
});

// ── POST /api/reviews ─────────────────────────────────────────────────────────
router.post("/reviews", (req: Request, res: Response): void => {
  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown";

  if (!canSubmit(ip)) {
    res.status(429).json({ error: "Too many submissions. Try again later." });
    return;
  }

  const { type, targetId, userName, email, rating, title, text, locale } =
    req.body as Partial<Review>;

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

  const review: Review = {
    id: randomUUID(),
    type,
    targetId: targetId.trim().toLowerCase(),
    userName: userName.trim().slice(0, 80),
    email: email.trim().toLowerCase().slice(0, 200),
    rating: Math.round(rating),
    title: title.trim().slice(0, 120),
    text: text.trim().slice(0, 2000),
    locale: (locale ?? "en").slice(0, 5),
    helpful: 0,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  const reviews = readReviews();
  reviews.push(review);
  writeReviews(reviews);

  res.status(201).json({ ok: true, message: "Review submitted and awaiting moderation." });
});

// ── POST /api/reviews/:id/helpful ─────────────────────────────────────────────
router.post("/reviews/:id/helpful", (req: Request, res: Response): void => {
  const { id } = req.params as { id: string };
  const reviews = readReviews();
  const idx = reviews.findIndex(r => r.id === id && r.status === "approved");
  if (idx === -1) { res.status(404).json({ error: "Review not found." }); return; }
  reviews[idx]!.helpful += 1;
  writeReviews(reviews);
  res.json({ ok: true, helpful: reviews[idx]!.helpful });
});

export default router;
