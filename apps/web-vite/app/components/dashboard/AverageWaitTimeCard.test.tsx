import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";

vi.mock("recharts", () => createRechartsMock());

import {
  AverageWaitTimeCard,
  formatWaitTime,
  WAIT_TIME_PERIOD_OPTIONS,
} from "./AverageWaitTimeCard";
import type { AverageWaitTimeDatum, TimePeriod } from "./AverageWaitTimeCard";

const MOCK_DATA: Record<TimePeriod, AverageWaitTimeDatum[]> = {
  "this-week": [
    { label: "M", minutes: 180 },
    { label: "T", minutes: 45 },
  ],
  "last-week": [
    { label: "M", minutes: 120 },
    { label: "T", minutes: 180 },
    { label: "W", minutes: 480 },
    { label: "Th", minutes: 360 },
    { label: "F", minutes: 240 },
    { label: "S", minutes: 300 },
    { label: "S", minutes: 150 },
  ],
  "last-month": [
    { label: "Wk1", minutes: 210 },
    { label: "Wk2", minutes: 300 },
  ],
};

describe("AverageWaitTimeCard", () => {
  it("renders the title and period selector in the inset toolbar", () => {
    const { container } = render(<AverageWaitTimeCard data={MOCK_DATA} />);

    expect(screen.getByText("Avg. Wait Time")).toBeInTheDocument();
    const toolbar = container.querySelector("[data-slot='dashboard-inset-toolbar']");
    expect(toolbar).toBeInTheDocument();
    // Select trigger lives in inset content, not outer card-action header.
    expect(container.querySelector("[data-slot='card-action']")).toBeNull();
    expect(screen.getByRole("combobox", { name: "Time period" })).toBeInTheDocument();
  });

  it("shows initial selected period label (Last Week) and every option", async () => {
    const user = userEvent.setup();
    render(<AverageWaitTimeCard data={MOCK_DATA} />);

    const trigger = screen.getByRole("combobox", { name: "Time period" });
    expect(trigger).toHaveAttribute("data-size", "sm");
    expect(trigger).toHaveTextContent("Last Week");
    expect(trigger).not.toHaveTextContent("last-week");
    expect(trigger.className).not.toMatch(/w-\[8\.5rem\]|w-\[9\.5rem\]/);

    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    for (const opt of WAIT_TIME_PERIOD_OPTIONS) {
      expect(within(listbox).getByRole("option", { name: opt.label })).toBeInTheDocument();
    }

    await user.click(within(listbox).getByRole("option", { name: "This Week" }));
    expect(trigger).toHaveTextContent("This Week");
  });

  it("renders the chart container", () => {
    const { container } = render(<AverageWaitTimeCard data={MOCK_DATA} />);

    expect(container.querySelector("[data-slot='chart']")).toBeInTheDocument();
  });
});

describe("formatWaitTime", () => {
  it("formats minutes under 60 as Min", () => {
    expect(formatWaitTime(45)).toBe("45 Min");
    expect(formatWaitTime(30)).toBe("30 Min");
    expect(formatWaitTime(1)).toBe("1 Min");
  });

  it("formats exactly 60 minutes as Hour", () => {
    expect(formatWaitTime(60)).toBe("1 Hour");
  });

  it("formats whole hours without decimals", () => {
    expect(formatWaitTime(120)).toBe("2 Hour");
    expect(formatWaitTime(480)).toBe("8 Hour");
  });

  it("formats fractional hours with one decimal", () => {
    expect(formatWaitTime(150)).toBe("2.5 Hour");
    expect(formatWaitTime(90)).toBe("1.5 Hour");
  });

  it("rounds fractional minutes", () => {
    expect(formatWaitTime(45.7)).toBe("46 Min");
  });
});
