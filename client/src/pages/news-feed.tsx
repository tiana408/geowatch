import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArticleCard } from "@/components/article-card";
import { ArticleDetail } from "@/components/article-detail";
import { NewsFilters } from "@/components/news-filters";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Article } from "@shared/schema";

interface NewsFeedProps {
  initialRegion?: string;
  initialCategory?: string;
  breakingOnly?: boolean;
}

export default function NewsFeed({ initialRegion, initialCategory, breakingOnly }: NewsFeedProps) {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState(initialRegion || "all");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || "all");
  const [selectedImpact, setSelectedImpact] = useState("all");

  const { data: articles = [], isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
  });

  const filteredArticles = useMemo(() => {
    let filtered = [...articles];

    if (breakingOnly) {
      filtered = filtered.filter((a) => a.isBreaking);
    }

    if (search) {
      const lowerSearch = search.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.title.toLowerCase().includes(lowerSearch) ||
          a.summary.toLowerCase().includes(lowerSearch) ||
          a.source.toLowerCase().includes(lowerSearch)
      );
    }

    if (selectedRegion !== "all") {
      filtered = filtered.filter((a) => a.region === selectedRegion);
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((a) => a.category === selectedCategory);
    }

    if (selectedImpact !== "all") {
      filtered = filtered.filter((a) => a.impactLevel === selectedImpact);
    }

    return filtered.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  }, [articles, search, selectedRegion, selectedCategory, selectedImpact, breakingOnly]);

  if (selectedArticle) {
    return (
      <div className="p-6">
        <ArticleDetail article={selectedArticle} onBack={() => setSelectedArticle(null)} />
      </div>
    );
  }

  const title = breakingOnly
    ? "Breaking News"
    : initialRegion
    ? `News from ${initialRegion}`
    : initialCategory
    ? initialCategory
    : "All News";

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-7 w-48 mb-2" />
        <div className="flex items-center gap-3 flex-wrap">
          <Skeleton className="h-9 flex-1 min-w-[200px]" />
          <Skeleton className="h-9 w-[160px]" />
          <Skeleton className="h-9 w-[180px]" />
          <Skeleton className="h-9 w-[140px]" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-3 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-4">
        <div>
          <h2 className="text-xl font-bold mb-1" data-testid="text-page-title">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {filteredArticles.length} article{filteredArticles.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {!breakingOnly && (
          <NewsFilters
            search={search}
            onSearchChange={setSearch}
            selectedRegion={selectedRegion}
            onRegionChange={setSelectedRegion}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedImpact={selectedImpact}
            onImpactChange={setSelectedImpact}
          />
        )}

        <div className="space-y-3">
          {filteredArticles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onClick={() => setSelectedArticle(article)}
            />
          ))}
          {filteredArticles.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No articles match your filters</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </ScrollArea>
  );
}
