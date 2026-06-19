import {
  patientsListQueryOptions,
  scheduleWindowQueryOptions,
  staffListQueryOptions,
  tasksListQueryOptions,
} from "@khanect/data-layer";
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

export function getAdminScheduleTodayWindow() {
  const now = new Date();
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(now);
  dayEnd.setHours(23, 59, 59, 999);
  return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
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
