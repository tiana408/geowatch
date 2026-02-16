import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/lib/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import NewsFeed from "@/pages/news-feed";
import RegionsPage from "@/pages/regions-page";
import CategoriesPage from "@/pages/categories-page";
import TrendingPage from "@/pages/trending-page";
import type { Article } from "@shared/schema";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/news" component={NewsFeed} />
      <Route path="/breaking">
        {() => <NewsFeed breakingOnly />}
      </Route>
      <Route path="/regions" component={RegionsPage} />
      <Route path="/categories" component={CategoriesPage} />
      <Route path="/trending" component={TrendingPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout() {
  const { data: articles = [] } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
  });

  const breakingCount = articles.filter((a) => a.isBreaking).length;
  const criticalCount = articles.filter((a) => a.impactLevel === "critical").length;
  const highCount = articles.filter((a) => a.impactLevel === "high").length;
  const mediumCount = articles.filter((a) => a.impactLevel === "medium").length;
  const lowCount = articles.filter((a) => a.impactLevel === "low").length;

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar breakingCount={breakingCount} criticalCount={criticalCount} highCount={highCount} mediumCount={mediumCount} lowCount={lowCount} />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-2 p-2 border-b sticky top-0 z-[9999] bg-background">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-hidden">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <AppLayout />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
