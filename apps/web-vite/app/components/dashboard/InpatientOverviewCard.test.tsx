import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";

// Render bar Cells as clickable elements so the month detail drawer can be opened.
vi.mock("recharts", () => ({
  ...createRechartsMock(),
  Cell: ({ onClick, "aria-label": ariaLabel }: { onClick?: () => void; "aria-label"?: string }) => (
    <rect role="button" aria-label={ariaLabel} onClick={onClick} />
  ),
}));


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

  it("renders on the coss CardFrame with the filters and chart inside the inner card", () => {
    const { container } = render(<InpatientOverviewCard data={MOCK_DATA} />);

    const frame = container.querySelector('[data-kind="dashboard-card"]')!;
    expect(frame.getAttribute("data-slot")).toBe("card-frame");
    const header = frame.querySelector(':scope > [data-slot="card-frame-header"]')!;
    expect(header.querySelector('[data-slot="card-frame-title"]')?.textContent).toBe("Inpatient Trend");
    expect(header.querySelector('[data-slot="dashboard-card-info"]')).not.toBeNull();
    expect(header.querySelector('[role="combobox"]')).toBeNull();

    const card = frame.querySelector(':scope > [data-slot="card"]')!;
    const panel = card.querySelector('[data-slot="card-panel"]')!;
    expect(panel.querySelector('[data-slot="dashboard-inset-toolbar"]')).not.toBeNull();
    expect(panel.querySelector('[data-slot="dashboard-chart-body"]')).not.toBeNull();
    expect(within(panel as HTMLElement).getByRole("combobox", { name: "Sort trend" })).toBeInTheDocument();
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
    // coss SelectTrigger size="sm" variant classes are applied.
    expect(sortTrigger.className).toContain("sm:min-h-7");
    expect(sourceTrigger.className).toContain("sm:min-h-7");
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

  it("opens the month detail drawer from a bar and closes it with the close button", async () => {
    const user = userEvent.setup();
    render(<InpatientOverviewCard data={MOCK_DATA} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "View details for Jan: 118 admissions" }));

    const drawer = await screen.findByRole("dialog", { name: "Jan 2024" });
    expect(drawer).toHaveAttribute("data-slot", "drawer-popup");
    expect(within(drawer).getByText("Monthly Admission Overview")).toBeInTheDocument();
    expect(within(drawer).getByText("118")).toBeInTheDocument();
    expect(within(drawer).getByText("Department Distribution")).toBeInTheDocument();
    expect(within(drawer).getByText("Top Primary Diagnoses")).toBeInTheDocument();
    expect(within(drawer).getByText("Respiratory Infections")).toBeInTheDocument();

    await user.click(within(drawer).getByRole("button", { name: "Close" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("keeps the drawer's monthly total large at every breakpoint", async () => {
    const user = userEvent.setup();
    render(<InpatientOverviewCard data={MOCK_DATA} />);

    await user.click(screen.getByRole("button", { name: "View details for Jan: 118 admissions" }));

    const drawer = await screen.findByRole("dialog", { name: "Jan 2024" });
    const total = within(drawer).getByText("118");
    // coss Badge adds `sm:text-xs sm:h-4.5`, which undoes a large text size on desktop.
    expect(total).not.toHaveAttribute("data-slot", "badge");
    const classes = total.className.split(/\s+/);
    expect(classes).toContain("text-base");
    expect(classes.some((cls) => /^\w+:(text-(xs|sm)|h-)/.test(cls))).toBe(false);
  });

  it("builds the drawer's diagnosis rows and quick stats from coss Cards", async () => {
    const user = userEvent.setup();
    render(<InpatientOverviewCard data={MOCK_DATA} />);

    await user.click(screen.getByRole("button", { name: "View details for Jan: 118 admissions" }));
    const drawer = await screen.findByRole("dialog", { name: "Jan 2024" });

    for (const label of ["Daily Avg", "Capacity", "Trend"]) {
      const stat = within(drawer).getByText(label);
      expect(stat.closest('[data-slot="card"]'), label).not.toBeNull();
    }
    const diagnosis = within(drawer).getByText("Respiratory Infections");
    expect(diagnosis.closest('[data-slot="card"]')).not.toBeNull();
    // The rank marker is a coss Avatar fallback, not a tinted circle.
    const rank = within(diagnosis.closest('[data-slot="card"]') as HTMLElement).getByText("1");
    expect(rank.closest('[data-slot="avatar"]')).not.toBeNull();
    expect(drawer.innerHTML).not.toContain("bg-primary/10");
    expect(drawer.innerHTML).not.toMatch(/border-border\/\d+|bg-card\/\d+|hover:bg-muted\/\d+/);
  });
});
