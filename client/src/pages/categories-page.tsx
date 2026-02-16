import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard } from "@/components/article-card";
import { ArticleDetail } from "@/components/article-detail";
import { ArrowLeft, Shield, Handshake, TrendingUp, Leaf, Vote, Users, Cpu, Zap } from "lucide-react";
import { categories } from "@shared/schema";
import type { Article } from "@shared/schema";

const categoryIcons: Record<string, any> = {
  "Conflict & Security": Shield,
  "Diplomacy": Handshake,
  "Trade & Economics": TrendingUp,
  "Climate & Environment": Leaf,
  "Elections & Politics": Vote,
  "Human Rights": Users,
  "Technology & Cyber": Cpu,
  "Energy & Resources": Zap,
};

const categoryColors: Record<string, string> = {
  "Conflict & Security": "bg-red-500/10 text-red-600 dark:text-red-400",
  "Diplomacy": "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  "Trade & Economics": "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "Climate & Environment": "bg-green-500/10 text-green-600 dark:text-green-400",
  "Elections & Politics": "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  "Human Rights": "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  "Technology & Cyber": "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  "Energy & Resources": "bg-amber-500/10 text-amber-600 dark:text-amber-400",
};

const categoryAccentBg: Record<string, string> = {
  "Conflict & Security": "bg-red-500 dark:bg-red-400",
  "Diplomacy": "bg-blue-500 dark:bg-blue-400",
  "Trade & Economics": "bg-emerald-500 dark:bg-emerald-400",
  "Climate & Environment": "bg-green-500 dark:bg-green-400",
  "Elections & Politics": "bg-purple-500 dark:bg-purple-400",
  "Human Rights": "bg-orange-500 dark:bg-orange-400",
  "Technology & Cyber": "bg-cyan-500 dark:bg-cyan-400",
  "Energy & Resources": "bg-amber-500 dark:bg-amber-400",
};

export default function CategoriesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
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

  if (selectedCategory) {
    const categoryArticles = articles
      .filter((a) => a.category === selectedCategory)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    return (
      <ScrollArea className="h-full">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setSelectedCategory(null)} data-testid="button-back-categories">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h2 className="text-xl font-bold">{selectedCategory}</h2>
              <p className="text-sm text-muted-foreground">{categoryArticles.length} reports in this category</p>
            </div>
          </div>
          <div className="space-y-3">
            {categoryArticles.map((article) => (
              <ArticleCard key={article.id} article={article} onClick={() => setSelectedArticle(article)} />
            ))}
            {categoryArticles.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No articles in this category</p>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  const categoryData = categories.map((category) => {
    const categoryArticles = articles.filter((a) => a.category === category);
    return { category, total: categoryArticles.length };
  }).sort((a, b) => b.total - a.total);

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-4">
        <div>
          <h2 className="text-xl font-bold mb-1" data-testid="text-categories-title">Categories</h2>
          <p className="text-sm text-muted-foreground">Browse news by topic category</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categoryData.map(({ category, total }) => {
            const Icon = categoryIcons[category] || Shield;
            return (
              <Card
                key={category}
                className="overflow-visible hover-elevate active-elevate-2 cursor-pointer"
                onClick={() => setSelectedCategory(category)}
                data-testid={`card-category-${category.toLowerCase().replace(/\s/g, "-").replace(/&/g, "and")}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-md flex items-center justify-center text-white ${categoryAccentBg[category]}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{category}</h3>
                      <p className="text-xs text-muted-foreground">{total} reports</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </ScrollArea>
  );
}
