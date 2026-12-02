import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import {
  anchorFromDayKey,
  istToday,
  scheduleWindowInput,
} from "@/components/schedule/schedule-utils";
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

describe("adminScheduleWindowQuery for a deep link", () => {
  afterEach(() => vi.useRealTimers());

  it("prefetches the deep link's view and IST day, not today", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-11T20:00:00.000Z"));

    const key = JSON.stringify(adminScheduleWindowQuery({ view: "week", date: "2026-03-04" }).queryKey);
    // Wed 4 Mar 2026: the week Sun 1 – Sat 7 Mar, as IST midnights.
    expect(key).toContain('"from":"2026-02-28T18:30:00.000Z"');
    expect(key).toContain('"to":"2026-03-07T18:30:00.000Z"');
  });

  it("is the same query SchedulePageContent asks for first", () => {
    expect(adminScheduleWindowQuery({ view: "month", date: "2026-11-20" }).queryKey).toEqual(
      scheduleWindowQueryOptions(
        adminTableRuntime,
        scheduleWindowInput("month", anchorFromDayKey("2026-11-20")),
      ).queryKey,
    );
  });

  it("defaults the view to day and the date to today's IST day", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-11T20:00:00.000Z"));

    expect(adminScheduleWindowQuery({ view: "day" }).queryKey).toEqual(adminScheduleWindowQuery().queryKey);
    expect(adminScheduleWindowQuery({ date: "2026-11-12" }).queryKey).toEqual(
      adminScheduleWindowQuery().queryKey,
    );
  });
});
