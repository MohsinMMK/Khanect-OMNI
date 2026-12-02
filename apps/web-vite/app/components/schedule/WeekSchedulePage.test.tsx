import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { ScheduleEvent, ScheduleWindowInput } from "@khanect/data-layer";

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

// Sat 14 Nov 20:00Z is already Sun 15 Nov 01:30 in Kolkata: the IST week is 15–21 Nov.
const NOW = new Date("2026-11-14T20:00:00.000Z");

/** IST midnight of day D is 18:30Z on D-1. Written out by hand, not from the helper under test. */
const WEEK_15_NOV = { from: "2026-11-14T18:30:00.000Z", to: "2026-11-21T18:30:00.000Z" };
const WEEK_22_NOV = { from: "2026-11-21T18:30:00.000Z", to: "2026-11-28T18:30:00.000Z" };
const WEEK_8_NOV = { from: "2026-11-07T18:30:00.000Z", to: "2026-11-14T18:30:00.000Z" };
const WEEK_29_NOV = { from: "2026-11-28T18:30:00.000Z", to: "2026-12-05T18:30:00.000Z" };

const ymd = (date: Date | undefined) => date && [date.getFullYear(), date.getMonth(), date.getDate()];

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
    expect(state.inputs.at(-1)).toEqual(WEEK_15_NOV);
    expect(ymd(state.calendar?.date)).toEqual([2026, 10, 15]);
    expect(screen.getByText("15 – 21 Nov 2026")).toBeInTheDocument();
    expect(state.calendar?.items).toEqual([
      expect.objectContaining({ id: "appt-1", title: "Boiler inspection", red: false }),
      expect.objectContaining({ id: "appt-2", title: "Appointment", red: true }),
    ]);
  });

  it("moves the query window with the week shown", async () => {
    const user = renderPage();

    await user.click(screen.getByRole("button", { name: "Next week" }));
    expect(state.inputs.at(-1)).toEqual(WEEK_22_NOV);
    expect(ymd(state.calendar?.date)).toEqual([2026, 10, 22]);

    await user.click(screen.getByRole("button", { name: "Previous week" }));
    await user.click(screen.getByRole("button", { name: "Previous week" }));
    expect(state.inputs.at(-1)).toEqual(WEEK_8_NOV);
    expect(screen.getByText("8 – 14 Nov 2026")).toBeInTheDocument();
  });

  it("follows date changes made inside the calendar", () => {
    renderPage();

    act(() => state.calendar?.onDateChange?.(new Date(2026, 11, 2, 9, 0)));
    expect(state.inputs.at(-1)).toEqual(WEEK_29_NOV);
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
