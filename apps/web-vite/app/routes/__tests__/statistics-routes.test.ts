import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("statistics route source contracts", () => {
  it("statistics route renders the shared reporting dashboard with executive insight strip", () => {
    const source = readRouteSource("_authenticated._admin.statistics.lazy.tsx");

    expect(source).toContain("StatisticsReportsDashboard");
    expect(source).toContain("buildStatisticsReportData");
    expect(source).toContain("statisticsOverviewQueryOptions");
    expect(source).toContain("exportStatisticsReportServerFn");
    expect(source).toContain("downloadStatisticsFile");

    // Executive insight cards merged from former /analytics route
    expect(source).toContain("Collection rate");
    expect(source).toContain("Operational risk");
    expect(source).toContain("Service pressure");
    expect(source).toContain("collectionRate");
    expect(source).toContain("Sparkline");
  });
});
