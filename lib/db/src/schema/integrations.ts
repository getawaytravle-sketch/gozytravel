import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const integrationsTable = pgTable("integrations", {
  id:             serial("id").primaryKey(),
  name:           text("name").notNull(),
  type:           text("type").notNull(),
  category:       text("category").notNull().default("custom"),
  description:    text("description"),
  icon:           text("icon").default("🔌"),
  apiKey:         text("api_key"),
  apiSecret:      text("api_secret"),
  baseUrl:        text("base_url"),
  extraConfig:    text("extra_config"),
  status:         text("status").notNull().default("unknown"),
  enabled:        boolean("enabled").notNull().default(true),
  lastTestedAt:   timestamp("last_tested_at"),
  lastTestResult: text("last_test_result"),
  createdAt:      timestamp("created_at").notNull().defaultNow(),
  updatedAt:      timestamp("updated_at").notNull().defaultNow(),
});
