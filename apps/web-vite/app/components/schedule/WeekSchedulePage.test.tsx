import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { ScheduleEvent, ScheduleWindowInput } from "@khanect/data-layer";
import { weekWindow } from "./schedule-utils";

const state = vi.hoisted(() => ({
  inputs: [] as Array<{ from: string; to: string }>,
  events: [] as ScheduleEvent[],
  warning: undefined as string | undefined,
  calendar: null as null | {
    items: Array<{ id: string; title: string; red?: boolean }>;
    view: string;
    date: Date;
    onOpenItem: (id: string) => void;
    onDateChange?: (date: Date) => void;
  },
}));

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    scheduleWindowQueryOptions: (_runtime: unknown, input: ScheduleWindowInput) => ({
      queryKey: ["schedule-window", input],
      input,
    }),
  };
});
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-query")>();
  return {
    ...actual,
    useSuspenseQuery: (options: { input: { from: string; to: string } }) => {
      state.inputs.push(options.input);
      return { data: { events: state.events, warning: state.warning } };
    },
  };
});
vi.mock("../../lib/data-layer/runtime", () => ({ createWebRuntime: () => ({}) }));
vi.mock("./ScheduleCalendar", () => ({
  ScheduleCalendar: (props: NonNullable<typeof state.calendar>) => {
    state.calendar = props;
    return (
      <div data-testid="schedule-calendar" data-view={props.view} data-date={props.date.toISOString()}>
        {props.items.map((item) => (
          <span key={item.id}>{item.title}</span>
        ))}
      </div>
    );
  },
}));

import { WeekSchedulePage } from "./WeekSchedulePage";

const NOW = new Date(2026, 10, 11, 10, 0);

const EVENTS: ScheduleEvent[] = [
  {
    id: "appt-1",
    kind: "appointment",
    patientId: "22222222-2222-4222-8222-222222222222",
    providerId: "provider-1",
    scheduledAt: "2026-11-11T04:30:00.000Z",
    durationMinutes: 30,
    status: "confirmed",
    reason: "Boiler inspection",
  },
  {
    id: "appt-2",
    kind: "appointment",
    providerId: "provider-1",
    scheduledAt: "2026-11-12T06:00:00.000Z",
    durationMinutes: 45,
    status: "cancelled",
  },
];

function renderPage() {
  const user = userEvent.setup();
  render(<WeekSchedulePage title="Schedule" description="Weekly schedule and shift assignments" />);
  return user;
}

describe("WeekSchedulePage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    state.inputs = [];
    state.events = EVENTS;
    state.warning = undefined;
    state.calendar = null;
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the current week on a kloq week view, red only for cancelled", () => {
    renderPage();

    expect(screen.getByRole("heading", { name: "Schedule" })).toBeInTheDocument();
    const calendar = screen.getByTestId("schedule-calendar");
    expect(calendar).toHaveAttribute("data-view", "week");
    expect(state.inputs.at(-1)).toEqual(weekWindow(NOW));
    expect(state.calendar?.items).toEqual([
      expect.objectContaining({ id: "appt-1", title: "Boiler inspection", red: false }),
      expect.objectContaining({ id: "appt-2", title: "Appointment", red: true }),
    ]);
  });

  it("moves the query window with the week shown", async () => {
    const user = renderPage();

    await user.click(screen.getByRole("button", { name: "Next week" }));
    const nextWeek = new Date(2026, 10, 18, 10, 0);
    expect(state.inputs.at(-1)).toEqual(weekWindow(nextWeek));
    expect(screen.getByTestId("schedule-calendar")).toHaveAttribute("data-date", nextWeek.toISOString());

    await user.click(screen.getByRole("button", { name: "Previous week" }));
    await user.click(screen.getByRole("button", { name: "Previous week" }));
    expect(state.inputs.at(-1)).toEqual(weekWindow(new Date(2026, 10, 4, 10, 0)));
  });

  it("follows date changes made inside the calendar", () => {
    renderPage();

    act(() => state.calendar?.onDateChange?.(new Date(2026, 11, 2, 9, 0)));
    expect(state.inputs.at(-1)).toEqual(weekWindow(new Date(2026, 11, 2, 9, 0)));
  });

  it("opens a read-only drawer with the item's time, status and reason", async () => {
    renderPage();

    act(() => state.calendar?.onOpenItem("appt-1"));

    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).getByRole("heading", { name: "Boiler inspection" })).toBeInTheDocument();
    const status = within(drawer).getByText("Confirmed");
    expect(status).toHaveAttribute("data-slot", "badge");
    expect(status.className).not.toMatch(/destructive/);
    expect(within(drawer).getByText(/10:00.*10:30/i)).toBeInTheDocument();
    expect(within(drawer).queryByRole("button", { name: /cancel appointment|confirm/i })).toBeNull();
  });

  it("marks a cancelled item's status red in the drawer", async () => {
    renderPage();

    act(() => state.calendar?.onOpenItem("appt-2"));

    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).getByText("Cancelled").className).toMatch(/destructive/);
    expect(within(drawer).getByText("No reason recorded")).toBeInTheDocument();
  });

  it("keeps the warning alert", () => {
    state.warning = "Showing cached schedule";
    renderPage();

    expect(screen.getByText("Showing cached schedule")).toBeInTheDocument();
  });

  it("shows an empty state, and keeps the week navigation, when the week has nothing", () => {
    state.events = [];
    renderPage();

    expect(screen.queryByTestId("schedule-calendar")).toBeNull();
    expect(screen.getByText("Nothing scheduled this week")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next week" })).toBeInTheDocument();
  });
});
