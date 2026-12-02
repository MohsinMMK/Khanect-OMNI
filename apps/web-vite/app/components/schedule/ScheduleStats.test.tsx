import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import type { ScheduleEvent, ScheduleEventStatus } from "@khanect/data-layer";
import { ScheduleStats } from "./ScheduleStats";

function event(id: string, status: ScheduleEventStatus, durationMinutes = 30): ScheduleEvent {
  return {
    id,
    kind: "appointment",
    providerId: "provider-1",
    scheduledAt: "2026-11-10T04:30:00.000Z",
    durationMinutes,
    status,
  };
}

const EVENTS = [
  event("1", "scheduled", 60),
  event("2", "confirmed", 30),
  event("3", "completed", 30),
  event("4", "cancelled", 30),
  event("5", "no_show", 30),
  event("6", "scheduled", 30),
];

function tile(title: string) {
  const card = screen.getByText(title).closest<HTMLElement>('[data-kind="stat-card"]');
  expect(card).not.toBeNull();
  return within(card!);
}

describe("ScheduleStats", () => {
  it("shows the window's counts on the page-kit stat cards", () => {
    render(<ScheduleStats events={EVENTS} />);

    expect(screen.getByRole("region", { name: "Schedule statistics" })).toBeInTheDocument();
    expect(tile("Total in window").getByText("6")).toBeInTheDocument();
    expect(tile("Total in window").getByText("3.5 clinical hours booked")).toBeInTheDocument();
    expect(tile("Confirmed & checked-in").getByText("2")).toBeInTheDocument();
    expect(tile("Confirmed & checked-in").getByText("1 confirmed · 1 completed")).toBeInTheDocument();
    expect(tile("Awaiting confirmation").getByText("2")).toBeInTheDocument();
    expect(tile("No-shows & cancellations").getByText("2")).toBeInTheDocument();
    expect(tile("No-shows & cancellations").getByText("1 cancelled · 1 no-show")).toBeInTheDocument();
  });

  it("says when nothing awaits confirmation", () => {
    render(<ScheduleStats events={[]} />);

    expect(tile("Awaiting confirmation").getByText("All clear — no pending confirmations")).toBeInTheDocument();
    expect(tile("Total in window").getByText("0 clinical hours booked")).toBeInTheDocument();
  });

  it("draws no hand-built surfaces: no washes, rings or custom sparkline", () => {
    const { container } = render(<ScheduleStats events={EVENTS} />);

    expect(container.querySelector("svg path")).toBeNull();
    expect(container.innerHTML).not.toMatch(/\bring-|bg-primary\/|bg-secondary\/|rounded-3xl/);
  });
});
