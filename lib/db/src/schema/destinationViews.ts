import { pgTable, serial, text, varchar, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const destinationViewsTable = pgTable(
  "destination_views",
  {
    id:         serial("id").primaryKey(),
    slug:       text("slug").notNull(),
    locale:     varchar("locale", { length: 10 }).notNull().default("unknown"),
    ipHash:     varchar("ip_hash", { length: 16 }),  // SHA-256 prefix — privacy-safe
    occurredAt: timestamp("occurred_at").notNull().defaultNow(),
  },
  (t) => [
    index("destination_views_slug_idx").on(t.slug),
    index("destination_views_occurred_at_idx").on(t.occurredAt),
  ],
);

export const insertDestinationViewSchema = createInsertSchema(destinationViewsTable).omit({
  id: true,
  occurredAt: true,
});

export type InsertDestinationView = z.infer<typeof insertDestinationViewSchema>;
