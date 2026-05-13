import {
  pgTable, text, integer, boolean, timestamp, varchar,
  numeric, jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const hotelsTable = pgTable("hotels", {
  id:                text("id").primaryKey(),
  slug:              text("slug").notNull().unique(),
  destinationId:     text("destination_id"),           // nullable FK → destinations.id
  name:              text("name").notNull(),
  nameAr:            text("name_ar").notNull().default(""),
  location:          text("location").notNull().default(""),
  city:              text("city").notNull().default(""),
  country:           text("country").notNull().default(""),
  stars:             integer("stars").notNull().default(3),
  rating:            numeric("rating", { precision: 3, scale: 1 }).notNull().default("0"),
  reviewCount:       integer("review_count").notNull().default(0),
  price:             integer("price").notNull().default(0),
  currency:          varchar("currency", { length: 3 }).notNull().default("USD"),
  image:             text("image").notNull().default(""),
  images:            jsonb("images").notNull().default([]),
  amenities:         text("amenities").array().notNull().default([]),
  description:       text("description").notNull().default(""),
  descriptionAr:     text("description_ar").notNull().default(""),
  trending:          boolean("trending").notNull().default(false),
  travelpayoutsUrl:  text("travelpayouts_url"),
  createdAt:         timestamp("created_at").notNull().defaultNow(),
});

export const insertHotelSchema = createInsertSchema(hotelsTable).omit({
  createdAt: true,
});

export const selectHotelSchema = createSelectSchema(hotelsTable);

export type InsertHotel = z.infer<typeof insertHotelSchema>;
export type Hotel = z.infer<typeof selectHotelSchema>;
