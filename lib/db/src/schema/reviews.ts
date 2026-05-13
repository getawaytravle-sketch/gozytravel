import { pgTable, text, integer, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reviewsTable = pgTable("reviews", {
  id:        text("id").primaryKey(),
  type:      varchar("type", { length: 15 }).notNull(),        // 'hotel' | 'destination'
  targetId:  text("target_id").notNull(),
  userName:  text("user_name").notNull(),
  email:     text("email").notNull(),
  rating:    integer("rating").notNull(),                       // 1–5
  title:     text("title").notNull(),
  body:      text("body").notNull(),                            // review text content
  locale:    varchar("locale", { length: 5 }).notNull().default("en"),
  helpful:   integer("helpful").notNull().default(0),
  status:    varchar("status", { length: 10 }).notNull().default("pending"), // pending|approved|rejected
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReviewSchema = createInsertSchema(reviewsTable).omit({
  helpful: true,
  status: true,
  createdAt: true,
});

export const selectReviewSchema = createSelectSchema(reviewsTable);

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = z.infer<typeof selectReviewSchema>;
