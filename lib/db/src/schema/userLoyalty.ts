import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const userLoyaltyTable = pgTable("user_loyalty", {
  id:            serial("id").primaryKey(),
  userId:        integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  tier:          text("tier").notNull().default("bronze"),
  pointsBalance: integer("points_balance").notNull().default(0),
  searchesCount: integer("searches_count").notNull().default(0),
  hotelClicks:   integer("hotel_clicks").notNull().default(0),
  flightClicks:  integer("flight_clicks").notNull().default(0),
  bookingCount:  integer("booking_count").notNull().default(0),
  activityScore: integer("activity_score").notNull().default(0),
  updatedAt:     timestamp("updated_at").notNull().defaultNow(),
});

export type UserLoyalty = typeof userLoyaltyTable.$inferSelect;
