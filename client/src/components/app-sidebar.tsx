import { Globe, Newspaper, BarChart3, Flame, Filter, TrendingUp } from "lucide-react";
import { SiX } from "react-icons/si";
import { useLocation, Link } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@shared/schema";

const XIcon = () => <SiX className="h-4 w-4" />;

const navItems = [
  { title: "Dashboard", url: "/", icon: BarChart3 },
  { title: "All News", url: "/news", icon: Newspaper },
  { title: "Breaking", url: "/breaking", icon: Flame },
  { title: "Trending on X", url: "/trending", icon: XIcon },
  { title: "By Region", url: "/regions", icon: Globe },
  { title: "By Category", url: "/categories", icon: Filter },
];

interface AppSidebarProps {
  breakingCount?: number;
  criticalCount?: number;
  highCount?: number;
  mediumCount?: number;
  lowCount?: number;
}

export function AppSidebar({ breakingCount = 0, criticalCount = 0, highCount = 0, mediumCount = 0, lowCount = 0 }: AppSidebarProps) {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary">
            <Globe className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight" data-testid="text-app-title">GeoWatch</h1>
            <p className="text-xs text-muted-foreground">Global Intelligence</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s/g, "-")}`}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                        {item.title === "Breaking" && breakingCount > 0 && (
                          <Badge variant="destructive" className="ml-auto text-xs">
                            {breakingCount}
                          </Badge>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Threat Level</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="px-3 py-2 space-y-3">
              <ThreatIndicator label="Critical" count={criticalCount} color="bg-red-500 dark:bg-red-400" />
              <ThreatIndicator label="High" count={highCount} color="bg-orange-500 dark:bg-orange-400" />
              <ThreatIndicator label="Medium" count={mediumCount} color="bg-yellow-500 dark:bg-yellow-400" />
              <ThreatIndicator label="Low" count={lowCount} color="bg-green-500 dark:bg-green-400" />
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Live data feed active</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function ThreatIndicator({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <span className="text-xs font-medium">{count}</span>
    </div>
  );
}
