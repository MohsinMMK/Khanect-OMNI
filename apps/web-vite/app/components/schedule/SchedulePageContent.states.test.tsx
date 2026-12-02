import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { ScheduleEvent, ScheduleWindowResult } from "@khanect/data-layer";

/** The schedule's load states on a real QueryClient: a failed load, and a truncated window. */

const state = vi.hoisted(() => ({
  /** What the next schedule fetch does: resolve with a result, or reject with an error. */
  next: [] as Array<{ result?: unknown; error?: Error }>,
  calls: 0,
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
    scheduleWindowQueryOptions: (_runtime: unknown, input: unknown) => ({
      queryKey: ["schedule-window", input],
      queryFn: async () => {
        state.calls += 1;
        const step = state.next.shift() ?? { result: { events: [] } };
        if (step.error) throw step.error;
        return step.result;
      },
    }),
  };
});
vi.mock("../../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));
vi.mock("./ScheduleHeader", () => ({ ScheduleHeader: () => null }));
vi.mock("./ScheduleStats", () => ({
  ScheduleStats: (props: { events: ScheduleEvent[] }) => (
    <div data-testid="schedule-stats">{props.events.length}</div>
  ),
}));
vi.mock("./AppointmentDetailSheet", () => ({ AppointmentDetailSheet: () => null }));
vi.mock("./ScheduleCalendar", () => ({
  ScheduleCalendar: (props: { items: unknown[] }) => (
    <div data-testid="schedule-calendar">{props.items.length}</div>
  ),
}));

import {
  SCHEDULE_LOAD_ERROR,
  SCHEDULE_TRUNCATED_WARNING,
  SchedulePageContent,
} from "./SchedulePageContent";

const EVENT: ScheduleEvent = {
  id: "appt-1",
  kind: "appointment",
  providerId: "prov-1",
  patientId: "pat-1",
  scheduledAt: "2026-11-12T04:30:00.000Z",
  durationMinutes: 30,
  status: "scheduled",
};

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SchedulePageContent surface="admin" />
    </QueryClientProvider>,
  );
}

const ok = (result: ScheduleWindowResult) => ({ result });

beforeEach(() => {
  state.next = [];
  state.calls = 0;
});

describe("SchedulePageContent when the schedule fails to load", () => {
  it("shows a fixed, safe error instead of an empty calendar with zero stats", async () => {
    state.next = [{ error: new Error('relation "appointments" does not exist (SQLSTATE 42P01)') }];
    const { container } = renderPage();

    const alert = await screen.findByText(SCHEDULE_LOAD_ERROR);
    expect(alert.closest('[data-slot="alert"]')).toHaveClass("border-destructive/32");
    expect(screen.getByText("Couldn't load the schedule")).toBeInTheDocument();
    // The server's own message never reaches the page.
    expect(container.textContent).not.toContain("SQLSTATE");
    expect(container.textContent).not.toContain("appointments\" does not exist");
    // No misleading empty schedule.
    expect(screen.queryByTestId("schedule-calendar")).toBeNull();
    expect(screen.queryByTestId("schedule-stats")).toBeNull();
  });

  it("retries the load from the alert and shows the schedule once it succeeds", async () => {
    const user = userEvent.setup();
    state.next = [{ error: new Error("boom") }, ok({ events: [EVENT] })];
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByTestId("schedule-calendar")).toHaveTextContent("1");
    expect(screen.getByTestId("schedule-stats")).toHaveTextContent("1");
    expect(screen.queryByText(SCHEDULE_LOAD_ERROR)).toBeNull();
    expect(state.calls).toBe(2);
  });

  it("shows no error alert when the load succeeds", async () => {
    state.next = [ok({ events: [EVENT] })];
    renderPage();

    expect(await screen.findByTestId("schedule-calendar")).toHaveTextContent("1");
    expect(screen.queryByText(SCHEDULE_LOAD_ERROR)).toBeNull();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });
});

describe("SchedulePageContent when the window is truncated", () => {
  it("warns that not every appointment is shown, and still shows what loaded", async () => {
    state.next = [ok({ events: [EVENT], truncated: true })];
    renderPage();

    const warning = await screen.findByText(SCHEDULE_TRUNCATED_WARNING);
    expect(warning.closest('[data-slot="alert"]')).not.toHaveClass("border-destructive/32");
    expect(screen.getByTestId("schedule-calendar")).toHaveTextContent("1");
  });

  it.each([false, undefined])("shows no warning when truncated is %s", async (truncated) => {
    state.next = [ok({ events: [EVENT], truncated })];
    renderPage();

    await screen.findByTestId("schedule-calendar");
    await waitFor(() => expect(state.calls).toBe(1));
    expect(screen.queryByText(SCHEDULE_TRUNCATED_WARNING)).toBeNull();
  });
});
