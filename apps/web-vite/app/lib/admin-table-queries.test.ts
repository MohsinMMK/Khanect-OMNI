import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { istToday, scheduleWindowInput } from "@/components/schedule/schedule-utils";
import { adminScheduleWindowQuery, adminTableRuntime } from "./admin-table-queries";

describe("adminScheduleWindowQuery", () => {
  afterEach(() => vi.useRealTimers());

  it("prefetches exactly the query the admin schedule asks for first: today's IST day", () => {
    // 20:00 UTC on 11 Nov is already 12 Nov in India.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-11T20:00:00.000Z"));

    const prefetched = adminScheduleWindowQuery().queryKey;
    expect(prefetched).toEqual(
      scheduleWindowQueryOptions(adminTableRuntime, scheduleWindowInput("day", istToday())).queryKey,
    );
    expect(JSON.stringify(prefetched)).toContain('"from":"2026-11-11T18:30:00.000Z"');
    expect(JSON.stringify(prefetched)).toContain('"to":"2026-11-12T18:30:00.000Z"');
  });
});
