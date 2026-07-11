import { pgTable, serial, text, real, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mechanismEnum = pgEnum("mechanism", [
  "receptor_agonist",
  "dpp4_inhibitor",
  "both",
  "unknown",
]);

export const evidenceLevelEnum = pgEnum("evidence_level", [
  "strong",
  "moderate",
  "emerging",
  "theoretical",
]);

export const compoundsTable = pgTable("compounds", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  smiles: text("smiles").notNull(),
  pubchemCid: integer("pubchem_cid"),
  molecularWeight: real("molecular_weight").notNull(),
  formula: text("formula").notNull(),
  sourcePlant: text("source_plant").notNull(),
  mechanism: mechanismEnum("mechanism").notNull().default("unknown"),
  glp1Score: real("glp1_score").notNull().default(0),
  hba1cReduction: real("hba1c_reduction"),
  weightLossPct: real("weight_loss_pct"),
  oralBioavailability: text("oral_bioavailability"),
  dpp4Inhibition: boolean("dpp4_inhibition").notNull().default(false),
  keyBenefit: text("key_benefit").notNull(),
  evidenceLevel: evidenceLevelEnum("evidence_level").notNull().default("emerging"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCompoundSchema = createInsertSchema(compoundsTable).omit({ id: true, createdAt: true });
export type InsertCompound = z.infer<typeof insertCompoundSchema>;
export type Compound = typeof compoundsTable.$inferSelect;
