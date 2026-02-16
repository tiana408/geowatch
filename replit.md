# GeoWatch - Geopolitical News Dashboard

## Overview
A real-time geopolitical news monitoring dashboard that pulls live news from 14+ international RSS sources across different regions and perspectives. Articles are automatically classified by region, category, and impact level.

## Architecture
- **Frontend**: React + TypeScript with Vite, Wouter routing, TanStack Query, Shadcn UI components
- **Backend**: Express.js REST API with multi-source news aggregation
- **Database**: PostgreSQL with Drizzle ORM
- **News Sources**: 14 international RSS feeds (BBC, Al Jazeera, France 24, DW News, CGTN, RT, The Hindu, Africa News, The Guardian, Reuters, AP, NHK World, Nikkei Asia, Times of Israel) + optional Currents API
- **Styling**: Tailwind CSS with dark/light theme support

## Project Structure
- `shared/schema.ts` - Data models (articles table with externalId for dedup, regions, categories, impact levels)
- `server/db.ts` - Database connection
- `server/storage.ts` - Storage layer with DatabaseStorage class (includes cross-source deduplication via findSimilarByTitle)
- `server/routes.ts` - API routes (GET /api/articles, GET /api/articles/:id, POST /api/articles/refresh)
- `server/news-service.ts` - Multi-source news fetcher with RSS parsing, article classification (region/category/impact), and periodic refresh
- `server/seed.ts` - Seed data with 16 baseline geopolitical news articles
- `client/src/App.tsx` - Main app with sidebar layout and routing
- `client/src/pages/` - Dashboard, NewsFeed, RegionsPage, CategoriesPage
- `client/src/components/` - ArticleCard, ArticleDetail, StatsCards, RegionOverview, CategoryBreakdown, NewsFilters, AppSidebar, ThemeToggle

## Key Features
- Real-time news from 14+ diverse international sources to avoid bias
- Auto-refresh every 30 minutes + manual "Refresh News" button
- Cross-source deduplication (externalId + similar-title matching)
- Keyword-based classification for region, category, and impact level
- Dashboard with stats overview, breaking news alerts, top stories
- Full news feed with search, region/category/impact filters
- Region and category browsing pages
- Article detail view with source attribution
- Dark/light theme toggle
- Sidebar navigation with breaking/critical/threat level counts

## Environment Variables
- `CURRENTS_API_KEY` (optional) - Enables additional news from Currents API (43,000+ sources)

## Recent Changes
- Initial build: Feb 15, 2026
- Multi-source RSS integration: Feb 15, 2026 - Added 14 international RSS feeds for diverse, unbiased coverage with cross-source deduplication
