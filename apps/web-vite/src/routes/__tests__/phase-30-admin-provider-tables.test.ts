import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

function read(relativePath: string) {
  return readFileSync(new URL(relativePath, import.meta.url), "utf8");
}

describe("phase 30 admin/provider table wave", () => {
  it("keeps patient table screens responsive and table-driven", () => {
    const patientsTable = read("../../components/tables/patients-table.tsx");
    const adminPatientsRoute = read("../_authenticated._admin.patients.tsx");
    const providerPatientsRoute = read("../_authenticated._provider.provider.patients.tsx");
    const adminPatientsLazy = read("../_authenticated._admin.patients.lazy.tsx");
    const providerPatientsLazy = read("../_authenticated._provider.provider.patients.lazy.tsx");

    expect(patientsTable).toContain("useReactTable");
    expect(patientsTable).toContain("useVirtualizer");
    expect(patientsTable).toContain("md:hidden");
    expect(patientsTable).toContain("hidden md:block");
    expect(adminPatientsRoute).toContain("ensureQueryData");
    expect(providerPatientsRoute).toContain("ensureQueryData");
    expect(adminPatientsLazy).toContain("PatientDataTable");
    expect(adminPatientsLazy).toContain("useSuspenseQuery");
    expect(providerPatientsLazy).toContain("PatientsTable");
  });

  it("keeps staff and schedule screens responsive and table-driven", () => {
    const staffTable = read("../../components/tables/staff-table.tsx");
    const scheduleTable = read("../../components/tables/schedule-table.tsx");
    const staffRoute = read("../_authenticated._admin.staff.tsx");
    const scheduleRoute = read("../_authenticated._admin.schedule.tsx");
    const staffLazy = read("../_authenticated._admin.staff.lazy.tsx");
    const scheduleLazy = read("../_authenticated._admin.schedule.lazy.tsx");

    expect(staffTable).toContain("useReactTable");
    expect(staffTable).toContain("manualPagination");
    expect(staffTable).toContain("md:hidden");
    expect(scheduleTable).toContain("useReactTable");
    expect(scheduleTable).toContain("useVirtualizer");
    expect(scheduleTable).toContain("md:hidden");
    expect(scheduleTable).toContain("hidden md:block");
    expect(staffRoute).toContain("ensureQueryData");
    expect(scheduleRoute).toContain("ensureQueryData");
    expect(staffLazy).toContain("StaffDataTable");
    expect(staffLazy).toContain("useSuspenseQuery");
    expect(scheduleLazy).toContain("ScheduleTable");
  });
});
