import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const bookingsTable = pgTable("bookings", {
  id:               serial("id").primaryKey(),
  userId:           integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  bookingType:      text("booking_type").notNull(),          // 'flight' | 'hotel' | 'package'
  provider:         text("provider").notNull().default("manual"), // 'travelpayouts' | 'manual' | 'other'
  bookingReference: text("booking_reference").notNull(),
  origin:           text("origin"),
  destination:      text("destination").notNull(),
  departureDate:    text("departure_date"),                   // YYYY-MM-DD
  returnDate:       text("return_date"),                      // YYYY-MM-DD
  amount:           text("amount"),                           // stored as string decimal
  currency:         text("currency").notNull().default("USD"),
  status:           text("status").notNull().default("confirmed"), // confirmed|pending|canceled|completed
  passengerCount:   integer("passenger_count").default(1),
  cabinClass:       text("cabin_class"),
  hotelName:        text("hotel_name"),
  nights:           integer("nights"),
  metadata:         text("metadata"),                         // JSON string for provider-specific data
  createdAt:        timestamp("created_at").notNull().defaultNow(),
  updatedAt:        timestamp("updated_at").notNull().defaultNow(),
});
