import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { ScheduleEvent, ScheduleWindowInput } from "@khanect/data-layer";

/**
 * The schedule's query window against what kloq shows, on a real QueryClient. Expected windows
 * are written out by hand (IST midnight of day D is 18:30Z on D-1; Nov 2026 starts on a Sunday).
 */

const state = vi.hoisted(() => ({
  inputs: [] as Array<{ from: string; to: string; status?: string[] }>,
  /** Inputs whose query never settles, to watch what the page shows while one loads. */
  pending: new Set<string>(),
  calendarMounts: 0,
  calendar: null as null | { view: string; date: Date; onDateChange?: (date: Date) => void },
}));

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    useTenantSessionQuery: () => ({ data: { tenantId: "tenant-123" }, isLoading: false }),
    useSetScheduleEventStatusMutation: () => ({
      mutate: vi.fn(),
      mutateAsync: vi.fn(),
      isPending: false,
      variables: null,
      error: null,
      reset: vi.fn(),
    }),
    scheduleFormOptionsQueryOptions: () => ({
      queryKey: ["schedule-form-options"],
      queryFn: async () => ({ patients: [], providers: [] }),
    }),
    scheduleWindowQueryOptions: (_runtime: unknown, input: ScheduleWindowInput) => ({
      queryKey: ["schedule-window", input],
      queryFn: () => {
        state.inputs.push(input);
        if (state.pending.has(JSON.stringify(input.status ?? null))) return new Promise(() => {});
        return Promise.resolve({ events: [] as ScheduleEvent[], warning: undefined });
      },
    }),
  };
});
vi.mock("../../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));

vi.mock("./ScheduleHeader", () => ({
  ScheduleHeader: (props: { onStatusChange: (status: string) => void }) => (
    <button type="button" onClick={() => props.onStatusChange("cancelled")}>
      Only cancelled
    </button>
  ),
}));
vi.mock("./ScheduleStats", () => ({ ScheduleStats: () => null }));
vi.mock("./AppointmentDetailSheet", () => ({ AppointmentDetailSheet: () => null }));
vi.mock("./ScheduleCalendar", () => ({
  ScheduleCalendar: (props: NonNullable<typeof state.calendar>) => {
    state.calendar = props;
    React.useEffect(() => {
      state.calendarMounts += 1;
    }, []);
    return <div data-testid="schedule-calendar" />;
  },
}));

import { SchedulePageContent } from "./SchedulePageContent";

function renderPage(props: React.ComponentProps<typeof SchedulePageContent>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SchedulePageContent {...props} />
    </QueryClientProvider>,
  );
}

const lastWindow = () => {
  const input = state.inputs.at(-1);
  return input ? { from: input.from, to: input.to } : undefined;
};

describe("SchedulePageContent query window", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    // 20:00Z on Wed 11 Nov is 01:30 on Thu 12 Nov in Kolkata.
    vi.setSystemTime(new Date("2026-11-11T20:00:00.000Z"));
    state.inputs = [];
    state.pending = new Set();
    state.calendarMounts = 0;
    state.calendar = null;
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens on today's IST date and fetches that IST day", async () => {
    renderPage({ surface: "admin" });

    await screen.findByTestId("schedule-calendar");
    const date = state.calendar!.date;
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 10, 12]);
    expect(lastWindow()).toEqual({ from: "2026-11-11T18:30:00.000Z", to: "2026-11-12T18:30:00.000Z" });
  });

  it("fetches exactly the week kloq draws: Sun 8 – Sat 14 Nov", async () => {
    renderPage({ surface: "provider", initialDate: new Date(2026, 10, 11) });

    await screen.findByTestId("schedule-calendar");
    expect(state.calendar!.view).toBe("week");
    expect(lastWindow()).toEqual({ from: "2026-11-07T18:30:00.000Z", to: "2026-11-14T18:30:00.000Z" });
  });

  it("fetches kloq's whole 42-day month grid: Sun 1 Nov – Sat 12 Dec", async () => {
    renderPage({ surface: "admin", initialView: "month", initialDate: new Date(2026, 10, 11) });

    await screen.findByTestId("schedule-calendar");
    expect(lastWindow()).toEqual({ from: "2026-10-31T18:30:00.000Z", to: "2026-12-12T18:30:00.000Z" });
  });

  it("moves the window with dates kloq hands back", async () => {
    renderPage({ surface: "provider", initialDate: new Date(2026, 10, 11) });
    await screen.findByTestId("schedule-calendar");

    await act(async () => state.calendar!.onDateChange?.(new Date(2026, 11, 2)));
    expect(lastWindow()).toEqual({ from: "2026-11-28T18:30:00.000Z", to: "2026-12-05T18:30:00.000Z" });
  });

  it("keeps the calendar mounted while a filtered window loads", async () => {
    const user = userEvent.setup();
    state.pending.add(JSON.stringify(["cancelled"]));
    renderPage({ surface: "admin" });
    await screen.findByTestId("schedule-calendar");
    expect(state.calendarMounts).toBe(1);

    await user.click(screen.getByRole("button", { name: "Only cancelled" }));

    expect(state.inputs.at(-1)?.status).toEqual(["cancelled"]);
    expect(screen.getByTestId("schedule-calendar")).toBeInTheDocument();
    expect(state.calendarMounts).toBe(1);
  });
});
