import { pgTable, serial, integer, text, boolean, timestamp, index } from "drizzle-orm/pg-core";

export const loginAttemptsTable = pgTable("login_attempts", {
  id:         serial("id").primaryKey(),
  email:      text("email").notNull(),
  userId:     integer("user_id"),
  ip:         text("ip"),
  userAgent:  text("user_agent"),
  success:    boolean("success").notNull().default(false),
  failReason: text("fail_reason"),
  createdAt:  timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("login_attempts_email_idx").on(t.email),
  index("login_attempts_created_at_idx").on(t.createdAt),
]);

export type LoginAttempt = typeof loginAttemptsTable.$inferSelect;
