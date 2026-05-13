import express, { type Express } from "express";
import cors from "cors";
import session from "express-session";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { apiLimiter } from "./lib/rateLimiter";

const SESSION_SECRET = process.env["SESSION_SECRET"] ?? "REDACTED";
const IS_PROD = process.env["NODE_ENV"] === "production";

const app: Express = express();

if (IS_PROD) {
  app.set("trust proxy", 1);
}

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

app.use(
  cors({
    origin: ["http://localhost:3000", "https://gozy.travel"],
    credentials: true,
  }),
);

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    name: "gozy_admin_sid",
    cookie: {
      httpOnly: true,
      secure: IS_PROD,
      sameSite: "strict",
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
