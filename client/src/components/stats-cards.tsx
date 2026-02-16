import { Newspaper, Flame, AlertTriangle, Globe, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Article } from "@shared/schema";

interface StatsCardsProps {
  articles: Article[];
}

export function StatsCards({ articles }: StatsCardsProps) {
  const totalArticles = articles.length;
  const breakingCount = articles.filter((a) => a.isBreaking).length;
  const criticalCount = articles.filter((a) => a.impactLevel === "critical").length;
  const uniqueRegions = new Set(articles.map((a) => a.region)).size;

  const stats = [
    {
      label: "Total Reports",
      value: totalArticles,
      icon: Newspaper,
      trend: "+12%",
      trendUp: true,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Breaking News",
      value: breakingCount,
      icon: Flame,
      trend: breakingCount > 2 ? "Active" : "Stable",
      trendUp: breakingCount > 2,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-500/10",
    },
    {
      label: "Critical Alerts",
      value: criticalCount,
      icon: AlertTriangle,
      trend: criticalCount > 0 ? "Elevated" : "Normal",
      trendUp: criticalCount > 0,
      color: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      label: "Active Regions",
      value: uniqueRegions,
      icon: Globe,
      trend: `of 10`,
      trendUp: null,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <div className={`p-2 rounded-md ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </div>
            <div className="flex items-end justify-between gap-2">
              <span className="text-2xl font-bold" data-testid={`text-stat-${stat.label.toLowerCase().replace(/\s/g, "-")}`}>
                {stat.value}
              </span>
              <div className="flex items-center gap-1 text-xs">
                {stat.trendUp === true && <TrendingUp className="h-3 w-3 text-red-500 dark:text-red-400" />}
                {stat.trendUp === false && <Minus className="h-3 w-3 text-muted-foreground" />}
                <span className={stat.trendUp === true ? "text-red-500 dark:text-red-400" : "text-muted-foreground"}>
                  {stat.trend}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
