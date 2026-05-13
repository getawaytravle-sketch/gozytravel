import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contactMessagesTable = pgTable("contact_messages", {
  id:        text("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName:  text("last_name").notNull(),
  email:     text("email").notNull(),
  subject:   text("subject").notNull(),
  message:   text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertContactMessageSchema = createInsertSchema(contactMessagesTable).omit({
  createdAt: true,
});

export const selectContactMessageSchema = createSelectSchema(contactMessagesTable);

export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
export type ContactMessage = z.infer<typeof selectContactMessageSchema>;
