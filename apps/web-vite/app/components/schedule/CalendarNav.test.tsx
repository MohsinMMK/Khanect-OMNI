import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { CalendarNav } from "./CalendarNav";
import { formatRangeForView } from "./schedule-utils";

const ANCHOR = new Date(2026, 10, 10, 9, 30);

describe("CalendarNav", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 20, 12, 0));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("steps back and forward by its unit and jumps to today", async () => {
    const user = userEvent.setup();
    const onDateChange = vi.fn();
    render(<CalendarNav unit="week" date={ANCHOR} onDateChange={onDateChange} />);

    await user.click(screen.getByRole("button", { name: "Previous week" }));
    expect(onDateChange).toHaveBeenLastCalledWith(new Date(2026, 10, 3, 9, 30));

    await user.click(screen.getByRole("button", { name: "Next week" }));
    expect(onDateChange).toHaveBeenLastCalledWith(new Date(2026, 10, 17, 9, 30));

    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(onDateChange).toHaveBeenLastCalledWith(new Date(2026, 10, 20, 12, 0));
  });

  it("names its step buttons after the unit", () => {
    render(<CalendarNav unit="day" date={ANCHOR} onDateChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Previous day" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next day" })).toBeInTheDocument();
  });

  it("shows the range title for the unit, or the title it is given", () => {
    const { rerender } = render(<CalendarNav unit="month" date={ANCHOR} onDateChange={vi.fn()} />);
    expect(screen.getByText(formatRangeForView("month", ANCHOR))).toBeInTheDocument();

    rerender(<CalendarNav unit="day" date={ANCHOR} onDateChange={vi.fn()} title="Tue, 10 Nov" />);
    expect(screen.getByText("Tue, 10 Nov")).toBeInTheDocument();
  });

  it("is built from coss Buttons in a Group, with lucide chevrons", () => {
    render(<CalendarNav unit="week" date={ANCHOR} onDateChange={vi.fn()} />);
    const previous = screen.getByRole("button", { name: "Previous week" });
    expect(previous).toHaveAttribute("data-slot", "button");
    expect(previous.closest('[data-slot="group"]')).not.toBeNull();
    expect(previous.querySelector("svg.lucide-chevron-left")).not.toBeNull();
    expect(
      screen.getByRole("button", { name: "Next week" }).querySelector("svg.lucide-chevron-right"),
    ).not.toBeNull();
  });
});
