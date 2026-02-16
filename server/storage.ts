import { articles, type Article, type InsertArticle } from "@shared/schema";
import { db } from "./db";
import { desc, eq, ilike, and, or, sql } from "drizzle-orm";

export interface IStorage {
  getArticles(): Promise<Article[]>;
  getArticle(id: number): Promise<Article | undefined>;
  getArticleByExternalId(externalId: string): Promise<Article | undefined>;
  findSimilarByTitle(title: string): Promise<Article | undefined>;
  getArticlesByRegion(region: string): Promise<Article[]>;
  getArticlesByCategory(category: string): Promise<Article[]>;
  getBreakingArticles(): Promise<Article[]>;
  createArticle(article: InsertArticle): Promise<Article>;
  deleteAllArticles(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getArticles(): Promise<Article[]> {
    return db.select().from(articles).orderBy(desc(articles.publishedAt));
  }

  async getArticle(id: number): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    return article;
  }

  async getArticlesByRegion(region: string): Promise<Article[]> {
    return db.select().from(articles).where(eq(articles.region, region)).orderBy(desc(articles.publishedAt));
  }

  async getArticlesByCategory(category: string): Promise<Article[]> {
    return db.select().from(articles).where(eq(articles.category, category)).orderBy(desc(articles.publishedAt));
  }

  async getBreakingArticles(): Promise<Article[]> {
    return db.select().from(articles).where(eq(articles.isBreaking, true)).orderBy(desc(articles.publishedAt));
  }

  async getArticleByExternalId(externalId: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.externalId, externalId));
    return article;
  }

  async findSimilarByTitle(title: string): Promise<Article | undefined> {
    const normalized = title.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
    const words = normalized.split(/\s+/).filter(w => w.length > 3).slice(0, 6);
    if (words.length < 3) return undefined;
    const searchPattern = `%${words.join("%")}%`;
    const [match] = await db.select().from(articles)
      .where(sql`lower(${articles.title}) LIKE ${searchPattern}`)
      .limit(1);
    return match;
  }

  async createArticle(article: InsertArticle): Promise<Article> {
    const [created] = await db.insert(articles).values(article).returning();
    return created;
  }

  async deleteAllArticles(): Promise<void> {
    await db.delete(articles);
  }
}

export const storage = new DatabaseStorage();
