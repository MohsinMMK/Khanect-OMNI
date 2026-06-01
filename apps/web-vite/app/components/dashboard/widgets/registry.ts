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
    id: "patient-count",
    title: "Total Patients",
    icon: Users,
    component: PatientCountWidget as ComponentType<unknown>,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 1 },
  },
  {
    id: "staff-count",
    title: "Total Staff",
    icon: UsersThree,
    component: StaffCountWidget as ComponentType<unknown>,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 1 },
  },
  {
    id: "appointments-today",
    title: "Today's Appointments",
    icon: CalendarCheck,
    component: AppointmentsTodayWidget as ComponentType<unknown>,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 1 },
  },
  {
    id: "bed-availability",
    title: "Bed Availability",
    icon: Bed,
    component: BedAvailabilityWidget as ComponentType<unknown>,
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 1 },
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
  {
    id: "alerts-feed",
    title: "Active Alerts",
    icon: Bell,
    component: AlertsFeedWidget as ComponentType<unknown>,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
  {
    id: "recent-activity",
    title: "Recent Activity",
    icon: Clock,
    component: RecentActivityWidget as ComponentType<unknown>,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
  {
    id: "patient-vitals",
    title: "Patient Vitals",
    icon: Heartbeat,
    component: PatientVitalsWidget as ComponentType<unknown>,
    defaultSize: { w: 2, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 3 },
  },
  {
    id: "medication-history",
    title: "Medication History",
    icon: Pill,
    component: MedicationHistoryWidget as ComponentType<unknown>,
    defaultSize: { w: 2, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 3 },
  },
  {
    id: "lab-results",
    title: "Lab Results",
    icon: Flask,
    component: LabResultsWidget as ComponentType<unknown>,
    defaultSize: { w: 2, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 3, h: 3 },
  },
  {
    id: "inventory-alerts",
    title: "Inventory Alerts",
    icon: Package,
    component: InventoryAlertWidget as ComponentType<unknown>,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
  {
    id: "health-education",
    title: "Health Education",
    icon: BookOpen,
    component: HealthEducationWidget as ComponentType<unknown>,
    defaultSize: { w: 1, h: 2 },
    minSize: { w: 1, h: 1 },
    maxSize: { w: 2, h: 3 },
  },
];

export const WIDGET_MAP = new Map<string, WidgetDef>(WIDGET_REGISTRY.map((w) => [w.id, w]));
