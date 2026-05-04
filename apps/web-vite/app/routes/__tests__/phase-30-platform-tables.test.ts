import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";

function read(relativePath: string) {
  return readFileSync(new URL(relativePath, import.meta.url), "utf8");
}

describe("phase 30 platform table wave", () => {
  it("keeps the platform overview and hospitals screen table-driven", () => {
    const overviewRoute = read("../_platform.platform.lazy.tsx");
    const hospitalsRoute = read("../_platform.platform.hospitals.tsx");
    const hospitalsLazy = read("../_platform.platform.hospitals.lazy.tsx");
    const hospitalsTable = read("../../components/tables/platform-hospitals-table.tsx");

    expect(overviewRoute).toContain("PlatformHospitalsTable");
    expect(hospitalsRoute).toContain("ensureQueryData");
    expect(hospitalsLazy).toContain("PlatformHospitalsTable");
    expect(hospitalsTable).toContain("useReactTable");
    expect(hospitalsTable).toContain("md:hidden");
  });

  it("keeps the platform users and hospital detail tables responsive", () => {
    const usersRoute = read("../_platform.platform.users.tsx");
    const usersLazy = read("../_platform.platform.users.lazy.tsx");
    const usersTable = read("../../components/tables/platform-users-table.tsx");
    const hospitalDetailRoute = read("../_platform.platform.hospitals.$id.tsx");
    const hospitalDetailLazy = read("../_platform.platform.hospitals.$id.lazy.tsx");
    const hospitalUsersTable = read("../../components/tables/platform-hospital-users-table.tsx");

    expect(usersRoute).toContain("ensureQueryData");
    expect(usersLazy).toContain("PlatformUsersTable");
    expect(usersTable).toContain("useReactTable");
    expect(usersTable).toContain("useVirtualizer");
    expect(usersTable).toContain("md:hidden");
    expect(hospitalDetailRoute).toContain("ensureQueryData");
    expect(hospitalDetailLazy).toContain("PlatformHospitalUsersTable");
    expect(hospitalDetailLazy).toContain("updatePlatformHospitalServerFn");
    expect(hospitalDetailLazy).toContain("toggleHospitalStatusServerFn");
    expect(hospitalDetailLazy).toContain("createPlatformHospitalUserServerFn");
    expect(hospitalDetailLazy).toContain("handleToggleStatus");
    expect(hospitalDetailLazy).toContain("handleSaveEdit");
    expect(hospitalDetailLazy).toContain("handleAddUser");
    expect(hospitalDetailLazy).toContain("Send Invite");
    expect(hospitalDetailLazy).toContain("Sheet");
    expect(hospitalUsersTable).toContain("TableHead");
  });
});
