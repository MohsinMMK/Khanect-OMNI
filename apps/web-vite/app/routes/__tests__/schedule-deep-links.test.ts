import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

/**
 * The admin schedule's `?date=&view=` deep link and the provider dashboard's "today": both route
 * loaders prefetch exactly the IST window their page asks for first.
 */

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return { ...actual, createFileRoute: () => (options: unknown) => ({ options }) };
});
vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    scheduleWindowQueryOptions: (_runtime: unknown, input: unknown) => ({ kind: "schedule", input }),
    tasksListQueryOptions: (_runtime: unknown, input: unknown) => ({ kind: "tasks", input }),
    alertsListQueryOptions: (_runtime: unknown, input: unknown) => ({ kind: "alerts", input }),
  };
});
vi.mock("../../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));
const prefetchAdminSchedule = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("../../lib/admin-route-prefetch", () => ({ prefetchAdminSchedule }));

import { Route as AdminScheduleRoute } from "../_authenticated._admin.schedule";
import { Route as ProviderDashboardRoute } from "../_authenticated._provider.provider";

interface RouteOptions {
  validateSearch: (search: Record<string, unknown>) => Record<string, unknown>;
  loaderDeps: (args: { search: Record<string, unknown> }) => Record<string, unknown>;
  loader: (args: { context: { queryClient: unknown }; deps?: unknown }) => Promise<unknown>;
}
const admin = (AdminScheduleRoute as unknown as { options: RouteOptions }).options;
const read = (file: string) => readFileSync(resolve(import.meta.dirname, "..", file), "utf8");

describe("admin schedule ?date= validation (one strict parser)", () => {
  it("keeps a real day, a known view and an event id", () => {
    expect(admin.validateSearch({ date: "2026-11-12", view: "week", eventId: "evt-1" })).toEqual({
      date: "2026-11-12",
      view: "week",
      eventId: "evt-1",
    });
  });

  it.each(["2026-02-31", "2026-02-29", "2026-04-31", "2026-13-01", "2026-11-1", "tomorrow", 20261112])(
    "drops the impossible or malformed date %j instead of rolling it into another day",
    (date) => {
      expect(admin.validateSearch({ date })).toEqual({});
    },
  );

  it("drops unknown views and blank event ids", () => {
    expect(admin.validateSearch({ view: "timeline", eventId: "  " })).toEqual({});
  });

  it("parses dates only through schedule-utils' parseDayKey, with no local copy", () => {
    const route = read("_authenticated._admin.schedule.tsx");
    const lazy = read("_authenticated._admin.schedule.lazy.tsx");
    expect(route).toContain("parseDayKey");
    for (const source of [route, lazy]) {
      expect(source).not.toMatch(/function (isDateString|parseScheduleDate)/);
      expect(source).not.toContain("T00:00:00");
    }
    expect(lazy).toContain("anchorFromDayKey");
  });
});

describe("admin schedule loader follows the deep link", () => {
  beforeEach(() => prefetchAdminSchedule.mockClear());

  it("depends on the view and date only, not the open event", () => {
    expect(admin.loaderDeps({ search: { date: "2026-03-04", view: "week", eventId: "evt-1" } })).toEqual({
      date: "2026-03-04",
      view: "week",
    });
    expect(admin.loaderDeps({ search: {} })).toEqual({ date: undefined, view: undefined });
  });

  it("prefetches the deep link's window", async () => {
    const queryClient = {};
    await admin.loader({ context: { queryClient }, deps: { date: "2026-03-04", view: "week" } });
    expect(prefetchAdminSchedule).toHaveBeenCalledWith(queryClient, { date: "2026-03-04", view: "week" });
  });

  it("prefetches today's day view without a deep link", async () => {
    const queryClient = {};
    await admin.loader({ context: { queryClient }, deps: { date: undefined, view: undefined } });
    expect(prefetchAdminSchedule).toHaveBeenCalledWith(queryClient, { date: undefined, view: undefined });
  });
});

describe("provider dashboard loader prefetches today's IST day", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    // 20:00Z on Wed 11 Nov is 01:30 on Thu 12 Nov in Kolkata: a UTC server's "today" is still the 11th.
    vi.setSystemTime(new Date("2026-11-11T20:00:00.000Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("asks for IST 00:00 to IST 00:00 of the IST day, as the dashboard does", async () => {
    const ensureQueryData = vi.fn(async () => undefined);
    const { loader } = (ProviderDashboardRoute as unknown as { options: RouteOptions }).options;
    await loader({ context: { queryClient: { ensureQueryData } } });

    const schedule = (ensureQueryData.mock.calls as unknown as Array<[{ kind: string; input: unknown }]>)
      .map(([options]) => options)
      .find((options) => options.kind === "schedule");
    expect(schedule?.input).toEqual({
      from: "2026-11-11T18:30:00.000Z",
      to: "2026-11-12T18:30:00.000Z",
      sortBy: "scheduledAt",
      sortDirection: "asc",
      limit: 200,
      offset: 0,
    });
  });

  it("shares the window with the dashboard and keeps no machine-zone copy", () => {
    const route = read("_authenticated._provider.provider.tsx");
    const lazy = read("_authenticated._provider.provider.lazy.tsx");
    for (const source of [route, lazy]) {
      expect(source).toContain('scheduleWindowInput("day", istToday())');
      expect(source).not.toContain("getTodayWindow");
      expect(source).not.toContain("setHours(");
    }
  });
});
