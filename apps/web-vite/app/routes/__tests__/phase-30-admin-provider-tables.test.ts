import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";

function read(relativePath: string) {
  return readFileSync(new URL(relativePath, import.meta.url), "utf8");
}

describe("phase 30 admin/provider table wave", () => {
  it("keeps patient table screens responsive and table-driven", () => {
    const patientsTable = read("../../components/tables/patients-table.tsx");
    const adminPatientsRoute = read("../_authenticated._admin.patients.tsx");
    const providerPatientsRoute = read("../_authenticated._provider.provider_.patients.tsx");
    const adminPatientsLazy = read("../_authenticated._admin.patients.lazy.tsx");
    const providerPatientsLazy = read("../_authenticated._provider.provider_.patients.lazy.tsx");

    expect(patientsTable).toContain("useReactTable");
    expect(patientsTable).toContain("useVirtualizer");
    expect(patientsTable).toContain("md:hidden");
    expect(patientsTable).toContain("hidden md:block");
    expect(adminPatientsRoute).toContain('ssr: "data-only"');
    expect(adminPatientsRoute).toContain("prefetchAdminPatients");
    expect(providerPatientsRoute).toContain("ensureQueryData");
    expect(adminPatientsLazy).toContain("PatientDataTable");
    expect(adminPatientsLazy).toContain("useSuspenseQuery");
    expect(providerPatientsLazy).toContain("PatientsTable");
  });

  it("keeps staff table responsive and the schedule screen calendar-driven", () => {
    const staffTable = read("../../components/tables/staff-table.tsx");
    const schedulePage = read("../../components/schedule/SchedulePageContent.tsx");
    const dayView = read("../../components/schedule/DayTimelineView.tsx");
    const weekView = read("../../components/schedule/WeekTimelineView.tsx");
    const monthView = read("../../components/schedule/MonthTimelineView.tsx");
    const staffRoute = read("../_authenticated._admin.staff.tsx");
    const scheduleRoute = read("../_authenticated._admin.schedule.tsx");
    const staffLazy = read("../_authenticated._admin.staff.lazy.tsx");
    const scheduleLazy = read("../_authenticated._admin.schedule.lazy.tsx");

    expect(staffTable).toContain("useReactTable");
    expect(staffTable).toContain("manualPagination");
    expect(staffTable).toContain("md:hidden");
    expect(schedulePage).toContain("scheduleWindowQueryOptions");
    expect(schedulePage).toContain("DayTimelineView");
    expect(schedulePage).toContain("WeekTimelineView");
    expect(schedulePage).toContain("MonthTimelineView");
    expect(dayView).toContain("layoutDayEvents");
    expect(weekView).toContain("getWeekDays");
    expect(monthView).toContain("getMonthGridDays");
    expect(staffRoute).toContain('ssr: "data-only"');
    expect(staffRoute).toContain("prefetchAdminStaff");
    expect(scheduleRoute).toContain('ssr: "data-only"');
    expect(scheduleRoute).toContain("prefetchAdminSchedule");
    expect(staffTable).toContain("keepPreviousData");
    expect(staffLazy).toContain("StaffDataTable");
    expect(staffLazy).toContain("useSuspenseQuery");
    expect(scheduleLazy).toContain("ShiftCalendar");
  });
});
