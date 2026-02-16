import { Clock, ExternalLink, MapPin, Tag, AlertTriangle, Flame } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface ArticleCardProps {
  article: Article;
  variant?: "default" | "compact" | "featured";
  onClick?: () => void;
}

const impactColors: Record<string, string> = {
  critical: "bg-red-500/10 text-red-600 dark:text-red-400",
  high: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  low: "bg-green-500/10 text-green-600 dark:text-green-400",
};

const regionColors: Record<string, string> = {
  "North America": "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  "South America": "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "Europe": "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  "Middle East": "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  "Africa": "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  "Central Asia": "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  "East Asia": "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  "South Asia": "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  "Southeast Asia": "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  "Oceania": "bg-lime-500/10 text-lime-600 dark:text-lime-400",
};

export function ArticleCard({ article, variant = "default", onClick }: ArticleCardProps) {
  const timeAgo = formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true });

  if (variant === "compact") {
    return (
      <div
        className="flex items-start gap-3 p-3 rounded-md hover-elevate active-elevate-2 cursor-pointer"
        onClick={onClick}
        data-testid={`card-article-compact-${article.id}`}
      >
        {article.isBreaking && (
          <Flame className="h-4 w-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium leading-snug line-clamp-2">{article.title}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground">{article.source}</span>
            <span className="text-xs text-muted-foreground">{timeAgo}</span>
          </div>
        </div>
        <Badge variant="outline" className={`shrink-0 text-xs ${impactColors[article.impactLevel]}`}>
          {article.impactLevel}
        </Badge>
      </div>
    );
  }

  if (variant === "featured") {
    return (
      <Card
        className="overflow-visible hover-elevate active-elevate-2 cursor-pointer"
        onClick={onClick}
        data-testid={`card-article-featured-${article.id}`}
      >
        {article.imageUrl && (
          <div className="relative h-48 overflow-hidden rounded-t-md">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            {article.isBreaking && (
              <div className="absolute top-3 left-3">
                <Badge variant="destructive" className="text-xs">
                  <Flame className="h-3 w-3 mr-1" />
                  Breaking
                </Badge>
              </div>
            )}
          </div>
        )}
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant="outline" className={`text-xs ${regionColors[article.region] || ""}`}>
              <MapPin className="h-3 w-3 mr-1" />
              {article.region}
            </Badge>
            <Badge variant="outline" className={`text-xs ${impactColors[article.impactLevel]}`}>
              <AlertTriangle className="h-3 w-3 mr-1" />
              {article.impactLevel}
            </Badge>
          </div>
          <h3 className="font-semibold leading-snug mb-2 line-clamp-2">{article.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{article.summary}</p>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                <Tag className="h-3 w-3 mr-1" />
                {article.category}
              </Badge>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{timeAgo}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className="overflow-visible hover-elevate active-elevate-2 cursor-pointer"
      onClick={onClick}
      data-testid={`card-article-${article.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              {article.isBreaking && (
                <Badge variant="destructive" className="text-xs">
                  <Flame className="h-3 w-3 mr-1" />
                  Breaking
                </Badge>
              )}
              <Badge variant="outline" className={`text-xs ${regionColors[article.region] || ""}`}>
                <MapPin className="h-3 w-3 mr-1" />
                {article.region}
              </Badge>
              <Badge variant="outline" className={`text-xs ${impactColors[article.impactLevel]}`}>
                {article.impactLevel}
              </Badge>
            </div>
            <h3 className="font-semibold leading-snug mb-1.5">{article.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{article.summary}</p>
            <div className="flex items-center gap-3 flex-wrap">
              <Badge variant="secondary" className="text-xs">
                <Tag className="h-3 w-3 mr-1" />
                {article.category}
              </Badge>
              <span className="text-xs text-muted-foreground">{article.source}</span>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{timeAgo}</span>
              </div>
            </div>
          </div>
          {article.imageUrl && (
            <div className="w-20 h-20 rounded-md overflow-hidden shrink-0">
              <img
                src={article.imageUrl}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
