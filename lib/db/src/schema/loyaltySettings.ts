import { pgTable, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const loyaltySettingsTable = pgTable("loyalty_settings", {
  id:                  serial("id").primaryKey(),
  enabled:             boolean("enabled").notNull().default(true),
  hotelEarnRate:       integer("hotel_earn_rate").notNull().default(10),
  flightEarnRate:      integer("flight_earn_rate").notNull().default(5),
  destinationEarnRate: integer("destination_earn_rate").notNull().default(2),
  welcomeBonus:        integer("welcome_bonus").notNull().default(100),
  redemptionRate:      integer("redemption_rate").notNull().default(100),
  pointsExpiration:    boolean("points_expiration").notNull().default(false),
  expirationDays:      integer("expiration_days").notNull().default(365),
  minRedemption:       integer("min_redemption").notNull().default(500),
  updatedAt:           timestamp("updated_at").notNull().defaultNow(),
});

export type LoyaltySettings = typeof loyaltySettingsTable.$inferSelect;
