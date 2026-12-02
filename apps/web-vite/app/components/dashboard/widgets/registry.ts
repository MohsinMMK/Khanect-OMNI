import type { ComponentType } from "react";
import {
  BedIcon,
  BellIcon,
  BookOpenIcon,
  Building2Icon,
  CalendarCheckIcon,
  ChartColumnIcon,
  ClockIcon,
  CoinsIcon,
  FlaskConicalIcon,
  HeartPulseIcon,
  IdCardLanyardIcon,
  type LucideIcon,
  PackageIcon,
  PillIcon,
  UsersIcon,
} from "lucide-react";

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
  icon: LucideIcon;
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
    icon: UsersIcon,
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
    icon: IdCardLanyardIcon,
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
    icon: CalendarCheckIcon,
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
    icon: BedIcon,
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
    icon: Building2Icon,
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
    icon: ChartColumnIcon,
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
    icon: ClockIcon,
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
    icon: CoinsIcon,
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
    icon: BellIcon,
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
    icon: ClockIcon,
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
    icon: HeartPulseIcon,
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
    icon: PillIcon,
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
    icon: FlaskConicalIcon,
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
    icon: PackageIcon,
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
    icon: BookOpenIcon,
    href: "/engagement/education",
    kind: "panel",
    component: HealthEducationWidget,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
];

export const WIDGET_MAP = new Map<string, WidgetDef>(WIDGET_REGISTRY.map((w) => [w.id, w]));
