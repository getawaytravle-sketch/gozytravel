import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const affiliateClicksTable = pgTable("affiliate_clicks", {
  id:        serial("id").primaryKey(),
  type:      text("type").notNull(),
  entityId:  text("entity_id"),
  userId:    integer("user_id").references(() => usersTable.id, { onDelete: "set null" }),
  locale:    text("locale"),
  ip:        text("ip"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type AffiliateClick = typeof affiliateClicksTable.$inferSelect;
