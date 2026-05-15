import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const signupCodesTable = pgTable("signup_codes", {
  id:         serial("id").primaryKey(),
  email:      text("email").notNull(),
  hashedCode: text("hashed_code").notNull(),
  expiry:     timestamp("expiry").notNull(),
  attempts:   integer("attempts").notNull().default(0),
  verified:   boolean("verified").notNull().default(false),
  locale:     text("locale"),
  createdAt:  timestamp("created_at").notNull().defaultNow(),
});

export type SignupCode = typeof signupCodesTable.$inferSelect;
