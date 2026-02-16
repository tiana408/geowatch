import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { StatsCards } from "@/components/stats-cards";
import { ArticleCard } from "@/components/article-card";
import { ArticleDetail } from "@/components/article-detail";
import { RegionOverview } from "@/components/region-overview";
import { CategoryBreakdown } from "@/components/category-breakdown";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Flame, RefreshCw } from "lucide-react";
import { TrendingX } from "@/components/trending-x";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Article } from "@shared/schema";

export default function Dashboard() {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const { toast } = useToast();

  const { data: articles = [], isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
  });

  const refreshMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/articles/refresh"),
    onSuccess: async (res) => {
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "News Refreshed",
        description: data.message || "Latest news has been fetched",
      });
    },
    onError: () => {
      toast({
        title: "Refresh Failed",
        description: "Could not fetch latest news. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (selectedArticle) {
    return (
      <div className="p-6">
        <ArticleDetail article={selectedArticle} onBack={() => setSelectedArticle(null)} />
      </div>
    );
  }

  const breakingArticles = articles.filter((a) => a.isBreaking);
  const latestArticles = [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  ).slice(0, 6);
  const topStories = [...articles]
    .filter((a) => a.impactLevel === "critical" || a.impactLevel === "high")
    .slice(0, 3);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-xl font-bold mb-1" data-testid="text-dashboard-title">Intelligence Dashboard</h2>
            <p className="text-sm text-muted-foreground">Real-time geopolitical monitoring and analysis</p>
          </div>
          <Button
            variant="outline"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            data-testid="button-refresh-news"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshMutation.isPending ? "animate-spin" : ""}`} />
            {refreshMutation.isPending ? "Refreshing..." : "Refresh News"}
          </Button>
        </div>

        <StatsCards articles={articles} />

        {breakingArticles.length > 0 && (
          <Card className="border-red-500/20 dark:border-red-400/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Flame className="h-4 w-4 text-red-500 dark:text-red-400" />
                <h3 className="text-sm font-semibold text-red-600 dark:text-red-400">Breaking Updates</h3>
              </div>
              <div className="space-y-1">
                {breakingArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    variant="compact"
                    onClick={() => setSelectedArticle(article)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-semibold">Top Stories</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {topStories.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  variant="featured"
                  onClick={() => setSelectedArticle(article)}
                />
              ))}
              {topStories.length === 0 && latestArticles.slice(0, 2).map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  variant="featured"
                  onClick={() => setSelectedArticle(article)}
                />
              ))}
            </div>

            <h3 className="text-sm font-semibold mt-6">Latest Reports</h3>
            <div className="space-y-3">
              {latestArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  onClick={() => setSelectedArticle(article)}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <TrendingX articles={articles} />
            <RegionOverview articles={articles} />
            <CategoryBreakdown articles={articles} />
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <Skeleton className="h-7 w-64 mb-2" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-4 w-24" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-48 w-full mb-3" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-32 mb-4" />
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full mb-2" />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
