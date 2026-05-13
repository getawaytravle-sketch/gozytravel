import { pgTable, text, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const destinationsTable = pgTable("destinations", {
  id:            text("id").primaryKey(),
  slug:          text("slug").notNull().unique(),
  continent:     text("continent").notNull().default(""),
  image:         text("image").notNull().default(""),
  flightPrice:   integer("flight_price").notNull().default(0),
  currency:      varchar("currency", { length: 3 }).notNull().default("USD"),
  popular:       boolean("popular").notNull().default(false),

  // Bilingual content — Arabic
  nameAr:        text("name_ar").notNull(),
  countryAr:     text("country_ar").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  highlightsAr:  text("highlights_ar").array().notNull().default([]),
  bestTimeAr:    text("best_time_ar").notNull().default(""),
  climateAr:     text("climate_ar").notNull().default(""),

  // Bilingual content — English
  nameEn:        text("name_en").notNull(),
  countryEn:     text("country_en").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  highlightsEn:  text("highlights_en").array().notNull().default([]),
  bestTimeEn:    text("best_time_en").notNull().default(""),
  climateEn:     text("climate_en").notNull().default(""),

  createdAt:     timestamp("created_at").notNull().defaultNow(),
});

export const insertDestinationSchema = createInsertSchema(destinationsTable).omit({
  createdAt: true,
});

export const selectDestinationSchema = createSelectSchema(destinationsTable);

export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type Destination = z.infer<typeof selectDestinationSchema>;
