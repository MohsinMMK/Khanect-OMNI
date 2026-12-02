import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return { ...actual, createFileRoute: () => (options: unknown) => ({ options }) };
});
vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return { ...actual, scheduleWindowQueryOptions: (_runtime: unknown, input: unknown) => ({ input }) };
});
vi.mock("../../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));

import { Route as FacilitiesRoute } from "../_authenticated._facilities.facilities.schedule";
import { Route as FulfillmentRoute } from "../_authenticated._fulfillment.fulfillment.schedule";
import { Route as ProviderRoute } from "../_authenticated._provider.provider_.schedule";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, "..", file), "utf8");

describe("facilities and fulfillment schedules (Stage 6)", () => {
  const surfaces = [
    {
      lazy: "_authenticated._facilities.facilities.schedule.lazy.tsx",
      loader: "_authenticated._facilities.facilities.schedule.tsx",
    },
    {
      lazy: "_authenticated._fulfillment.fulfillment.schedule.lazy.tsx",
      loader: "_authenticated._fulfillment.fulfillment.schedule.tsx",
    },
  ];

  it.each(surfaces)("$lazy shows the shared kloq week page instead of a hand-built grid", ({ lazy }) => {
    const source = read(lazy);
    expect(source).toContain("<WeekSchedulePage");
    expect(source).not.toMatch(/eventsByDay|grid-cols-7|dayNames|\.map\(\(event\)/);
  });

});

type Loader = (args: { context: { queryClient: { ensureQueryData: (o: { input: unknown }) => unknown } } }) => Promise<unknown>;

/** Runs a route loader and returns the query input it prefetched. */
async function prefetchedInput(route: unknown): Promise<unknown> {
  const ensureQueryData = vi.fn(async () => undefined);
  const { loader } = (route as { options: { loader: Loader } }).options;
  await loader({ context: { queryClient: { ensureQueryData } } });
  expect(ensureQueryData).toHaveBeenCalledTimes(1);
  return (ensureQueryData.mock.calls[0] as unknown as [{ input: unknown }])[0].input;
}

/**
 * Loaders may run on a UTC server: the week they prefetch is the IST week, as on the client.
 * Sat 14 Nov 20:00Z is Sun 15 Nov 01:30 IST, so the week is Sun 15 – Sat 21 Nov, IST midnights.
 */
describe("schedule route loaders prefetch the IST week the page opens on", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-14T20:00:00.000Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const WEEK = { from: "2026-11-14T18:30:00.000Z", to: "2026-11-21T18:30:00.000Z" };

  it.each([
    ["facilities", FacilitiesRoute],
    ["fulfillment", FulfillmentRoute],
  ])("%s prefetches the week window WeekSchedulePage first asks for", async (_name, route) => {
    expect(await prefetchedInput(route)).toEqual(WEEK);
  });

  it("provider prefetches the exact input the provider week first asks for", async () => {
    expect(await prefetchedInput(ProviderRoute)).toEqual({
      ...WEEK,
      sortBy: "scheduledAt",
      sortDirection: "asc",
      limit: 200,
      offset: 0,
    });
  });
});
