import { pgTable, serial, text, varchar, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const hotelViewsTable = pgTable(
  "hotel_views",
  {
    id:          serial("id").primaryKey(),
    hotelId:     text("hotel_id").notNull(),
    destination: text("destination").notNull().default(""),
    locale:      varchar("locale", { length: 10 }).notNull().default("unknown"),
    ipHash:      varchar("ip_hash", { length: 16 }),  // SHA-256 prefix — privacy-safe
    occurredAt:  timestamp("occurred_at").notNull().defaultNow(),
  },
  (t) => [
    index("hotel_views_hotel_id_idx").on(t.hotelId),
    index("hotel_views_occurred_at_idx").on(t.occurredAt),
  ],
);

export const insertHotelViewSchema = createInsertSchema(hotelViewsTable).omit({
  id: true,
  occurredAt: true,
});

export type InsertHotelView = z.infer<typeof insertHotelViewSchema>;
