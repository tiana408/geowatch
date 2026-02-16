import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Article } from "@shared/schema";
import { regions } from "@shared/schema";

interface RegionOverviewProps {
  articles: Article[];
  onRegionClick?: (region: string) => void;
}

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

export function RegionOverview({ articles, onRegionClick }: RegionOverviewProps) {
  const regionCounts = regions.map((region) => {
    const count = articles.filter((a) => a.region === region).length;
    const criticalCount = articles.filter(
      (a) => a.region === region && (a.impactLevel === "critical" || a.impactLevel === "high")
    ).length;
    return { region, count, criticalCount };
  }).filter((r) => r.count > 0).sort((a, b) => b.count - a.count);

  const maxCount = Math.max(...regionCounts.map((r) => r.count), 1);

  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold mb-4">Regional Activity</h3>
        <div className="space-y-3">
          {regionCounts.map(({ region, count, criticalCount }) => (
            <div
              key={region}
              className="flex items-center gap-3 p-2 rounded-md hover-elevate cursor-pointer"
              onClick={() => onRegionClick?.(region)}
              data-testid={`region-item-${region.toLowerCase().replace(/\s/g, "-")}`}
            >
              <div className={`w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold text-white ${regionAccentColors[region]}`}>
                {regionFlags[region]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-medium truncate">{region}</span>
                  <div className="flex items-center gap-2">
                    {criticalCount > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        {criticalCount} alerts
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">{count}</span>
                  </div>
                </div>
                <Progress value={(count / maxCount) * 100} className="h-1.5" />
              </div>
            </div>
          ))}
          {regionCounts.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No regional data available</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
