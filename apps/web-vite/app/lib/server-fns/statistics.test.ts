import { describe, expect, it } from "vite-plus/test";
import {
  reportHistoryQueryOptions,
  statisticsOverviewQueryOptions,
  statisticsKeys,
} from "./statistics";

describe("statistics query options", () => {
  it("keeps the stable overview query key", () => {
    expect(statisticsKeys.overview()).toEqual(["statistics", "overview"]);
    expect(statisticsOverviewQueryOptions.queryKey).toEqual(["statistics", "overview"]);
    expect(statisticsOverviewQueryOptions.staleTime).toBe(30_000);
  });

  it("exposes a stable report history query key", () => {
    expect(statisticsKeys.history()).toEqual(["statistics", "history"]);
    expect(reportHistoryQueryOptions.queryKey).toEqual(["statistics", "history"]);
    expect(reportHistoryQueryOptions.staleTime).toBe(30_000);
  });
});
