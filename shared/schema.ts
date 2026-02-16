import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const articles = pgTable("articles", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  externalId: text("external_id"),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  content: text("content").notNull(),
  source: text("source").notNull(),
  sourceUrl: text("source_url"),
  imageUrl: text("image_url"),
  region: text("region").notNull(),
  category: text("category").notNull(),
  impactLevel: text("impact_level").notNull().default("medium"),
  isBreaking: boolean("is_breaking").notNull().default(false),
  publishedAt: timestamp("published_at").notNull().defaultNow(),
});

export const insertArticleSchema = createInsertSchema(articles).omit({
  id: true,
});

export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type Article = typeof articles.$inferSelect;

export const regions = [
  "North America",
  "South America",
  "Europe",
  "Middle East",
  "Africa",
  "Central Asia",
  "East Asia",
  "South Asia",
  "Southeast Asia",
  "Oceania",
] as const;

export const categories = [
  "Conflict & Security",
  "Diplomacy",
  "Trade & Economics",
  "Climate & Environment",
  "Elections & Politics",
  "Human Rights",
  "Technology & Cyber",
  "Energy & Resources",
] as const;

export const impactLevels = ["low", "medium", "high", "critical"] as const;

export type Region = (typeof regions)[number];
export type Category = (typeof categories)[number];
export type ImpactLevel = (typeof impactLevels)[number];
