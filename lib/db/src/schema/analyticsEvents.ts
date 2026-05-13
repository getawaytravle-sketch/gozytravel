import { pgTable, serial, text, varchar, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const analyticsEventsTable = pgTable(
  "analytics_events",
  {
    id:         serial("id").primaryKey(),
    path:       text("path").notNull(),
    locale:     varchar("locale", { length: 10 }).notNull().default("unknown"),
    device:     varchar("device", { length: 20 }).notNull().default("unknown"),
    referrer:   text("referrer").notNull().default("direct"),
    ipHash:     varchar("ip_hash", { length: 64 }),    // sha256 of IP — privacy-safe
    occurredAt: timestamp("occurred_at").notNull().defaultNow(),
  },
  (t) => [
    index("analytics_events_occurred_at_idx").on(t.occurredAt),
    index("analytics_events_path_idx").on(t.path),
  ],
);

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEventsTable).omit({
  id: true,
  occurredAt: true,
});

export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
