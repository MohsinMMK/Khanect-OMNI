import { useState, useMemo } from "react";
import { MagnifyingGlass, Clock, ArrowRight, BookOpen } from "@/components/icons/hugeicons";
import { Badge, cn } from "@khanect/ui";
import {
  DashboardCardShell,
  dashboardControlClass,
  dashboardListBodyClass,
} from "../DashboardCardShell";
import { DashboardEmptyState } from "../DashboardEmptyState";

type Category = "All" | "Diabetes" | "Heart" | "Nutrition" | "Mental Health" | "Pregnancy";

interface Article {
  id: string;
  title: string;
  category: Exclude<Category, "All">;
  description: string;
  readTime: string;
}

const CATEGORIES: Category[] = [
  "All",
  "Diabetes",
  "Heart",
  "Nutrition",
  "Mental Health",
  "Pregnancy",
];

const CATEGORY_STYLES: Record<Exclude<Category, "All">, string> = {
  Diabetes: "bg-secondary text-secondary-foreground",
  Heart: "bg-muted text-muted-foreground",
  Nutrition: "bg-primary/10 text-primary",
  "Mental Health": "bg-accent text-accent-foreground",
  Pregnancy: "bg-chart-2/15 text-foreground",
};

const MOCK_ARTICLES: Article[] = [
  {
    id: "1",
    title: "Understanding Type 2 Diabetes: A Patient Guide",
    category: "Diabetes",
    description:
      "Learn about the causes, symptoms, and daily management strategies for living well with type 2 diabetes.",
    readTime: "5 min",
  },
  {
    id: "2",
    title: "Heart-Healthy Diet: Foods That Protect Your Cardiovascular System",
    category: "Heart",
    description:
      "Discover the best foods to support heart health and reduce the risk of cardiovascular disease.",
    readTime: "4 min",
  },
  {
    id: "3",
    title: "Balanced Nutrition for Busy Professionals",
    category: "Nutrition",
    description:
      "Practical meal planning tips and quick recipes to maintain a balanced diet during hectic workdays.",
    readTime: "6 min",
  },
  {
    id: "4",
    title: "Managing Anxiety: Techniques That Actually Work",
    category: "Mental Health",
    description:
      "Evidence-based coping strategies including breathing exercises, mindfulness, and when to seek help.",
    readTime: "7 min",
  },
  {
    id: "5",
    title: "Prenatal Care: Your First Trimester Checklist",
    category: "Pregnancy",
    description:
      "Essential health screenings, dietary adjustments, and lifestyle changes for a healthy pregnancy journey.",
    readTime: "5 min",
  },
  {
    id: "6",
    title: "Blood Sugar Monitoring: Best Practices at Home",
    category: "Diabetes",
    description:
      "Step-by-step guidance on accurate glucose monitoring, logging results, and interpreting readings.",
    readTime: "4 min",
  },
  {
    id: "7",
    title: "Recognizing Early Signs of Heart Disease",
    category: "Heart",
    description:
      "Know the warning signs and risk factors that could indicate developing cardiovascular conditions.",
    readTime: "5 min",
  },
  {
    id: "8",
    title: "Mindfulness for Healthcare Workers",
    category: "Mental Health",
    description:
      "Simple mindfulness practices designed specifically for medical staff to manage stress and prevent burnout.",
    readTime: "6 min",
  },
];

export function HealthEducationWidget({ href }: { href?: string }) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category>("All");

  const filteredArticles = useMemo(() => {
    return MOCK_ARTICLES.filter((article) => {
      const matchesCategory = activeCategory === "All" || article.category === activeCategory;
      const matchesSearch =
        search.trim() === "" ||
        article.title.toLowerCase().includes(search.toLowerCase()) ||
        article.description.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  return (
    <DashboardCardShell title="Health Education" href={href} contentClassName="gap-3 p-3">
        {/* Search */}
        <div className={`${dashboardControlClass} relative flex-none`}>
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full rounded-2xl border border-border/50 bg-card/50 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* Category chips */}
        <div className={`${dashboardControlClass} flex flex-none flex-wrap gap-1.5`}>
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80",
                )}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Articles list */}
        <div
          data-slot="dashboard-list-body"
          className={`${dashboardListBodyClass} flex flex-col gap-2`}
        >
          {filteredArticles.length > 0 ? (
            filteredArticles.map((article) => (
              <div
                key={article.id}
                className="flex flex-col gap-1.5 rounded-lg border border-border/40 bg-card/50 p-3 shadow-none transition-colors hover:bg-muted/50 dark:border-border/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold leading-snug">{article.title}</h3>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "shrink-0 text-[10px] px-1.5 py-0 font-medium",
                      CATEGORY_STYLES[article.category],
                    )}
                  >
                    {article.category}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{article.description}</p>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="size-3" />
                    {article.readTime}
                  </div>
                  <button className="flex items-center gap-0.5 text-xs text-primary font-medium hover:underline">
                    Read more
                    <ArrowRight className="size-3" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <DashboardEmptyState
              icon={BookOpen}
              title="No education articles found"
              description="Try another category or search term."
            />
          )}
        </div>
      </DashboardCardShell>
  );
}
