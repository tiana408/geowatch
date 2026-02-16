import { ExternalLink } from "lucide-react";
import { SiX } from "react-icons/si";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@shared/schema";

interface TrendingXProps {
  articles: Article[];
  maxTopics?: number;
}

const stopWords = new Set([
  "the", "and", "for", "that", "with", "this", "from", "have", "has", "was",
  "are", "were", "been", "will", "would", "could", "should", "can", "may",
  "about", "after", "before", "into", "over", "under", "more", "than",
  "also", "its", "their", "they", "them", "his", "her", "him", "she",
  "not", "but", "all", "been", "says", "said", "new", "news", "say",
  "what", "when", "where", "which", "who", "how", "why", "some", "other",
  "being", "very", "most", "between", "each", "many", "much", "just",
  "only", "own", "same", "both", "does", "did", "doing", "during",
  "here", "there", "then", "back", "even", "still", "well", "take",
  "come", "make", "made", "like", "get", "got", "set", "see", "way",
  "part", "now", "first", "last", "long", "little", "while", "know",
  "must", "had", "any", "out", "our", "use", "your", "one", "two",
]);

function extractTopics(articles: Article[]): { topic: string; count: number; articles: Article[] }[] {
  const topicMap = new Map<string, { count: number; articles: Article[] }>();
  const recentArticles = [...articles]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 50);

  const namedEntities: RegExp[] = [
    /\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)\b/g,
    /\b(NATO|FBI|CIA|DOJ|UN|EU|OPEC|WHO|ICC|IMF)\b/g,
  ];

  for (const article of recentArticles) {
    const foundTopics = new Set<string>();

    for (const pattern of namedEntities) {
      const matches = Array.from(article.title.matchAll(pattern));
      for (const match of matches) {
        const entity = match[1].trim();
        if (entity.length > 2 && !stopWords.has(entity.toLowerCase())) {
          foundTopics.add(entity);
        }
      }
    }

    const words = article.title.split(/\s+/);
    for (let i = 0; i < words.length - 1; i++) {
      const w1 = words[i].replace(/[^a-zA-Z]/g, "");
      const w2 = words[i + 1].replace(/[^a-zA-Z]/g, "");
      if (
        w1.length > 3 && w2.length > 3 &&
        !stopWords.has(w1.toLowerCase()) && !stopWords.has(w2.toLowerCase()) &&
        w1[0] === w1[0].toUpperCase() && w2[0] === w2[0].toUpperCase()
      ) {
        foundTopics.add(`${w1} ${w2}`);
      }
    }

    for (const topic of Array.from(foundTopics)) {
      const existing = topicMap.get(topic);
      if (existing) {
        existing.count++;
        existing.articles.push(article);
      } else {
        topicMap.set(topic, { count: 1, articles: [article] });
      }
    }
  }

  return Array.from(topicMap.entries())
    .map(([topic, data]) => ({ topic, ...data }))
    .filter((t) => t.count >= 2 || t.topic.length > 5)
    .sort((a, b) => b.count - a.count);
}

function getXSearchUrl(topic: string): string {
  return `https://x.com/search?q=${encodeURIComponent(topic)}&src=typed_query&f=live`;
}

export function TrendingX({ articles, maxTopics = 8 }: TrendingXProps) {
  const topics = extractTopics(articles).slice(0, maxTopics);

  if (topics.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <SiX className="h-3.5 w-3.5" />
          <h3 className="text-sm font-semibold" data-testid="text-trending-x-title">Trending on X</h3>
        </div>
        <div className="space-y-1">
          {topics.map((item) => (
            <a
              key={item.topic}
              href={getXSearchUrl(item.topic)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 p-2 rounded-md hover-elevate group"
              data-testid={`link-x-topic-${item.topic.toLowerCase().replace(/\s/g, "-")}`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm font-medium truncate" data-testid={`text-x-topic-${item.topic.toLowerCase().replace(/\s/g, "-")}`}>{item.topic}</span>
                <ExternalLink className="h-3 w-3 text-muted-foreground invisible group-hover:visible flex-shrink-0" />
              </div>
              <Badge variant="secondary" className="text-xs flex-shrink-0" data-testid={`badge-x-count-${item.topic.toLowerCase().replace(/\s/g, "-")}`}>
                {item.count} {item.count === 1 ? "story" : "stories"}
              </Badge>
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function TrendingXFull({ articles }: { articles: Article[] }) {
  const topics = extractTopics(articles);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <SiX className="h-4 w-4" />
        <h3 className="text-sm font-semibold" data-testid="text-trending-x-full-title">Trending Topics on X</h3>
      </div>
      <p className="text-sm text-muted-foreground">
        Topics extracted from current news stories. Click any topic to see the live conversation on X.
      </p>
      {topics.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-sm text-muted-foreground">No trending topics detected yet. Check back after more news is loaded.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {topics.map((item, index) => (
            <a
              key={item.topic}
              href={getXSearchUrl(item.topic)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`link-x-full-topic-${index}`}
            >
              <Card className="hover-elevate">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-medium truncate" data-testid={`text-x-full-topic-${index}`}>{item.topic}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs" data-testid={`badge-x-full-count-${index}`}>
                      {item.count} {item.count === 1 ? "story" : "stories"}
                    </Badge>
                    <span className="text-xs text-muted-foreground truncate" data-testid={`text-x-full-source-${index}`}>
                      {item.articles[0]?.source}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2" data-testid={`text-x-full-headline-${index}`}>
                    {item.articles[0]?.title}
                  </p>
                </CardContent>
              </Card>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
