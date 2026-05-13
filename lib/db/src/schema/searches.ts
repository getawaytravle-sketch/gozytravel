import { pgTable, serial, text, integer, varchar, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Search history — reserved for Travelpayouts analytics and UX personalisation.
// Not currently written to; schema in place for future activation.

export const searchesTable = pgTable("searches", {
  id:            serial("id").primaryKey(),
  type:          varchar("type", { length: 10 }).notNull().default("flight"), // 'flight' | 'hotel'
  origin:        text("origin"),
  destination:   text("destination").notNull(),
  departureDate: date("departure_date"),
  returnDate:    date("return_date"),
  passengers:    integer("passengers").notNull().default(1),
  locale:        varchar("locale", { length: 10 }).notNull().default("en"),
  ipHash:        varchar("ip_hash", { length: 64 }),
  createdAt:     timestamp("created_at").notNull().defaultNow(),
});

export const insertSearchSchema = createInsertSchema(searchesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertSearch = z.infer<typeof insertSearchSchema>;
