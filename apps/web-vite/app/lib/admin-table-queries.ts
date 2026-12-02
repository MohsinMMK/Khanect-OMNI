import {
  patientsListQueryOptions,
  scheduleWindowQueryOptions,
  staffListQueryOptions,
  tasksListQueryOptions,
} from "@khanect/data-layer";
import {
  type ScheduleViewMode,
  anchorFromDayKey,
  istToday,
  scheduleWindowInput,
} from "@/components/schedule/schedule-utils";
import { createWebRuntime } from "./data-layer/runtime";

export const adminTableRuntime = createWebRuntime();

export const adminPatientsTableInput = {
  sortBy: "name" as const,
  sortDirection: "asc" as const,
  limit: 100,
  offset: 0,
};

export const adminStaffTableInput = {
  sortBy: "name" as const,
  sortDirection: "asc" as const,
  limit: 100,
  offset: 0,
};

/** Where the admin schedule opens: its validated `?view=` and `?date=` (a `YYYY-MM-DD` IST day). */
export interface AdminScheduleLocation {
  view?: ScheduleViewMode;
  date?: string;
}

/**
 * The exact query the admin schedule asks for first: the view and day of its deep link, else
 * today's IST day. SchedulePageContent builds its first input the same way.
 */
export function getAdminScheduleWindow({ view = "day", date }: AdminScheduleLocation = {}) {
  return scheduleWindowInput(view, date ? anchorFromDayKey(date) : istToday());
}

export function adminPatientsListQuery() {
  return patientsListQueryOptions(adminTableRuntime, adminPatientsTableInput);
}

export function adminStaffListQuery() {
  return staffListQueryOptions(adminTableRuntime, adminStaffTableInput);
}

export function adminScheduleWindowQuery(location: AdminScheduleLocation = {}) {
  return scheduleWindowQueryOptions(adminTableRuntime, getAdminScheduleWindow(location));
}

export function adminTasksListQuery() {
  return tasksListQueryOptions(adminTableRuntime, { limit: 50, offset: 0 });
}
