import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

function readSourceFile(relativePath: string) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

describe("statistics route boundaries", () => {
  it("keeps the statistics route shell and tab composition on the server", () => {
    expect(readSourceFile("src/app/(dashboard)/statistics/page.tsx")).not.toMatch(
      /^\s*['"]use client['"]/m,
    );
    expect(
      readSourceFile("src/features/statistics/components/overview/OverviewTab.tsx"),
    ).not.toMatch(/^\s*['"]use client['"]/m);
    expect(
      readSourceFile("src/features/statistics/components/operations/OperationsTab.tsx"),
    ).not.toMatch(/^\s*['"]use client['"]/m);
    expect(
      readSourceFile("src/features/statistics/components/financial/FinancialTab.tsx"),
    ).not.toMatch(/^\s*['"]use client['"]/m);
    expect(
      readSourceFile("src/features/statistics/components/clinical/ClinicalTab.tsx"),
    ).not.toMatch(/^\s*['"]use client['"]/m);
  });

  it("lazy-loads the chart-heavy statistics panels as client-only islands", () => {
    const overviewPanelsSource = readSourceFile(
      "src/features/statistics/components/overview/OverviewChartPanels.tsx",
    );
    const operationsPanelsSource = readSourceFile(
      "src/features/statistics/components/operations/OperationsChartPanels.tsx",
    );
    const financialPanelsSource = readSourceFile(
      "src/features/statistics/components/financial/FinancialChartPanels.tsx",
    );
    const clinicalPanelsSource = readSourceFile(
      "src/features/statistics/components/clinical/ClinicalChartPanels.tsx",
    );

    for (const source of [
      overviewPanelsSource,
      operationsPanelsSource,
      financialPanelsSource,
      clinicalPanelsSource,
    ]) {
      expect(source).toMatch(/^\s*['"]use client['"]/m);
      expect(source).toContain("dynamic(");
      expect(source).toContain("ssr: false");
    }

    expect(overviewPanelsSource).toContain("import('./KeyTrendChart')");
    expect(overviewPanelsSource).toContain("import('./DepartmentOverviewChart')");
    expect(operationsPanelsSource).toContain("import('./BedOccupancyChart')");
    expect(operationsPanelsSource).toContain("import('./PatientFlowCard')");
    expect(operationsPanelsSource).toContain("import('./DepartmentLoadChart')");
    expect(financialPanelsSource).toContain("import('./RevenueTrendChart')");
    expect(financialPanelsSource).toContain("import('./CostAnalysisChart')");
    expect(financialPanelsSource).toContain("import('./InsuranceClaimsCard')");
    expect(clinicalPanelsSource).toContain("import('./ReadmissionChart')");
    expect(clinicalPanelsSource).toContain("import('./DiagnosisTrendsChart')");
    expect(clinicalPanelsSource).toContain("import('./TreatmentSuccessCard')");
  });
});
