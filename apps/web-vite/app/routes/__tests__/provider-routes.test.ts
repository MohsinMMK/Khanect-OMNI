import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("provider route source contracts", () => {
  it("provider dashboard uses shared schedule contract fields", () => {
    const source = readRouteSource("_authenticated._provider.provider.lazy.tsx");

    expect(source).toContain("scheduleWindowQueryOptions");
    expect(source).toContain("scheduledAt");
    expect(source).not.toContain("patient_name");
    expect(source).not.toContain("start_time");
  });

  it("provider dashboard composes schedule, tasks, alerts, and tenant identity", () => {
    const source = readRouteSource("_authenticated._provider.provider.lazy.tsx");

    expect(source).toContain("useTenantSessionQuery");
    expect(source).toContain("tasksListQueryOptions");
    expect(source).toContain("alertsListQueryOptions");
    expect(source).toContain("Clinical worklist");
    expect(source).toContain("Task stream");
    expect(source).toContain("Smart alerts");
    expect(source).toContain("TabsList");
    expect(source).toContain("Empty");
  });

  it("provider schedule reuses the shared calendar surface in provider mode", () => {
    const source = readRouteSource("_authenticated._provider.provider_.schedule.lazy.tsx");

    expect(source).toContain("SchedulePageContent");
    expect(source).toContain('surface="provider"');
    expect(source).not.toContain("eventsByDay");
    expect(source).not.toContain("No appointments this week");
  });

  it("provider schedule route is not nested under the provider dashboard page", () => {
    const routeTree = readFileSync(path.resolve(__dirname, "..", "..", "routeTree.gen.ts"), "utf8");

    expect(routeTree).toContain("AuthenticatedProviderProviderScheduleRoute");
    expect(routeTree).not.toMatch(
      /AuthenticatedProviderProviderScheduleRoute[\s\S]*?getParentRoute:\s*\(\)\s*=>\s*AuthenticatedProviderProviderRoute/,
    );
  });

  it("provider patient detail route validates params with Valibot UUID parsing", () => {
    const source = readRouteSource("_authenticated._provider.provider_.patients_.$id.tsx");

    expect(source).toContain("v.uuid()");
    expect(source).toContain("safeParse");
    expect(source).toContain("ensureQueryData");
  });

  it("provider patient detail loader prefetches every query rendered by the detail page", () => {
    const loaderSource = readRouteSource("_authenticated._provider.provider_.patients_.$id.tsx");

    expect(loaderSource).toContain("patientRecordQueryOptions");
    expect(loaderSource).toContain("patientMedicationsListQueryOptions");
    expect(loaderSource).toContain("patientBillingSummaryQueryOptions");
  });

  it("provider patient directory navigates rows to the full patient record page", () => {
    const source = readRouteSource("_authenticated._provider.provider_.patients.lazy.tsx");

    expect(source).toContain("useNavigate");
    expect(source).toContain("onNavigate");
    expect(source).toContain("/provider/patients/$id");
    expect(source).not.toContain("PatientViewSheet");
  });

  it("provider patient detail renders the clinical workspace surface", () => {
    const source = readRouteSource("_authenticated._provider.provider_.patients_.$id.lazy.tsx");

    expect(source).toContain("patientRecordQueryOptions");
    expect(source).toContain("PatientWorkspace");
    expect(source).toContain("patientMedicationsListQueryOptions");
    expect(source).not.toContain("ClinicalNotesTab");
  });
});
