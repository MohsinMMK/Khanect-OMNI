import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("statistics and analytics route source contracts", () => {
  it("statistics route renders the shared reporting dashboard from the reporting mapper", () => {
    const source = readRouteSource("_authenticated._admin.statistics.lazy.tsx");

    expect(source).toContain("StatisticsReportsDashboard");
    expect(source).toContain("buildStatisticsReportData");
    expect(source).toContain("statisticsOverviewQueryOptions");
    expect(source).toContain("exportStatisticsReportServerFn");
    expect(source).toContain("downloadStatisticsFile");
  });

  it("analytics route keeps an executive wrapper and links back to detailed reports", () => {
    const source = readRouteSource("_authenticated._admin.analytics.lazy.tsx");

    expect(source).toContain("Analytics");
    expect(source).toContain('to="/statistics"');
    expect(source).toContain("StatisticsReportsDashboard");
    expect(source).toContain("downloadStatisticsFile");
  });
});
