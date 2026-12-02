import { useState, useMemo } from "react";
import { ArrowRightIcon, BookOpenIcon, ClockIcon, SearchIcon } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardPanel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@khanect/ui";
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
        <InputGroup className={`${dashboardControlClass} flex-none`}>
          <InputGroupAddon>
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
          />
        </InputGroup>

        {/* Category chips */}
        <div className={`${dashboardControlClass} flex flex-none flex-wrap gap-1.5`}>
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <Button
                key={category}
                type="button"
                size="xs"
                variant={isActive ? "default" : "secondary"}
                aria-pressed={isActive}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </Button>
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
              <Card key={article.id} className="shrink-0">
                <CardPanel className="flex flex-col gap-1.5 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold leading-snug">{article.title}</h3>
                    <Badge variant="outline" size="sm" className="shrink-0">
                      {article.category}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{article.description}</p>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ClockIcon aria-hidden="true" className="size-3" />
                      {article.readTime}
                    </div>
                    <Button variant="link" size="xs" className="px-0">
                      Read more
                      <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
                    </Button>
                  </div>
                </CardPanel>
              </Card>
            ))
          ) : (
            <DashboardEmptyState
              icon={BookOpenIcon}
              title="No education articles found"
              description="Try another category or search term."
            />
          )}
        </div>
      </DashboardCardShell>
  );
}
