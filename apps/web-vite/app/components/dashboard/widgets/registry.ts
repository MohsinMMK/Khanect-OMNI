import type { ComponentType } from "react";
import {
  ChartBar,
  Clock,
  Coins,
  Buildings,
  Users,
  UsersThree,
  CalendarCheck,
  Bed,
  Bell,
  Heartbeat,
  Pill,
  Flask,
  Package,
  BookOpen,
} from "@/components/icons/hugeicons";
import type { Icon } from "@/components/icons/hugeicons";

import { AverageWaitTimeCard } from "../../dashboard/AverageWaitTimeCard";
import { DepartmentRevenueCard } from "../../dashboard/DepartmentRevenueCard";
import { DepartmentOccupancyCard } from "../../dashboard/DepartmentOccupancyCard";
import { InpatientOverviewCard } from "../../dashboard/InpatientOverviewCard";
import { PatientCountWidget } from "./PatientCountWidget";
import { StaffCountWidget } from "./StaffCountWidget";
import { AppointmentsTodayWidget } from "./AppointmentsTodayWidget";
import { BedAvailabilityWidget } from "./BedAvailabilityWidget";
import { AlertsFeedWidget } from "./AlertsFeedWidget";
import { RecentActivityWidget } from "./RecentActivityWidget";
import { PatientVitalsWidget } from "./PatientVitalsWidget";
import { MedicationHistoryWidget } from "./MedicationHistoryWidget";
import { LabResultsWidget } from "./LabResultsWidget";
import { InventoryAlertWidget } from "./InventoryAlertWidget";
import { HealthEducationWidget } from "./HealthEducationWidget";

/** Existing authenticated module routes used for card primary navigation. */
export type WidgetHref =
  | "/patients"
  | "/staff"
  | "/schedule"
  | "/bed-board"
  | "/statistics"
  | "/billing"
  | "/alert-rules"
  | "/compliance/audit-logs"
  | "/inventory"
  | "/engagement/education";

export type WidgetKind = "kpi" | "panel";

export interface WidgetDef {
  id: string;
  title: string;
  icon: Icon;
  // Widget props vary; grid always injects href from this registry.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: ComponentType<any>;
  /** Primary navigation destination (existing route only). */
  href: WidgetHref;
  /** Presentational kind — KPI cards suppress non-edit overflow chrome. */
  kind: WidgetKind;
  defaultSize: { w: number; h: number };
  minSize: { w: number; h: number };
  maxSize?: { w: number; h: number };
}

export const WIDGET_REGISTRY: WidgetDef[] = [
  {
    id: "patient-count",
    title: "Total Patients",
    icon: Users,
    href: "/patients",
    kind: "kpi",
    component: PatientCountWidget,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 1 },
  },
  {
    id: "staff-count",
    title: "Total Staff",
    icon: UsersThree,
    href: "/staff",
    kind: "kpi",
    component: StaffCountWidget,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 1 },
  },
  {
    id: "appointments-today",
    title: "Today's Appointments",
    icon: CalendarCheck,
    href: "/schedule",
    kind: "kpi",
    component: AppointmentsTodayWidget,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 1 },
  },
  {
    id: "bed-availability",
    title: "Bed Availability",
    icon: Bed,
    href: "/bed-board",
    kind: "kpi",
    component: BedAvailabilityWidget,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 1 },
  },
  {
    id: "department-occupancy",
    title: "Department Occupancy",
    icon: Buildings,
    href: "/bed-board",
    kind: "panel",
    component: DepartmentOccupancyCard,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 2 },
    maxSize: { w: 2, h: 3 },
  },
  {
    id: "inpatient-overview",
    title: "Inpatient Trend",
    icon: ChartBar,
    href: "/bed-board",
    kind: "panel",
    component: InpatientOverviewCard,
    defaultSize: { w: 2, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 2 },
  },
  {
    id: "average-wait-time",
    title: "Avg. Wait Time",
    icon: Clock,
    href: "/statistics",
    kind: "panel",
    component: AverageWaitTimeCard,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 2 },
  },
  {
    id: "department-revenue",
    title: "Department Revenue",
    icon: Coins,
    href: "/billing",
    kind: "panel",
    component: DepartmentRevenueCard,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 2 },
  },
  {
    id: "alerts-feed",
    title: "Active Alerts",
    icon: Bell,
    href: "/alert-rules",
    kind: "panel",
    component: AlertsFeedWidget,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
  {
    id: "recent-activity",
    title: "Recent Activity",
    icon: Clock,
    href: "/compliance/audit-logs",
    kind: "panel",
    component: RecentActivityWidget,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
  {
    id: "patient-vitals",
    title: "Patient Vitals",
    icon: Heartbeat,
    href: "/patients",
    kind: "panel",
    component: PatientVitalsWidget,
    defaultSize: { w: 2, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 3 },
  },
  {
    id: "medication-history",
    title: "Medication History",
    icon: Pill,
    href: "/patients",
    kind: "panel",
    component: MedicationHistoryWidget,
    defaultSize: { w: 2, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 3 },
  },
  {
    id: "lab-results",
    title: "Lab Results",
    icon: Flask,
    href: "/patients",
    kind: "panel",
    component: LabResultsWidget,
    defaultSize: { w: 2, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 3 },
  },
  {
    id: "inventory-alerts",
    title: "Inventory Alerts",
    icon: Package,
    href: "/inventory",
    kind: "panel",
    component: InventoryAlertWidget,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
  {
    id: "health-education",
    title: "Health Education",
    icon: BookOpen,
    href: "/engagement/education",
    kind: "panel",
    component: HealthEducationWidget,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
];

export const WIDGET_MAP = new Map<string, WidgetDef>(WIDGET_REGISTRY.map((w) => [w.id, w]));
