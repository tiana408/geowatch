import { log } from "./index";
import { storage } from "./storage";
import type { InsertArticle } from "@shared/schema";
import { type Region, type Category, type ImpactLevel } from "@shared/schema";
import RSSParser from "rss-parser";

const parser = new RSSParser({
  timeout: 10000,
  headers: {
    "User-Agent": "GeoWatch/1.0",
  },
});

interface RSSFeedSource {
  name: string;
  url: string;
  perspective: string;
  defaultRegion: Region;
}

const rssSources: RSSFeedSource[] = [
  { name: "Reuters - World", url: "https://feeds.reuters.com/Reuters/worldNews", perspective: "Western Wire Service", defaultRegion: "North America" },
  { name: "AP News - World", url: "https://rsshub.app/apnews/topics/world-news", perspective: "Western Wire Service", defaultRegion: "North America" },
  { name: "BBC - World", url: "https://feeds.bbci.co.uk/news/world/rss.xml", perspective: "British Public Media", defaultRegion: "Europe" },
  { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", perspective: "Middle Eastern", defaultRegion: "Middle East" },
  { name: "France 24", url: "https://www.france24.com/en/rss", perspective: "French Public Media", defaultRegion: "Europe" },
  { name: "DW News", url: "https://rss.dw.com/rdf/rss-en-world", perspective: "German Public Media", defaultRegion: "Europe" },
  { name: "NHK World", url: "https://www3.nhk.or.jp/rss/news/cat0.xml", perspective: "Japanese Public Media", defaultRegion: "East Asia" },
  { name: "CGTN", url: "https://www.cgtn.com/subscribe/rss/section/world.xml", perspective: "Chinese State Media", defaultRegion: "East Asia" },
  { name: "RT", url: "https://www.rt.com/rss/news/", perspective: "Russian State Media", defaultRegion: "Europe" },
  { name: "The Hindu", url: "https://www.thehindu.com/news/international/feeder/default.rss", perspective: "Indian Independent", defaultRegion: "South Asia" },
  { name: "Times of Israel", url: "https://www.timesofisrael.com/feed/", perspective: "Israeli", defaultRegion: "Middle East" },
  { name: "Africa News", url: "https://www.africanews.com/feed/", perspective: "Pan-African", defaultRegion: "Africa" },
  { name: "Nikkei Asia", url: "https://asia.nikkei.com/rss", perspective: "Japanese Business", defaultRegion: "East Asia" },
  { name: "The Guardian - World", url: "https://www.theguardian.com/world/rss", perspective: "British Progressive", defaultRegion: "Europe" },
  { name: "CNBC", url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114", perspective: "US Financial", defaultRegion: "North America" },
  { name: "Financial Times", url: "https://www.ft.com/rss/home", perspective: "British Financial", defaultRegion: "Europe" },
  { name: "MarketWatch", url: "https://feeds.marketwatch.com/marketwatch/topstories/", perspective: "US Financial", defaultRegion: "North America" },
  { name: "Bloomberg", url: "https://feeds.bloomberg.com/markets/news.rss", perspective: "US Financial", defaultRegion: "North America" },
  { name: "Yahoo Finance", url: "https://finance.yahoo.com/news/rssindex", perspective: "US Financial", defaultRegion: "North America" },
];

const regionKeywords: Record<Region, string[]> = {
  "North America": ["united states", "u.s.", "america", "canada", "mexico", "washington", "white house", "pentagon", "congress", "biden", "trump", "canadian", "mexican"],
  "South America": ["brazil", "argentina", "colombia", "venezuela", "chile", "peru", "latin america", "south america", "bolivia", "ecuador", "brazilian", "urugua"],
  "Europe": ["europe", "european union", "eu ", "nato", "ukraine", "russia", "britain", "france", "germany", "london", "paris", "berlin", "brussels", "moscow", "kremlin", "uk ", "british", "french", "german", "italian", "spain", "poland", "romania", "greece", "netherlands", "sweden", "norway", "finland", "denmark"],
  "Middle East": ["middle east", "israel", "palestine", "gaza", "iran", "iraq", "saudi", "syria", "yemen", "lebanon", "jerusalem", "tehran", "hezbollah", "hamas", "israeli", "palestinian", "iranian", "arab", "jordan", "dubai", "qatar", "bahrain", "kuwait", "oman"],
  "Africa": ["africa", "nigeria", "south africa", "kenya", "ethiopia", "sudan", "congo", "egypt", "morocco", "tunisia", "algeria", "libya", "somali", "nigerian", "tanzani", "ghana", "ugand", "mozambi", "sahel", "african"],
  "Central Asia": ["central asia", "kazakhstan", "uzbekistan", "afghanistan", "kabul", "tajikistan", "turkmenistan", "kyrgyzstan", "taliban"],
  "East Asia": ["china", "japan", "korea", "beijing", "tokyo", "pyongyang", "taiwan", "xi jinping", "chinese", "japanese", "korean", "hong kong", "mongolian", "seoul"],
  "South Asia": ["india", "pakistan", "bangladesh", "sri lanka", "nepal", "delhi", "mumbai", "islamabad", "indian", "pakistani", "modi"],
  "Southeast Asia": ["southeast asia", "asean", "thailand", "vietnam", "philippines", "indonesia", "myanmar", "singapore", "malaysia", "cambodia", "laos", "filipino", "thai", "vietnamese", "indonesian", "burmese"],
  "Oceania": ["australia", "new zealand", "pacific island", "oceania", "canberra", "sydney", "australian", "zealand"],
};

const categoryKeywordMap: Record<string, Category> = {
  "war": "Conflict & Security",
  "military": "Conflict & Security",
  "conflict": "Conflict & Security",
  "attack": "Conflict & Security",
  "missile": "Conflict & Security",
  "terror": "Conflict & Security",
  "weapon": "Conflict & Security",
  "defense": "Conflict & Security",
  "defence": "Conflict & Security",
  "army": "Conflict & Security",
  "bomb": "Conflict & Security",
  "ceasefire": "Conflict & Security",
  "soldier": "Conflict & Security",
  "troops": "Conflict & Security",
  "airstrike": "Conflict & Security",
  "shelling": "Conflict & Security",
  "diplomat": "Diplomacy",
  "treaty": "Diplomacy",
  "summit": "Diplomacy",
  "ambassador": "Diplomacy",
  "negotiat": "Diplomacy",
  "peace talk": "Diplomacy",
  "alliance": "Diplomacy",
  "bilateral": "Diplomacy",
  "foreign minister": "Diplomacy",
  "secretary of state": "Diplomacy",
  "trade": "Trade & Economics",
  "tariff": "Trade & Economics",
  "sanction": "Trade & Economics",
  "economy": "Trade & Economics",
  "export": "Trade & Economics",
  "import": "Trade & Economics",
  "gdp": "Trade & Economics",
  "inflation": "Trade & Economics",
  "recession": "Trade & Economics",
  "currency": "Trade & Economics",
  "climate": "Climate & Environment",
  "environment": "Climate & Environment",
  "emission": "Climate & Environment",
  "pollution": "Climate & Environment",
  "carbon": "Climate & Environment",
  "renewable": "Climate & Environment",
  "deforest": "Climate & Environment",
  "flood": "Climate & Environment",
  "drought": "Climate & Environment",
  "wildfire": "Climate & Environment",
  "election": "Elections & Politics",
  "vote": "Elections & Politics",
  "parliament": "Elections & Politics",
  "president": "Elections & Politics",
  "prime minister": "Elections & Politics",
  "congress": "Elections & Politics",
  "referendum": "Elections & Politics",
  "campaign": "Elections & Politics",
  "coalition": "Elections & Politics",
  "human right": "Human Rights",
  "refugee": "Human Rights",
  "genocide": "Human Rights",
  "discrimination": "Human Rights",
  "migrant": "Human Rights",
  "freedom": "Human Rights",
  "protest": "Human Rights",
  "detention": "Human Rights",
  "asylum": "Human Rights",
  "persecution": "Human Rights",
  "cyber": "Technology & Cyber",
  "hack": "Technology & Cyber",
  "artificial intelligence": "Technology & Cyber",
  "ai ": "Technology & Cyber",
  "data breach": "Technology & Cyber",
  "surveillance": "Technology & Cyber",
  "ransomware": "Technology & Cyber",
  "antitrust": "Technology & Cyber",
  "big tech": "Technology & Cyber",
  "privacy": "Technology & Cyber",
  "oil": "Energy & Resources",
  "opec": "Energy & Resources",
  "energy": "Energy & Resources",
  "natural gas": "Energy & Resources",
  "nuclear power": "Energy & Resources",
  "pipeline": "Energy & Resources",
  "rare earth": "Energy & Resources",
  "mining": "Energy & Resources",
  "solar": "Energy & Resources",
  "wind power": "Energy & Resources",
  "court": "Elections & Politics",
  "judge": "Elections & Politics",
  "supreme court": "Elections & Politics",
  "ruling": "Elections & Politics",
  "legislation": "Elections & Politics",
  "executive order": "Elections & Politics",
  "indict": "Elections & Politics",
  "prosecution": "Elections & Politics",
  "trial": "Elections & Politics",
  "fbi": "Conflict & Security",
  "cia": "Conflict & Security",
  "investigation": "Conflict & Security",
  "epstein": "Human Rights",
  "trafficking": "Human Rights",
  "scandal": "Elections & Politics",
  "corruption": "Elections & Politics",
  "coverup": "Elections & Politics",
  "cover-up": "Elections & Politics",
  "whistleblow": "Elections & Politics",
  "classified documents": "Conflict & Security",
  "declassified": "Conflict & Security",
  "stock market": "Trade & Economics",
  "federal reserve": "Trade & Economics",
  "interest rate": "Trade & Economics",
  "unemployment": "Trade & Economics",
  "gdp": "Trade & Economics",
  "wall street": "Trade & Economics",
  "dow jones": "Trade & Economics",
  "nasdaq": "Trade & Economics",
  "s&p 500": "Trade & Economics",
  "earnings": "Trade & Economics",
  "investor": "Trade & Economics",
  "ipo": "Trade & Economics",
  "merger": "Trade & Economics",
  "acquisition": "Trade & Economics",
  "bankruptcy": "Trade & Economics",
  "bond": "Trade & Economics",
  "treasury": "Trade & Economics",
  "crypto": "Trade & Economics",
  "bitcoin": "Trade & Economics",
  "central bank": "Trade & Economics",
  "imf": "Trade & Economics",
  "world bank": "Trade & Economics",
  "fiscal": "Trade & Economics",
  "deficit": "Trade & Economics",
  "debt": "Trade & Economics",
  "budget": "Trade & Economics",
  "finance": "Trade & Economics",
  "banking": "Trade & Economics",
  "disaster": "Climate & Environment",
  "pandemic": "Human Rights",
  "outbreak": "Human Rights",
  "assassination": "Conflict & Security",
  "shooting": "Conflict & Security",
  "immigration": "Human Rights",
  "deport": "Human Rights",
  "cartel": "Conflict & Security",
};

function classifyRegion(title: string, description: string, defaultRegion: Region): Region {
  const text = `${title} ${description}`.toLowerCase();
  let bestRegion: Region = defaultRegion;
  let bestScore = 0;

  for (const [region, keywords] of Object.entries(regionKeywords)) {
    let score = 0;
    for (const kw of keywords) {
      if (text.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestRegion = region as Region;
    }
  }

  return bestRegion;
}

function classifyCategory(title: string, description: string): Category {
  const text = `${title} ${description}`.toLowerCase();
  const scores: Partial<Record<Category, number>> = {};

  for (const [keyword, category] of Object.entries(categoryKeywordMap)) {
    if (text.includes(keyword)) {
      scores[category] = (scores[category] || 0) + 1;
    }
  }

  let bestCategory: Category = "Elections & Politics";
  let bestScore = 0;
  for (const [category, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category as Category;
    }
  }

  return bestCategory;
}

function classifyImpact(title: string, description: string): ImpactLevel {
  const text = `${title} ${description}`.toLowerCase();
  const criticalWords = ["war", "invasion", "nuclear", "missile launch", "attack kills", "crisis", "emergency", "catastroph", "collapse", "massacre", "genocide"];
  const highWords = ["conflict", "sanction", "military", "escalat", "threat", "major", "significant", "dramatic", "strikes", "casualties", "offensive"];
  const mediumWords = ["negotiat", "agreement", "policy", "reform", "trade", "diplomat", "summit", "alliance", "talks", "meeting"];

  let criticalScore = 0, highScore = 0, mediumScore = 0;
  for (const w of criticalWords) if (text.includes(w)) criticalScore++;
  for (const w of highWords) if (text.includes(w)) highScore++;
  for (const w of mediumWords) if (text.includes(w)) mediumScore++;

  if (criticalScore >= 2) return "critical";
  if (criticalScore >= 1 || highScore >= 2) return "high";
  if (highScore >= 1 || mediumScore >= 2) return "medium";
  return "low";
}

function isBreakingNews(title: string, publishedDate: Date): boolean {
  const lower = title.toLowerCase();
  const breakingWords = ["breaking", "just in", "urgent", "alert", "developing", "emergency"];
  const threeHoursAgo = Date.now() - 3 * 60 * 60 * 1000;
  const isRecent = publishedDate.getTime() > threeHoursAgo;

  return breakingWords.some(w => lower.includes(w)) || (isRecent && lower.includes("kill"));
}

function generateExternalId(source: string, title: string, url?: string): string {
  const key = url || `${source}:${title}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    const char = key.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `rss_${Math.abs(hash).toString(36)}`;
}

function isGeopoliticalArticle(title: string, description: string): boolean {
  const text = `${title} ${description}`.toLowerCase();
  const geoTerms = [
    "government", "president", "minister", "military", "war", "conflict",
    "treaty", "sanction", "diplomat", "election", "vote", "parliament",
    "nato", "un ", "united nations", "eu ", "european union", "summit",
    "trade", "tariff", "nuclear", "missile", "security", "defense",
    "defence", "border", "territory", "sovereignty", "alliance",
    "crisis", "peace", "ceasefire", "refugee", "humanitarian",
    "protest", "coup", "revolution", "regime", "opposition",
    "intelligence", "espionage", "cyber", "climate", "energy",
    "oil", "gas", "opec", "embargo", "blockade", "invasion",
    "genocide", "human rights", "asylum", "migration",
    "foreign policy", "geopolitical", "bilateral", "multilateral",
    "international", "global", "world leader",
    "court", "judge", "trial", "indict", "prosecution", "verdict",
    "justice", "lawsuit", "legal", "ruling", "supreme court",
    "fbi", "cia", "doj", "attorney general", "investigation",
    "scandal", "corruption", "coverup", "cover-up", "whistleblow",
    "classified", "declassified", "documents", "files released",
    "congress", "senate", "house", "legislation", "bill signed",
    "executive order", "federal", "state department",
    "epstein", "trafficking", "conspiracy", "arrested", "charged",
    "assassination", "shooter", "attack", "bombing", "explosion",
    "earthquake", "hurricane", "flood", "wildfire", "disaster",
    "pandemic", "outbreak", "vaccine", "public health",
    "economy", "recession", "inflation", "stock market", "fed ",
    "federal reserve", "interest rate", "unemployment", "gdp",
    "tech", "ai ", "artificial intelligence", "big tech", "antitrust",
    "privacy", "surveillance", "data breach", "hack",
    "police", "shooting", "reform", "civil rights", "racial",
    "immigration", "deport", "border wall", "cartel",
    "china", "russia", "iran", "north korea", "ukraine", "israel",
    "gaza", "palestine", "taiwan", "syria", "afghanistan",
    "trump", "biden", "putin", "zelensky", "netanyahu", "xi jinping",
    "stock", "market", "wall street", "dow", "nasdaq", "s&p",
    "earnings", "revenue", "profit", "loss", "investor", "invest",
    "shares", "equity", "bond", "treasury", "yield", "ipo",
    "merger", "acquisition", "bankruptcy", "startup", "valuation",
    "bank", "banking", "central bank", "imf", "world bank",
    "crypto", "bitcoin", "dollar", "euro", "yen", "yuan",
    "commodit", "futures", "hedge fund", "pension", "finance",
    "fiscal", "debt", "deficit", "budget", "spending",
    "quarterly", "annual report", "forecast", "outlook",
  ];

  for (const term of geoTerms) {
    if (text.includes(term)) return true;
  }
  return false;
}

function cleanHtml(text: string): string {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchRSSFeeds(): Promise<number> {
  let totalInserted = 0;

  for (const source of rssSources) {
    try {
      const feed = await parser.parseURL(source.url);
      let feedInserted = 0;

      const items = (feed.items || []).slice(0, 15);

      for (const item of items) {
        try {
          const title = cleanHtml(item.title || "");
          const description = cleanHtml(item.contentSnippet || item.content || item.summary || item.description || "");
          const link = item.link || "";
          const pubDate = item.pubDate ? new Date(item.pubDate) : new Date();

          if (!title || title.length < 10) continue;

          if (!isGeopoliticalArticle(title, description)) continue;

          const externalId = generateExternalId(source.name, title, link);

          const existing = await storage.getArticleByExternalId(externalId);
          if (existing) continue;

          const similar = await storage.findSimilarByTitle(title);
          if (similar) continue;

          const article: InsertArticle = {
            externalId,
            title,
            summary: description.length > 500 ? description.substring(0, 497) + "..." : description || title,
            content: description || title,
            source: source.name,
            sourceUrl: link || null,
            imageUrl: null,
            region: classifyRegion(title, description, source.defaultRegion),
            category: classifyCategory(title, description),
            impactLevel: classifyImpact(title, description),
            isBreaking: isBreakingNews(title, pubDate),
            publishedAt: pubDate,
          };

          await storage.createArticle(article);
          feedInserted++;
        } catch (itemErr) {
        }
      }

      if (feedInserted > 0) {
        log(`${source.name}: ${feedInserted} new articles`, "news-rss");
      }
      totalInserted += feedInserted;
    } catch (feedErr) {
      log(`Failed to fetch ${source.name}: ${feedErr instanceof Error ? feedErr.message : String(feedErr)}`, "news-rss");
    }
  }

  return totalInserted;
}

interface CurrentsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  image: string | null;
  published: string;
  language: string;
  category: string[];
  author: string;
}

interface CurrentsResponse {
  status: string;
  news: CurrentsArticle[];
}

async function fetchCurrentsAPI(): Promise<number> {
  const apiKey = process.env.CURRENTS_API_KEY;
  if (!apiKey) return 0;

  const CURRENTS_API_BASE = "https://api.currentsapi.services/v1";
  const searchTerms = ["geopolitical", "international conflict", "diplomacy", "military defense", "trade sanctions"];
  const allArticles: CurrentsArticle[] = [];

  for (const term of searchTerms) {
    try {
      const url = `${CURRENTS_API_BASE}/search?keywords=${encodeURIComponent(term)}&language=en&type=1`;
      const response = await fetch(url, {
        headers: { Authorization: apiKey },
      });

      if (!response.ok) continue;

      const data: CurrentsResponse = await response.json();
      if (data.news && Array.isArray(data.news)) {
        allArticles.push(...data.news);
      }
    } catch {
    }
  }

  const seen = new Set<string>();
  const unique = allArticles.filter((a) => {
    if (!a.id || seen.has(a.id)) return false;
    seen.add(a.id);
    return a.title && a.description;
  });

  let inserted = 0;
  for (const raw of unique) {
    try {
      const externalId = `currents_${raw.id}`;
      const existing = await storage.getArticleByExternalId(externalId);
      if (existing) continue;

      const title = cleanHtml(raw.title);
      const description = cleanHtml(raw.description);

      const similar = await storage.findSimilarByTitle(title);
      if (similar) continue;

      const article: InsertArticle = {
        externalId,
        title,
        summary: description.length > 500 ? description.substring(0, 497) + "..." : description,
        content: description,
        source: raw.author || "Currents",
        sourceUrl: raw.url,
        imageUrl: raw.image && raw.image !== "None" ? raw.image : null,
        region: classifyRegion(title, description, "North America"),
        category: classifyCategory(title, description),
        impactLevel: classifyImpact(title, description),
        isBreaking: isBreakingNews(title, new Date(raw.published)),
        publishedAt: new Date(raw.published),
      };

      await storage.createArticle(article);
      inserted++;
    } catch {
    }
  }

  if (inserted > 0) {
    log(`Currents API: ${inserted} new articles`, "news-currents");
  }
  return inserted;
}

export async function fetchLatestNews(): Promise<number> {
  log("Starting multi-source news fetch...", "news-service");

  const [rssCount, currentsCount] = await Promise.all([
    fetchRSSFeeds(),
    fetchCurrentsAPI(),
  ]);

  const total = rssCount + currentsCount;
  log(`News fetch complete: ${total} new articles (RSS: ${rssCount}, Currents: ${currentsCount})`, "news-service");
  return total;
}

let refreshInterval: NodeJS.Timeout | null = null;

export function startPeriodicRefresh(intervalMinutes = 30) {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }

  fetchLatestNews().then((count) => {
    log(`Initial news fetch complete: ${count} new articles`, "news-service");
  });

  refreshInterval = setInterval(() => {
    fetchLatestNews().then((count) => {
      if (count > 0) {
        log(`Periodic refresh: ${count} new articles`, "news-service");
      }
    });
  }, intervalMinutes * 60 * 1000);

  log(`News refresh scheduled every ${intervalMinutes} minutes from ${rssSources.length} RSS sources + Currents API`, "news-service");
}
