import type { ComponentType } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

const state = vi.hoisted(() => ({
  calendar: null as null | {
    items: Array<{ id: string; title: string; start: string; end: string; red?: boolean; laneId?: string }>;
    view: string;
    date: Date;
    lanes?: Array<{ id: string; label: string }>;
    timelineWindow?: { start?: Date; end?: Date; slotMinutes?: number };
    onOpenItem: (id: string) => void;
    onDateChange?: (date: Date) => void;
  },
}));

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return { ...actual, createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })) };
});
vi.mock("../components/schedule/ScheduleCalendar", () => ({
  ScheduleCalendar: (props: NonNullable<typeof state.calendar>) => {
    state.calendar = props;
    return <div data-testid="schedule-calendar" data-view={props.view} />;
  },
}));

import { Route } from "./_authenticated._provider.ot.schedule.lazy";

function renderPage() {
  const user = userEvent.setup();
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  render(<Page />);
  return user;
}

// 23:00 IST on 10 Nov: still the 10th in Kolkata, whatever the machine's zone.
const NOW = new Date("2026-11-10T17:30:00.000Z");

describe("OT schedule page", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    state.calendar = null;
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("lays the theatres out as kloq timeline lanes for the IST day, 08:00–20:00 in 30-minute slots", () => {
    renderPage();

    expect(screen.getByTestId("schedule-calendar")).toHaveAttribute("data-view", "timeline");
    expect(state.calendar?.lanes).toEqual([
      { id: "OT-1", label: "OT-1" },
      { id: "OT-2", label: "OT-2" },
    ]);
    expect(state.calendar?.timelineWindow).toEqual({
      start: new Date("2026-11-10T02:30:00.000Z"),
      end: new Date("2026-11-10T14:30:00.000Z"),
      slotMinutes: 30,
    });
  });

  it("places each booking in its theatre's lane at its IST time, red only while in progress", () => {
    renderPage();

    expect(state.calendar?.items).toEqual([
      {
        id: "1",
        title: "Scheduled",
        start: "2026-11-10T02:30:00.000Z",
        end: "2026-11-10T04:30:00.000Z",
        red: false,
        laneId: "OT-1",
      },
      {
        id: "2",
        title: "In progress",
        start: "2026-11-10T04:30:00.000Z",
        end: "2026-11-10T06:30:00.000Z",
        red: true,
        laneId: "OT-2",
      },
      {
        id: "3",
        title: "Scheduled",
        start: "2026-11-10T08:30:00.000Z",
        end: "2026-11-10T10:30:00.000Z",
        red: false,
        laneId: "OT-1",
      },
    ]);
  });

  it("steps a day at a time with the shared calendar nav, moving the timeline window", async () => {
    const user = renderPage();

    await user.click(screen.getByRole("button", { name: "Next day" }));
    expect(state.calendar?.timelineWindow?.start).toEqual(new Date("2026-11-11T02:30:00.000Z"));
    expect(state.calendar?.items[0]?.start).toBe("2026-11-11T02:30:00.000Z");

    await user.click(screen.getByRole("button", { name: "Previous day" }));
    await user.click(screen.getByRole("button", { name: "Previous day" }));
    expect(state.calendar?.timelineWindow?.start).toEqual(new Date("2026-11-09T02:30:00.000Z"));
  });

  it("follows date changes made inside the timeline", () => {
    renderPage();

    act(() => state.calendar?.onDateChange?.(new Date("2026-11-20T06:00:00.000Z")));
    expect(state.calendar?.timelineWindow?.end).toEqual(new Date("2026-11-20T14:30:00.000Z"));
  });

  it("hands kloq today's IST date as its anchor and titles it, in any zone", () => {
    // 20:00Z on Wed 11 Nov is 01:30 on Thu 12 Nov in Kolkata.
    vi.setSystemTime(new Date("2026-11-11T20:00:00.000Z"));
    renderPage();

    const date = state.calendar!.date;
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 10, 12]);
    expect(state.calendar?.timelineWindow?.start).toEqual(new Date("2026-11-12T02:30:00.000Z"));
    expect(screen.getByText("Thursday, 12 November 2026")).toBeInTheDocument();
  });

  it("has no raw date input and no dead Book or Staff buttons", () => {
    const { container } = render(<div />);
    renderPage();

    expect(container.ownerDocument.querySelector("input")).toBeNull();
    expect(screen.queryByRole("button", { name: "Book" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Staff" })).toBeNull();
  });

  it("still flags the placeholder data as waiting for a server function", () => {
    const source = readFileSync(
      resolve(import.meta.dirname, "_authenticated._provider.ot.schedule.lazy.tsx"),
      "utf8",
    );
    expect(source).toContain("TODO: wire to server function");
    expect(source).not.toContain("@ts-nocheck");
  });
});
