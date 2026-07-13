import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";

vi.mock("recharts", () => createRechartsMock());

import {
  InpatientOverviewCard,
  INPATIENT_SORT_OPTIONS,
  INPATIENT_SOURCE_OPTIONS,
} from "./InpatientOverviewCard";

const MOCK_DATA = [
  { month: "Oct", value: 80 },
  { month: "Nov", value: 90 },
  { month: "Dec", value: 102 },
  { month: "Jan", value: 118 },
];

describe("InpatientOverviewCard", () => {
  it("renders title + info header and inset filter toolbar with chart labels", () => {
    const { container } = render(<InpatientOverviewCard data={MOCK_DATA} />);

    expect(screen.getByText("Inpatient Trend")).toBeInTheDocument();
    expect(
      screen.queryByText("Peak occupancy is holding above the monthly baseline."),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Updated for all admissions only\./)).not.toBeInTheDocument();
    expect(screen.getByText("Oct")).toBeInTheDocument();
    expect(screen.getByText("Jan")).toBeInTheDocument();
    expect(screen.getByText("118")).toBeInTheDocument();
    expect(container.querySelector("[data-slot='card-action']")).toBeNull();
    expect(container.querySelector("[data-slot='dashboard-inset-toolbar']")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Sort trend" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Trend source" })).toBeInTheDocument();
  });

  it("uses a compact empty state instead of an empty chart canvas", () => {
    const { container } = render(
      <InpatientOverviewCard
        data={[
          { month: "Jan", value: 0 },
          { month: "Feb", value: 0 },
        ]}
      />,
    );

    expect(screen.getByText("No admission data")).toBeInTheDocument();
    expect(container.querySelector("[data-slot='empty']")).toBeInTheDocument();
  });

  it("shows initial sort/source labels and every option for both selects", async () => {
    const user = userEvent.setup();
    render(<InpatientOverviewCard data={MOCK_DATA} />);

    const sortTrigger = screen.getByRole("combobox", { name: "Sort trend" });
    const sourceTrigger = screen.getByRole("combobox", { name: "Trend source" });

    expect(sortTrigger).toHaveAttribute("data-size", "sm");
    expect(sourceTrigger).toHaveAttribute("data-size", "sm");
    expect(sortTrigger).toHaveTextContent("Month (Jan–Dec)");
    expect(sourceTrigger).toHaveTextContent("All Sources");
    expect(sortTrigger).not.toHaveTextContent("month-asc");
    expect(sourceTrigger).not.toHaveTextContent(/^all$/i);
    expect(sortTrigger.className).not.toMatch(/w-\[8\.5rem\]|w-\[9\.5rem\]/);
    expect(sourceTrigger.className).not.toMatch(/w-\[8\.5rem\]|w-\[9\.5rem\]/);

    await user.click(sortTrigger);
    let listbox = await screen.findByRole("listbox");
    for (const opt of INPATIENT_SORT_OPTIONS) {
      expect(within(listbox).getByRole("option", { name: opt.label })).toBeInTheDocument();
    }
    await user.click(within(listbox).getByRole("option", { name: "Value (High–Low)" }));
    expect(sortTrigger).toHaveTextContent("Value (High–Low)");

    await user.click(sourceTrigger);
    listbox = await screen.findByRole("listbox");
    for (const opt of INPATIENT_SOURCE_OPTIONS) {
      expect(within(listbox).getByRole("option", { name: opt.label })).toBeInTheDocument();
    }
    await user.click(within(listbox).getByRole("option", { name: "Emergency" }));
    expect(sourceTrigger).toHaveTextContent("Emergency");
  });
});
