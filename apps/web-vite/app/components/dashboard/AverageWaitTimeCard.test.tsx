import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";

vi.mock("recharts", () => createRechartsMock());

import { AverageWaitTimeCard, formatWaitTime } from "./AverageWaitTimeCard";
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
  it("renders the title and period selector", () => {
    const { container } = render(<AverageWaitTimeCard data={MOCK_DATA} />);

    expect(screen.getByText("Avg. Wait Time")).toBeInTheDocument();
    // Select trigger renders via Radix — check the trigger button exists
    const trigger =
      container.querySelector("[data-slot='select-trigger']") ?? container.querySelector("button");
    expect(trigger).toBeInTheDocument();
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
