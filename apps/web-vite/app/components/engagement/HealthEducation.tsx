/**
 * Health Education — localized health articles for patients.
 */

import { useState } from "react";
import {
  Badge,
  Card,
  CardHeader,
  CardPanel,
  CardTitle,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { useHealthEducation } from "@khanect/data-layer";
import type { DataLayerRuntime, EducationLanguage, EducationCategory } from "@khanect/data-layer";
import { BookOpenIcon, ClockIcon, GlobeIcon } from "lucide-react";

const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  te: "Telugu",
  hi: "Hindi",
};

const CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  diabetes: "Diabetes",
  hypertension: "Hypertension",
  cardiac: "Cardiac",
  maternal: "Maternal",
  pediatric: "Pediatric",
  nutrition: "Nutrition",
  mental_health: "Mental Health",
};

/** Sentinel filter value meaning "no filter" (Base UI treats "" as a real value). */
const ALL = "all";

interface FilterItem {
  label: string;
  value: string;
}

const LANGUAGE_ITEMS: FilterItem[] = [
  { label: "All Languages", value: ALL },
  ...Object.entries(LANGUAGE_LABELS).map(([value, label]) => ({ label, value })),
];

const CATEGORY_ITEMS: FilterItem[] = [
  { label: "All Categories", value: ALL },
  ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ label, value })),
];

interface FilterSelectProps {
  ariaLabel: string;
  items: FilterItem[];
  value: string;
  onValueChange: (value: string) => void;
}

function FilterSelect({ ariaLabel, items, value, onValueChange }: FilterSelectProps) {
  return (
    <Select items={items} value={value} onValueChange={(next) => next != null && onValueChange(next)}>
      <SelectTrigger aria-label={ariaLabel} size="sm" className="w-auto text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectPopup>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

interface HealthEducationProps {
  runtime: DataLayerRuntime;
}

export function HealthEducation({ runtime }: HealthEducationProps) {
  const [language, setLanguage] = useState<EducationLanguage | undefined>(undefined);
  const [category, setCategory] = useState<EducationCategory | undefined>(undefined);
  const { data } = useHealthEducation(runtime, { language, category });

  const articles = data?.articles ?? [];

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <FilterSelect
          ariaLabel="Filter by language"
          items={LANGUAGE_ITEMS}
          value={language ?? ALL}
          onValueChange={(v) => setLanguage(v === ALL ? undefined : (v as EducationLanguage))}
        />
        <FilterSelect
          ariaLabel="Filter by category"
          items={CATEGORY_ITEMS}
          value={category ?? ALL}
          onValueChange={(v) => setCategory(v === ALL ? undefined : (v as EducationCategory))}
        />
      </div>

      {/* Articles Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <Card key={article.id} className="flex flex-col">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <BookOpenIcon className="size-4 text-primary" />
                <Badge variant="outline" className="text-xs">
                  {CATEGORY_LABELS[article.category] ?? article.category}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-sm font-semibold line-clamp-2">
                {article.title}
              </CardTitle>
            </CardHeader>
            <CardPanel className="flex flex-1 flex-col gap-2">
              <p className="text-xs text-muted-foreground line-clamp-3">{article.content}</p>
              <div className="mt-auto flex items-center gap-3 pt-2">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <GlobeIcon className="size-3" />
                  {LANGUAGE_LABELS[article.language] ?? article.language}
                </div>
                {article.read_time_minutes && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <ClockIcon className="size-3" />
                    {article.read_time_minutes} min
                  </div>
                )}
              </div>
              {article.author && (
                <p className="text-xs text-muted-foreground">By {article.author}</p>
              )}
            </CardPanel>
          </Card>
        ))}
      </div>

      {articles.length === 0 && (
        <p className="text-sm text-muted-foreground">No articles found for the selected filters.</p>
      )}
    </div>
  );
}
