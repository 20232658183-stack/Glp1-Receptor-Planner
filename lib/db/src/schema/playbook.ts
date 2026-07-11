import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const playbookDaysTable = pgTable("playbook_days", {
  id: serial("id").primaryKey(),
  dayNumber: integer("day_number").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  description: text("description").notNull(),
  tools: text("tools").array().notNull(),
  steps: text("steps").array().notNull(),
  keyConcept: text("key_concept").notNull(),
  highlightedCompound: text("highlighted_compound"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPlaybookDaySchema = createInsertSchema(playbookDaysTable).omit({ id: true, createdAt: true });
export type InsertPlaybookDay = z.infer<typeof insertPlaybookDaySchema>;
export type PlaybookDay = typeof playbookDaysTable.$inferSelect;
