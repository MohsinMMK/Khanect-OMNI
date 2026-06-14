import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../..");

function readRepoFile(...segments: string[]) {
  return readFileSync(path.resolve(repoRoot, ...segments), "utf8");
}

describe("facilities operations frontend coverage", () => {
  it("bridges supported facilities read endpoints through TanStack server functions", () => {
    const source = readRepoFile("apps/web-vite/app/lib/server-fns/facilities.ts");

    for (const endpoint of [
      "/inpatient/facilities-housekeeping-roster",
      "/inpatient/facilities-room-cleaning",
      "/inpatient/facilities-infection-control",
      "/inpatient/facilities-linen-management",
      "/inpatient/facilities-hvac-monitoring",
    ]) {
      expect(source).toContain(endpoint);
    }

    expect(source).toContain("createServerFn");
    expect(source).toContain("createAuthorizationMiddleware");
    expect(source).toContain('action: "facilities.read"');
    expect(source).toContain("encoreFetch");
    expect(source).not.toContain("localhost:");
  });

  it("replaces provider facilities placeholders with data-backed worklists", () => {
    const routeFiles = [
      "apps/web-vite/app/routes/_authenticated._provider.facilities.housekeeping-roster.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.facilities.room-cleaning.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.facilities.infection-control.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.facilities.linen-management.lazy.tsx",
      "apps/web-vite/app/routes/_authenticated._provider.facilities.hvac-monitoring.lazy.tsx",
    ];

    for (const routeFile of routeFiles) {
      const source = readRepoFile(routeFile);
      expect(source).toContain("FacilitiesOperationsWorklist");
      expect(source).toContain("useQuery");
      expect(source).not.toContain("// @ts-nocheck");
      expect(source).not.toContain("Description.");
    }
  });
});
