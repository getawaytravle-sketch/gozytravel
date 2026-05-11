import { Router, type IRouter, type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router: IRouter = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANALYTICS_FILE = path.resolve(__dirname, "../data/analytics.json");
const MAX_EVENTS = 50000;

function appendEvent(event: object): void {
  const dir = path.dirname(ANALYTICS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  let arr: object[] = [];
  try { arr = JSON.parse(fs.readFileSync(ANALYTICS_FILE, "utf8")) as object[]; } catch { /* new file */ }
  arr.push(event);
  if (arr.length > MAX_EVENTS) arr = arr.slice(-MAX_EVENTS);
  fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(arr));
}

router.post("/analytics/track", (req: Request, res: Response): void => {
  const { path: p, locale, device, referrer } = req.body as {
    path?: string; locale?: string; device?: string; referrer?: string;
  };
  if (!p || typeof p !== "string") { res.status(400).json({ error: "path required" }); return; }
  if (p.startsWith("/api") || p.startsWith("/admin") || p.startsWith("/_next")) {
    res.json({ ok: true }); return;
  }
  appendEvent({
    path: p.slice(0, 200),
    locale: (locale ?? "unknown").slice(0, 10),
    device: (device ?? "unknown").slice(0, 20),
    referrer: (referrer ?? "direct").slice(0, 200),
    ts: Date.now(),
  });
  res.json({ ok: true });
});

export default router;
