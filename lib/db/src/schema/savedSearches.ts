import { pgTable, serial, integer, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const savedSearchesTable = pgTable("saved_searches", {
  id:        serial("id").primaryKey(),
  userId:    integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  type:      text("type").notNull(),
  params:    jsonb("params").notNull().default({}),
  label:     text("label").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type SavedSearch = typeof savedSearchesTable.$inferSelect;
