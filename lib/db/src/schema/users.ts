import { pgTable, serial, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id:                   serial("id").primaryKey(),
  name:                 text("name").notNull().default(""),
  email:                text("email").notNull().unique(),
  passwordHash:         text("password_hash").notNull(),
  role:                 varchar("role", { length: 20 }).notNull().default("customer"),
  locale:               varchar("locale", { length: 10 }).notNull().default("en"),
  emailVerified:        boolean("email_verified").notNull().default(false),
  emailVerifyToken:     text("email_verify_token"),
  emailVerifyExpiry:    timestamp("email_verify_expiry"),
  passwordResetToken:   text("password_reset_token"),
  passwordResetExpiry:  timestamp("password_reset_expiry"),
  disabled:             boolean("disabled").notNull().default(false),
  lastLogin:            timestamp("last_login"),
  createdAt:            timestamp("created_at").notNull().defaultNow(),
  updatedAt:            timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({
  id: true, createdAt: true, updatedAt: true,
  emailVerifyToken: true, emailVerifyExpiry: true,
  passwordResetToken: true, passwordResetExpiry: true,
  lastLogin: true,
});

export const selectUserSchema = createSelectSchema(usersTable).omit({
  passwordHash: true,
  emailVerifyToken: true, emailVerifyExpiry: true,
  passwordResetToken: true, passwordResetExpiry: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = z.infer<typeof selectUserSchema>;

export const USER_ROLES = ["customer", "moderator", "admin", "super_admin"] as const;
export type UserRole = typeof USER_ROLES[number];
