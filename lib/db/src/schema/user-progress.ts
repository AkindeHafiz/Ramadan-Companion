import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const userProgressTable = pgTable("user_progress", {
  userId: text("user_id").primaryKey(),
  data: jsonb("data").$type<Record<string, unknown>>().notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
