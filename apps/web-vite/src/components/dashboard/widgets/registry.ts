import type { ComponentType } from "react";
import {
  ChartBar,
  Clock,
  Coins,
  Buildings,
  SquaresFour,
  type Icon,
} from "@phosphor-icons/react";

import { AverageWaitTimeCard } from "../../dashboard/AverageWaitTimeCard";
import { DepartmentRevenueCard } from "../../dashboard/DepartmentRevenueCard";
import { DepartmentOccupancyCard } from "../../dashboard/DepartmentOccupancyCard";
import { InpatientOverviewCard } from "../../dashboard/InpatientOverviewCard";
import { StatsRowWidget } from "./StatsRowWidget";

export interface WidgetDef {
  id: string;
  title: string;
  icon: Icon;
  component: ComponentType<unknown>;
  defaultSize: { w: number; h: number };
  minSize: { w: number; h: number };
  maxSize?: { w: number; h: number };
}

export const WIDGET_REGISTRY: WidgetDef[] = [
  {
    id: "stats-row",
    title: "Overview Stats",
    icon: SquaresFour,
    component: StatsRowWidget as ComponentType<unknown>,
    defaultSize: { w: 3, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 1 },
  },
  {
    id: "department-occupancy",
    title: "Department Occupancy",
    icon: Buildings,
    component: DepartmentOccupancyCard as ComponentType<unknown>,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 2 },
    maxSize: { w: 2, h: 3 },
  },
  {
    id: "inpatient-overview",
    title: "Inpatient Trend",
    icon: ChartBar,
    component: InpatientOverviewCard as ComponentType<unknown>,
    defaultSize: { w: 2, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 2 },
  },
  {
    id: "average-wait-time",
    title: "Avg. Wait Time",
    icon: Clock,
    component: AverageWaitTimeCard as ComponentType<unknown>,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 2 },
  },
  {
    id: "department-revenue",
    title: "Department Revenue",
    icon: Coins,
    component: DepartmentRevenueCard as ComponentType<unknown>,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 2 },
  },
];

export const WIDGET_MAP = new Map<string, WidgetDef>(WIDGET_REGISTRY.map((w) => [w.id, w]));
