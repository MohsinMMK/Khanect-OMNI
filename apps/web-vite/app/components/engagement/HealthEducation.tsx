/**
 * Health Education — localized health articles for patients.
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { useHealthEducation } from "@khanect/data-layer";
import type { DataLayerRuntime, EducationLanguage, EducationCategory } from "@khanect/data-layer";
import { BookOpen, Clock, Globe } from "@/components/icons/phosphor";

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
        <select
          className="rounded-md border bg-background px-3 py-1.5 text-xs"
          value={language ?? ""}
          onChange={(e) => setLanguage((e.target.value as EducationLanguage) || undefined)}
        >
          <option value="">All Languages</option>
          <option value="en">English</option>
          <option value="te">Telugu</option>
          <option value="hi">Hindi</option>
        </select>
        <select
          className="rounded-md border bg-background px-3 py-1.5 text-xs"
          value={category ?? ""}
          onChange={(e) => setCategory((e.target.value as EducationCategory) || undefined)}
        >
          <option value="">All Categories</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Articles Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <Card key={article.id} className="flex flex-col">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 text-primary" />
                <Badge variant="outline" className="text-[10px]">
                  {CATEGORY_LABELS[article.category] ?? article.category}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-sm font-semibold line-clamp-2">
                {article.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-2">
              <p className="text-xs text-muted-foreground line-clamp-3">{article.content}</p>
              <div className="mt-auto flex items-center gap-3 pt-2">
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Globe className="size-3" />
                  {LANGUAGE_LABELS[article.language] ?? article.language}
                </div>
                {article.read_time_minutes && (
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="size-3" />
                    {article.read_time_minutes} min
                  </div>
                )}
              </div>
              {article.author && (
                <p className="text-[10px] text-muted-foreground">By {article.author}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {articles.length === 0 && (
        <p className="text-sm text-muted-foreground">No articles found for the selected filters.</p>
      )}
    </div>
  );
}
