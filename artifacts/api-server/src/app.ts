import express, { type Express } from "express";
import cors from "cors";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { apiLimiter } from "./lib/rateLimiter";
import { pool } from "@workspace/db";

const SESSION_SECRET = process.env["SESSION_SECRET"] ?? "dev-fallback-secret-change-in-production";
const IS_PROD = process.env["NODE_ENV"] === "production";

const PgSession = connectPgSimple(session);

const app: Express = express();

// Always trust the Replit proxy (it always terminates TLS — even in dev).
// Without this, express-session won't set Secure cookies because req.secure is false.
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Production: allow only the real domain.
// Development (Replit): also allow *.replit.dev and *.replit.app so the
// cross-site preview iframe can reach the API.
const CORS_ORIGINS: (string | RegExp)[] = [
  "https://gozytravel.com",
  "https://www.gozytravel.com",
];
if (!IS_PROD) {
  CORS_ORIGINS.push(/\.replit\.dev$/, /\.replit\.app$/);
}
app.use(cors({ origin: CORS_ORIGINS, credentials: true }));

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    name: "gozy_sid",
    // PostgreSQL-backed session store — survives server restarts and scales
    // across multiple processes. `createTableIfMissing` auto-provisions the
    // `user_sessions` table on first boot.
    store: new PgSession({
      pool,
      tableName: "user_sessions",
      createTableIfMissing: true,
    }),
    cookie: {
      httpOnly: true,
      // Replit always serves over HTTPS through the proxy; trust proxy:1 makes req.secure=true.
      secure: true,
      // "lax" in production: cookies sent on same-origin requests and top-level
      // navigations (e.g. clicking email links). "none" in dev so the cookie is
      // sent in Replit's cross-site preview iframe.
      sameSite: IS_PROD ? "lax" : "none",
      // Scope cookie to root domain so it works on both gozytravel.com and
      // www.gozytravel.com. Undefined in dev (no custom domain).
      domain: IS_PROD ? ".gozytravel.com" : undefined,
      // 8-hour session lifetime
      maxAge: 8 * 60 * 60 * 1000,
    },
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Global API rate limiter — 120 req/min per IP (persistent, sliding window).
// Specific routes (admin login, contact, newsletter) have their own tighter
// limiters applied directly on those routes.
app.use("/api", apiLimiter);

app.use("/api", router);

export default app;
