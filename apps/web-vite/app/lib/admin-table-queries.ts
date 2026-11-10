import {
  patientsListQueryOptions,
  scheduleWindowQueryOptions,
  staffListQueryOptions,
  tasksListQueryOptions,
} from "@khanect/data-layer";
import { istToday, scheduleWindowInput } from "@/components/schedule/schedule-utils";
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

/** The admin schedule opens on today's IST day; this is the exact query it asks for first. */
export function getAdminScheduleTodayWindow() {
  return scheduleWindowInput("day", istToday());
}

export function adminPatientsListQuery() {
  return patientsListQueryOptions(adminTableRuntime, adminPatientsTableInput);
}

export function adminStaffListQuery() {
  return staffListQueryOptions(adminTableRuntime, adminStaffTableInput);
}

export function adminScheduleWindowQuery() {
  return scheduleWindowQueryOptions(adminTableRuntime, getAdminScheduleTodayWindow());
}

export function adminTasksListQuery() {
  return tasksListQueryOptions(adminTableRuntime, { limit: 50, offset: 0 });
}
