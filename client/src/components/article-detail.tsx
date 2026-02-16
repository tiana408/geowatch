import { Clock, ExternalLink, MapPin, Tag, AlertTriangle, Flame, ArrowLeft, Share2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Article } from "@shared/schema";
import { formatDistanceToNow, format } from "date-fns";

interface ArticleDetailProps {
  article: Article;
  onBack: () => void;
}

const impactColors: Record<string, string> = {
  critical: "bg-red-500/10 text-red-600 dark:text-red-400",
  high: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  low: "bg-green-500/10 text-green-600 dark:text-green-400",
};

export function ArticleDetail({ article, onBack }: ArticleDetailProps) {
  const timeAgo = formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true });
  const fullDate = format(new Date(article.publishedAt), "MMMM d, yyyy 'at' h:mm a");

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm text-muted-foreground">Back to feed</span>
      </div>

      <Card>
        <CardContent className="p-6">
          {article.imageUrl && (
            <div className="relative h-64 -mx-6 -mt-6 mb-6 overflow-hidden rounded-t-md">
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>
          )}

          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {article.isBreaking && (
              <Badge variant="destructive">
                <Flame className="h-3 w-3 mr-1" />
                Breaking News
              </Badge>
            )}
            <Badge variant="outline" className={impactColors[article.impactLevel]}>
              <AlertTriangle className="h-3 w-3 mr-1" />
              {article.impactLevel.charAt(0).toUpperCase() + article.impactLevel.slice(1)} Impact
            </Badge>
          </div>

          <h1 className="text-2xl font-bold leading-tight mb-3" data-testid="text-article-title">
            {article.title}
          </h1>

          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <Badge variant="secondary">
              <MapPin className="h-3 w-3 mr-1" />
              {article.region}
            </Badge>
            <Badge variant="secondary">
              <Tag className="h-3 w-3 mr-1" />
              {article.category}
            </Badge>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{timeAgo}</span>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="mb-4">
            <p className="text-sm font-medium text-muted-foreground mb-2">Summary</p>
            <p className="text-base leading-relaxed">{article.summary}</p>
          </div>

          <Separator className="my-4" />

          <div className="prose prose-sm dark:prose-invert max-w-none">
            {article.content.split("\n\n").map((paragraph, i) => (
              <p key={i} className="text-sm leading-relaxed text-foreground/90 mb-3">
                {paragraph}
              </p>
            ))}
          </div>

          <Separator className="my-4" />

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-sm text-muted-foreground">
              <span className="font-medium">{article.source}</span>
              <span className="mx-2">·</span>
              <span>{fullDate}</span>
            </div>
            {article.sourceUrl && (
              <Button variant="outline" size="sm" asChild>
                <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" data-testid="link-source">
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Source
                </a>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
