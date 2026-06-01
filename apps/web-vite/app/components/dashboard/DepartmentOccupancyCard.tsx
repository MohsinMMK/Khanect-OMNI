import { useMemo, useState } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";

export type DepartmentOccupancyItem = {
  name: string;
  occupancy: number;
  detail: string;
  category?: "critical" | "general" | "pediatrics";
};

type DepartmentOccupancyCardProps = {
  occupancy: number;
  comparisonLabel: string;
  departments: DepartmentOccupancyItem[];
};

type ViewOption = "all" | "critical" | "general" | "pediatrics";

const TOTAL_SEGMENTS = 24;

function getSegmentGeometry(index: number, totalSegments: number) {
  const t = index / (totalSegments - 1);
  const theta = Math.PI - t * Math.PI;
  const cx = 152;
  const cy = 140;
  const radius = 108;
  const x = cx + radius * Math.cos(theta);
  const y = cy - radius * Math.sin(theta);
  const rotation = 90 - (theta * 180) / Math.PI;

  return { x, y, rotation };
}

function getSegmentColor(index: number, activeSegments: number) {
  if (index >= activeSegments) {
    return "var(--muted)";
  }

  // Use primary (emerald) token with varying opacity for gradient effect
  const opacitySteps = [
    "1",
    "0.95",
    "0.9",
    "0.85",
    "0.8",
    "0.75",
    "0.7",
    "0.65",
    "0.6",
    "0.55",
    "0.5",
    "0.45",
    "0.4",
    "0.35",
    "0.3",
    "0.25",
    "0.2",
    "0.15",
  ];

  return `color-mix(in oklab, var(--primary) ${parseFloat(opacitySteps[Math.min(index, opacitySteps.length - 1)]) * 100}%, transparent)`;
}

export function DepartmentOccupancyCard({
  occupancy,
  comparisonLabel,
  departments,
}: DepartmentOccupancyCardProps) {
  const [view, setView] = useState<ViewOption>("all");

  const activeSegments = Math.max(1, Math.round((occupancy / 100) * TOTAL_SEGMENTS));
  const gaugeSegments = Array.from({ length: TOTAL_SEGMENTS }, (_, index) => ({
    index,
    color: getSegmentColor(index, activeSegments),
    ...getSegmentGeometry(index, TOTAL_SEGMENTS),
  }));

  const filteredDepartments = useMemo(() => {
    if (view === "all") return departments;
    return departments.filter((d) => {
      const category = d.category ?? inferCategory(d.name);
      return category === view;
    });
  }, [departments, view]);

  return (
    <Card className="h-full gap-0 overflow-hidden border border-border bg-secondary p-1.5 text-card-foreground shadow-none">
      <CardHeader className="flex shrink-0 flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-base font-semibold">Department Occupancy</CardTitle>
        <Select value={view} onValueChange={(v) => setView(v as ViewOption)}>
          <SelectTrigger aria-label="Department view" className="h-8 text-xs">
            <SelectValue placeholder="View" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all" className="text-xs">
                All Departments
              </SelectItem>
              <SelectItem value="critical" className="text-xs">
                Critical (ICU/ER)
              </SelectItem>
              <SelectItem value="general" className="text-xs">
                General Wards
              </SelectItem>
              <SelectItem value="pediatrics" className="text-xs">
                Pediatrics
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex h-full min-h-0 flex-col gap-2 rounded-3xl border border-border bg-card px-4 pb-3 pt-4">
        <div className="flex min-h-0 flex-[0.6] items-center px-3">
          <div className="mx-auto h-full w-full max-w-[290px]">
            <svg
              viewBox="0 0 320 190"
              role="img"
              aria-label={`Department occupancy is ${occupancy}% ${comparisonLabel}`}
              className="h-full w-full"
            >
              {gaugeSegments.map((segment) => (
                <rect
                  key={segment.index}
                  data-segment="department-gauge-pill"
                  x={segment.x - 5.5}
                  y={segment.y - 14}
                  width={11}
                  height={28}
                  rx={5.5}
                  fill={segment.color}
                  transform={`rotate(${segment.rotation} ${segment.x} ${segment.y})`}
                />
              ))}
              <text
                x="152"
                y="126"
                textAnchor="middle"
                fill="var(--foreground)"
                fontSize="24"
                fontWeight="700"
              >
                {occupancy}%
              </text>
              <text
                x="152"
                y="145"
                textAnchor="middle"
                fill="var(--muted-foreground)"
                fontSize="11.5"
              >
                {comparisonLabel}
              </text>
            </svg>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Departments
            </h3>
            <span className="text-xs text-muted-foreground">Occupancy</span>
          </div>

          <div className="grid min-h-0 flex-1 auto-rows-fr gap-2">
            {filteredDepartments.map((department) => (
              <div
                key={department.name}
                className="flex min-h-0 items-center rounded-lg border border-dashed border-border bg-muted/20 px-3 py-2"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <div className="gap-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-block size-2.5 rounded-full bg-primary"
                      />
                      <p className="text-sm font-semibold text-foreground">{department.name}</p>
                    </div>
                    <p className="pl-4 text-[11px] text-muted-foreground">{department.detail}</p>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {department.occupancy}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function inferCategory(name: string): "critical" | "general" | "pediatrics" {
  const lower = name.toLowerCase();
  if (lower.includes("icu") || lower.includes("emergency") || lower.includes("er")) {
    return "critical";
  }
  if (lower.includes("pediatric") || lower.includes("children")) {
    return "pediatrics";
  }
  return "general";
}
