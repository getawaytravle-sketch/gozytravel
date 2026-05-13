import { pgTable, serial, integer, text, timestamp, unique } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const favoriteDestinationsTable = pgTable("favorite_destinations", {
  id:              serial("id").primaryKey(),
  userId:          integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  destinationSlug: text("destination_slug").notNull(),
  createdAt:       timestamp("created_at").notNull().defaultNow(),
}, (t) => [unique().on(t.userId, t.destinationSlug)]);

export type FavoriteDestination = typeof favoriteDestinationsTable.$inferSelect;
