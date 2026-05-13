import { pgTable, serial, integer, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const userActivityTable = pgTable("user_activity", {
  id:        serial("id").primaryKey(),
  userId:    integer("user_id").references(() => usersTable.id, { onDelete: "cascade" }),
  action:    text("action").notNull(),
  metadata:  jsonb("metadata"),
  ip:        text("ip"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type UserActivity = typeof userActivityTable.$inferSelect;
