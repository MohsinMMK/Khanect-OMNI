import { useMemo, useState } from "react";

import { Building } from "@/components/icons/hugeicons";
import {
  DashboardCardShell,
  DashboardInsetToolbar,
  dashboardControlClass,
  dashboardListBodyClass,
} from "./DashboardCardShell";
import { DashboardEmptyState } from "./DashboardEmptyState";
import { DashboardSelect, optionsFromRecord } from "./DashboardSelect";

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
  href?: string;
};

export type OccupancyViewOption = "all" | "critical" | "general" | "pediatrics";

/** Closed trigger + popup labels must match exactly (value → label). */
export const OCCUPANCY_VIEW_LABELS: Record<OccupancyViewOption, string> = {
  all: "All Departments",
  critical: "Critical (ICU/ER)",
  general: "General Wards",
  pediatrics: "Pediatrics",
};

export const OCCUPANCY_VIEW_OPTIONS = optionsFromRecord(OCCUPANCY_VIEW_LABELS);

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

  // Official primary token with varying opacity for gauge fill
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
  href,
}: DepartmentOccupancyCardProps) {
  const [view, setView] = useState<OccupancyViewOption>("all");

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
    <DashboardCardShell
      title="Department Occupancy"
      description="Live bed utilization across wards"
      href={href}
      contentClassName="gap-2 p-2"
    >
      <DashboardInsetToolbar>
        <DashboardSelect
          value={view}
          onValueChange={setView}
          options={OCCUPANCY_VIEW_OPTIONS}
          aria-label="Department view"
        />
      </DashboardInsetToolbar>
      <div
        data-slot="dashboard-fill-region"
        className={`${dashboardControlClass} flex min-h-0 flex-1 flex-col gap-2`}
      >
        {/* Gauge scales within the compact panel body; no fixed empty sibling. */}
        <div className="flex min-h-0 flex-[0.45] items-center justify-center">
          <div className="mx-auto h-full w-full max-w-[290px]">
            <svg
              viewBox="0 0 320 190"
              role="img"
              aria-label={`Department occupancy is ${occupancy}% ${comparisonLabel}`}
              className="h-full w-full"
              preserveAspectRatio="xMidYMid meet"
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

        {filteredDepartments.length > 0 ? (
          <>
            <div className="flex flex-none items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Departments
              </h3>
              <span className="text-xs text-muted-foreground">Occupancy</span>
            </div>

            <div
              data-slot="dashboard-list-body"
              className={`${dashboardListBodyClass} flex flex-col gap-0`}
            >
              {filteredDepartments.map((department) => (
                <div
                  key={department.name}
                  className="flex items-center border-b border-border/60 px-1 py-2 last:border-b-0"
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
          </>
        ) : (
          <DashboardEmptyState
            icon={Building}
            title={view === "all" ? "No occupancy data" : "No departments in this view"}
            description="Department utilization appears when bed data is available."
          />
        )}
      </div>
    </DashboardCardShell>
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
