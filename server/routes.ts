import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { fetchLatestNews, startPeriodicRefresh } from "./news-service";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  startPeriodicRefresh(30);

  app.get("/api/articles", async (_req, res) => {
    try {
      const articles = await storage.getArticles();
      res.json(articles);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.get("/api/articles/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid article ID" });
      }
      const article = await storage.getArticle(id);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      res.json(article);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  app.post("/api/articles/refresh", async (_req, res) => {
    try {
      const count = await fetchLatestNews();
      res.json({ message: `Fetched ${count} new articles`, count });
    } catch (error) {
      res.status(500).json({ message: "Failed to refresh news" });
    }
  });

  return httpServer;
}
