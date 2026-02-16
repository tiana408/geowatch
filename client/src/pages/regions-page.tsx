import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard } from "@/components/article-card";
import { ArticleDetail } from "@/components/article-detail";
import { MapPin, ArrowLeft, AlertTriangle, Flame, Newspaper } from "lucide-react";
import { regions } from "@shared/schema";
import type { Article } from "@shared/schema";

const regionAccentColors: Record<string, string> = {
  "North America": "bg-blue-500 dark:bg-blue-400",
  "South America": "bg-emerald-500 dark:bg-emerald-400",
  "Europe": "bg-indigo-500 dark:bg-indigo-400",
  "Middle East": "bg-amber-500 dark:bg-amber-400",
  "Africa": "bg-orange-500 dark:bg-orange-400",
  "Central Asia": "bg-purple-500 dark:bg-purple-400",
  "East Asia": "bg-rose-500 dark:bg-rose-400",
  "South Asia": "bg-teal-500 dark:bg-teal-400",
  "Southeast Asia": "bg-cyan-500 dark:bg-cyan-400",
  "Oceania": "bg-lime-500 dark:bg-lime-400",
};

const regionFlags: Record<string, string> = {
  "North America": "NA",
  "South America": "SA",
  "Europe": "EU",
  "Middle East": "ME",
  "Africa": "AF",
  "Central Asia": "CA",
  "East Asia": "EA",
  "South Asia": "SA",
  "Southeast Asia": "SE",
  "Oceania": "OC",
};

export default function RegionsPage() {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const { data: articles = [], isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
  });

  if (selectedArticle) {
    return (
      <div className="p-6">
        <ArticleDetail article={selectedArticle} onBack={() => setSelectedArticle(null)} />
      </div>
    );
  }

  if (selectedRegion) {
    const regionArticles = articles
      .filter((a) => a.region === selectedRegion)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    return (
      <ScrollArea className="h-full">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setSelectedRegion(null)} data-testid="button-back-regions">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h2 className="text-xl font-bold">{selectedRegion}</h2>
              <p className="text-sm text-muted-foreground">{regionArticles.length} reports from this region</p>
            </div>
          </div>
          <div className="space-y-3">
            {regionArticles.map((article) => (
              <ArticleCard key={article.id} article={article} onClick={() => setSelectedArticle(article)} />
            ))}
            {regionArticles.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No articles from this region</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </ScrollArea>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-7 w-48 mb-2" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-24 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  const regionData = regions.map((region) => {
    const regionArticles = articles.filter((a) => a.region === region);
    const breakingCount = regionArticles.filter((a) => a.isBreaking).length;
    const criticalCount = regionArticles.filter((a) => a.impactLevel === "critical" || a.impactLevel === "high").length;
    return { region, total: regionArticles.length, breakingCount, criticalCount };
  }).sort((a, b) => b.total - a.total);

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-4">
        <div>
          <h2 className="text-xl font-bold mb-1" data-testid="text-regions-title">Regions</h2>
          <p className="text-sm text-muted-foreground">Browse news by geographic region</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {regionData.map(({ region, total, breakingCount, criticalCount }) => (
            <Card
              key={region}
              className="overflow-visible hover-elevate active-elevate-2 cursor-pointer"
              onClick={() => setSelectedRegion(region)}
              data-testid={`card-region-${region.toLowerCase().replace(/\s/g, "-")}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-md flex items-center justify-center text-sm font-bold text-white ${regionAccentColors[region]}`}>
                    {regionFlags[region]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{region}</h3>
                    <p className="text-xs text-muted-foreground">{total} reports</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {breakingCount > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      <Flame className="h-3 w-3 mr-1" />
                      {breakingCount} breaking
                    </Badge>
                  )}
                  {criticalCount > 0 && (
                    <Badge variant="outline" className="text-xs bg-orange-500/10 text-orange-600 dark:text-orange-400">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      {criticalCount} high priority
                    </Badge>
                  )}
                  {total === 0 && (
                    <span className="text-xs text-muted-foreground">No reports</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}
