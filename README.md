# GeoWatch - Geopolitical News Dashboard

A real-time geopolitical news monitoring dashboard that aggregates live news from 19+ international RSS sources across different regions and perspectives. Articles are automatically classified by region, category, and impact level, providing balanced, unbiased global coverage.

## Features

- **19+ International News Sources** - Aggregates RSS feeds from BBC, Al Jazeera, France 24, DW News, CGTN, RT, The Hindu, Africa News, The Guardian, Reuters, AP, NHK World, Nikkei Asia, Times of Israel, CNBC, Bloomberg, Financial Times, MarketWatch, and Yahoo Finance
- **Financial & Market Coverage** - Dedicated financial news sources for stock market, crypto, trade, and economic reporting
- **Auto-Classification** - Articles are automatically tagged by region (10 global regions), category (Conflict, Diplomacy, Trade & Economics, etc.), and impact level (Critical, High, Medium, Low)
- **Cross-Source Deduplication** - Prevents duplicate stories from appearing when multiple outlets cover the same event
- **Trending on X** - Extracts trending topics from current headlines and links to live conversations on X (Twitter)
- **Search & Filters** - Search articles by keyword and filter by region, category, or impact level
- **Auto-Refresh** - News automatically refreshes every 30 minutes, with a manual refresh button available
- **Dark/Light Theme** - Toggle between dark and light modes
- **Mobile Responsive** - Fully optimized for phones, tablets, and desktops
- **Optional Currents API** - Add a Currents API key for access to 43,000+ additional news sources

## Tech Stack

- **Frontend**: React + TypeScript, Vite, Tailwind CSS, Shadcn UI
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: Wouter (client-side), Express (server-side)
- **Data Fetching**: TanStack Query (React Query)
- **RSS Parsing**: rss-parser
- **Date Handling**: date-fns

## How It Was Built

This project was built on [Replit](https://replit.com) using an AI-assisted development workflow.

1. **Data Model** - Defined the article schema using Drizzle ORM with fields for title, summary, source, region, category, impact level, and more
2. **News Aggregation** - Built a multi-source RSS feed parser that fetches from 19 international outlets, parses article data, and classifies each article using keyword-based analysis
3. **Deduplication** - Implemented cross-source deduplication using external IDs and fuzzy title matching to prevent the same story appearing multiple times from different outlets
4. **REST API** - Created Express routes for fetching articles (with filtering/search), article details, and triggering manual refreshes
5. **Dashboard UI** - Built an interactive dashboard with stats overview, breaking news alerts, and top stories using React and Shadcn components
6. **Trending Topics** - Extracted named entities and key phrases from article titles to generate trending topic links to X (Twitter)
7. **Mobile Optimization** - Made all layouts responsive with stacked filters, adaptive grids, and a collapsible sidebar

## Project Structure

```
shared/
  schema.ts          - Database schema and types (Drizzle ORM)

server/
  db.ts              - Database connection
  storage.ts         - Data access layer (CRUD operations, deduplication)
  routes.ts          - Express API routes
  news-service.ts    - RSS feed fetching, parsing, and classification
  seed.ts            - Seed data for initial articles

client/src/
  App.tsx            - Main app layout with sidebar and routing
  pages/
    dashboard.tsx    - Main dashboard with stats, breaking news, top stories
    news-feed.tsx    - Full news feed with search and filters
    regions-page.tsx - Browse articles by region
    categories-page.tsx - Browse articles by category
    trending-page.tsx   - Trending on X topics page
  components/
    app-sidebar.tsx  - Navigation sidebar
    article-card.tsx - Article display card (default, compact, featured)
    article-detail.tsx - Full article detail view
    stats-cards.tsx  - Dashboard statistics cards
    news-filters.tsx - Search and filter controls
    trending-x.tsx   - Trending on X widget and full-page view
    region-overview.tsx    - Region breakdown component
    category-breakdown.tsx - Category breakdown component
    theme-toggle.tsx - Dark/light mode toggle
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database

### Setup

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd geowatch
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   # Required
   DATABASE_URL=postgresql://user:password@host:port/database

   # Optional - for additional news sources
   CURRENTS_API_KEY=your_currents_api_key

   # Required - for session security
   SESSION_SECRET=your_session_secret
   ```

4. Push the database schema:
   ```bash
   npm run db:push
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open your browser to `http://localhost:5000`

The app will automatically begin fetching news from all RSS sources on startup. You can also click the "Refresh News" button on the dashboard to manually trigger a fetch.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/articles` | Get all articles (supports `?search=`, `?region=`, `?category=`, `?impact=` query params) |
| GET | `/api/articles/:id` | Get a single article by ID |
| POST | `/api/articles/refresh` | Trigger a manual news refresh |

## News Sources

| Source | Region Focus | Type |
|--------|-------------|------|
| BBC World | Global | General |
| Al Jazeera | Middle East / Global | General |
| France 24 | Europe / Global | General |
| DW News | Europe / Global | General |
| CGTN | East Asia / Global | General |
| RT | Central Asia / Global | General |
| The Hindu | South Asia | General |
| Africa News | Africa | General |
| The Guardian | Europe / Global | General |
| Reuters | Global | Wire Service |
| AP News | Global | Wire Service |
| NHK World | East Asia | General |
| Nikkei Asia | East Asia | General |
| Times of Israel | Middle East | Regional |
| CNBC | North America / Global | Financial |
| Bloomberg | Global | Financial |
| Financial Times | Global | Financial |
| MarketWatch | North America / Global | Financial |
| Yahoo Finance | Global | Financial |

## License

MIT
