import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const newsletterSubscribersTable = pgTable("newsletter_subscribers", {
  email:        text("email").primaryKey(),
  locale:       varchar("locale", { length: 10 }).notNull().default("en"),
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
});

export const insertNewsletterSubscriberSchema = createInsertSchema(newsletterSubscribersTable).omit({
  subscribedAt: true,
});

export const selectNewsletterSubscriberSchema = createSelectSchema(newsletterSubscribersTable);

export type InsertNewsletterSubscriber = z.infer<typeof insertNewsletterSubscriberSchema>;
export type NewsletterSubscriber = z.infer<typeof selectNewsletterSubscriberSchema>;
