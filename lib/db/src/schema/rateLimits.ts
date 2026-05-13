import { pgTable, text, integer, bigint, index } from "drizzle-orm/pg-core";

// Sliding window rate limit state (two-window approximation algorithm).
//
// The sliding window count is approximated as:
//   prevHits * max(0, (windowMs - elapsed) / windowMs) + currentHits
//
// This is O(1) storage per key and accurate for uniform traffic distributions —
// the same algorithm Cloudflare, Redis, and most production rate limiters use.
//
// `windowStart` and `resetAt` are stored as Unix epoch milliseconds (bigint)
// so arithmetic is straightforward and timezone-independent.

export const rateLimitsTable = pgTable(
  "rate_limits",
  {
    key:         text("key").primaryKey(),
    currentHits: integer("current_hits").notNull().default(0),
    prevHits:    integer("prev_hits").notNull().default(0),
    windowStart: bigint("window_start", { mode: "number" }).notNull(),
    windowMs:    integer("window_ms").notNull(),
    // Derived / cached: windowStart + windowMs
    resetAt:     bigint("reset_at",     { mode: "number" }).notNull(),
  },
  (t) => [index("rate_limits_reset_at_idx").on(t.resetAt)],
);
