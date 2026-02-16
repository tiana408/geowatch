import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Handshake, TrendingUp, Leaf, Vote, Users, Cpu, Zap } from "lucide-react";
import type { Article } from "@shared/schema";
import { categories } from "@shared/schema";

interface CategoryBreakdownProps {
  articles: Article[];
  onCategoryClick?: (category: string) => void;
}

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

export function CategoryBreakdown({ articles, onCategoryClick }: CategoryBreakdownProps) {
  const categoryCounts = categories.map((category) => {
    const count = articles.filter((a) => a.category === category).length;
    return { category, count };
  }).filter((c) => c.count > 0).sort((a, b) => b.count - a.count);

  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold mb-4">Categories</h3>
        <div className="grid grid-cols-2 gap-2">
          {categoryCounts.map(({ category, count }) => {
            const Icon = categoryIcons[category] || Shield;
            return (
              <div
                key={category}
                className="flex items-center gap-2 p-2 rounded-md hover-elevate cursor-pointer"
                onClick={() => onCategoryClick?.(category)}
                data-testid={`category-item-${category.toLowerCase().replace(/\s/g, "-").replace(/&/g, "and")}`}
              >
                <div className={`p-1.5 rounded-md ${categoryColors[category]}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{category}</p>
                  <p className="text-xs text-muted-foreground">{count} reports</p>
                </div>
              </div>
            );
          })}
          {categoryCounts.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4 col-span-2">No categories available</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
