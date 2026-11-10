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

  it("does not render empty patient filter chip spacing when no filters are active", () => {
    const adminPatientsLazy = read("../_authenticated._admin.patients.lazy.tsx");

    expect(adminPatientsLazy).toContain("activeFilterLabels.length > 0 ? (");
    expect(adminPatientsLazy).not.toContain('<div className="flex flex-wrap items-center gap-2">\\n        {activeFilterLabels.length > 0');
  });

  it("keeps patient status tabs label-only in the compact toolbar", () => {
    const patientStatusTabs = read("../../components/patient/PatientStatusTabs.tsx");
    const adminPatientsLazy = read("../_authenticated._admin.patients.lazy.tsx");

    expect(patientStatusTabs).not.toContain("counts?:");
    expect(patientStatusTabs).not.toContain("counts?.[tab.value]");
    expect(adminPatientsLazy).not.toContain("counts={counts}");
  });

  it("does not render a standalone patient export button in the toolbar", () => {
    const adminPatientsLazy = read("../_authenticated._admin.patients.lazy.tsx");

    expect(adminPatientsLazy).not.toContain('data-testid="export-patients-csv"');
  });

  it("keeps patient toolbar controls on the same compact height", () => {
    const patientToolbar = read("../../components/patient/PatientToolbar.tsx");
    const viewToggle = read("../../components/staff/ViewToggle.tsx");

    // coss InputGroup carries the width; the search icon is an addon, not padding on the input.
    expect(patientToolbar).toContain('<InputGroup className="w-[200px] lg:w-[280px]">');
    expect(patientToolbar).not.toContain("pl-9");
    expect(patientToolbar).not.toContain("h-10");
    expect(patientToolbar).toContain('className="gap-2"');
    expect(viewToggle).toContain("h-9");
    expect(viewToggle).toContain("p-0.5");
  });

  it("does not keep unsupported patient filters in route state or chips", () => {
    const adminPatientsLazy = read("../_authenticated._admin.patients.lazy.tsx");
    const patientFilters = read("../../lib/patients/patient-filters.ts");

    expect(patientFilters).not.toContain("department?:");
    expect(patientFilters).not.toContain("priority?:");
    expect(patientFilters).not.toContain('status?: "active"');
    expect(adminPatientsLazy).not.toContain("filters.department");
    expect(adminPatientsLazy).not.toContain("filters.priority");
    expect(adminPatientsLazy).not.toContain("filters.status");
    expect(adminPatientsLazy).not.toContain("source.department");
    expect(adminPatientsLazy).not.toContain("source.priority");
    expect(adminPatientsLazy).not.toContain("source.status");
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
    expect(scheduleRoute).toContain("validateSearch");
    expect(scheduleRoute).toContain("date?: string");
    expect(scheduleRoute).toContain('view?: "day" | "week" | "month"');
    expect(scheduleRoute).toContain("eventId?: string");
    expect(staffTable).toContain("keepPreviousData");
    expect(staffLazy).toContain("StaffDataTable");
    expect(staffLazy).toContain("useSuspenseQuery");
    expect(scheduleLazy).toContain("SchedulePageContent");
    expect(scheduleLazy).not.toContain("ShiftCalendar");
    expect(scheduleLazy).toContain("initialDate");
    expect(scheduleLazy).toContain("initialView");
    expect(scheduleLazy).toContain("initialSelectedEventId");
  });
});
