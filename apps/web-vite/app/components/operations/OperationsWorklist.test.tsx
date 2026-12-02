import { render, screen, within } from "@testing-library/react";
import type { ComponentType } from "react";
import { describe, expect, it } from "vite-plus/test";
import { FacilitiesOperationsWorklist } from "../facilities/FacilitiesOperationsWorklist";
import { InsuranceTPAWorklist } from "../insurance-tpa/InsuranceTPAWorklist";
import { PlatformOperationsWorklist } from "../platform/PlatformOperationsWorklist";
import { SupplyChainWorklist } from "../supply-chain/SupplyChainWorklist";
import {
  formatOperationsDate,
  formatOperationsDateTime,
  formatOperationsInr,
  OperationsWorklist,
  StatusPill,
  type OperationsColumn,
  type OperationsWorklistProps,
} from "./OperationsWorklist";

interface Row {
  id: string;
  room: string;
  status: string;
}

const columns: OperationsColumn<Row>[] = [
  { key: "room", label: "Room", render: (row) => row.room },
  { key: "status", label: "Status", render: (row) => <StatusPill value={row.status} />, align: "right" },
];

const rows: Row[] = [
  { id: "r1", room: "ICU-101", status: "in_progress" },
  { id: "r2", room: "Ward-202", status: "done" },
];

type AreaProps = Omit<OperationsWorklistProps<Row>, "eyebrow" | "subject">;

/** Each area worklist is a preset of OperationsWorklist: its eyebrow and its message subject. */
const PRESETS: { name: string; Component: ComponentType<AreaProps>; eyebrow: string; subject: string }[] = [
  { name: "facilities", Component: FacilitiesOperationsWorklist, eyebrow: "Facilities operations", subject: "facilities worklist" },
  { name: "insurance / TPA", Component: InsuranceTPAWorklist, eyebrow: "Insurance / TPA", subject: "TPA worklist" },
  { name: "platform", Component: PlatformOperationsWorklist, eyebrow: "Platform operations", subject: "platform worklist" },
  { name: "supply chain", Component: SupplyChainWorklist, eyebrow: "Supply chain", subject: "supply-chain worklist" },
];

const baseProps: AreaProps = {
  title: "Room cleaning",
  description: "Cleaning queue",
  rows,
  columns,
  isLoading: false,
  error: null,
  emptyText: "No rooms queued.",
};

/** The card table, asserted to sit directly in the DataCard frame (coss members page). */
function getCardTable(container: HTMLElement) {
  const frame = container.querySelector<HTMLElement>('[data-slot="card-frame"]');
  expect(frame).not.toBeNull();
  const tableContainer = frame!.querySelector<HTMLElement>('[data-slot="table-container"]');
  expect(tableContainer).not.toBeNull();
  expect(tableContainer!.parentElement).toBe(frame);
  expect(tableContainer).toHaveAttribute("data-variant", "card");
  expect(tableContainer).toHaveClass("overflow-x-auto");
  expect(frame!.querySelector('[data-slot="card-panel"]')).toBeNull();
  return tableContainer!;
}

/** Loading, error and empty messages sit in a DataCard panel, outside the min-width card table. */
function getStatePanel(container: HTMLElement) {
  const frame = container.querySelector<HTMLElement>('[data-slot="card-frame"]');
  expect(frame).not.toBeNull();
  expect(frame!.querySelector('[data-slot="table-container"]')).toBeNull();
  expect(frame!.querySelector("table")).toBeNull();
  const panel = frame!.querySelector<HTMLElement>('[data-slot="card-panel"]');
  expect(panel).not.toBeNull();
  return panel!;
}

function expectWrappingText(element: HTMLElement) {
  expect(element.closest('[data-slot="table-container"]')).toBeNull();
  expect(element.closest(".whitespace-nowrap")).toBeNull();
  expect(element.closest('[class*="min-w-["]')).toBeNull();
}

describe.each(PRESETS)("$name worklist", ({ Component, eyebrow, subject }) => {
  const renderWorklist = (props: Partial<AreaProps> = {}) => render(<Component {...baseProps} {...props} />);

  it("shows its area eyebrow above the page title", () => {
    renderWorklist();
    expect(screen.getByRole("heading", { level: 1, name: "Room cleaning" })).toBeInTheDocument();
    expect(screen.getByText(eyebrow)).toBeInTheDocument();
  });

  it("puts a card table directly in the DataCard frame and renders each row's columns", () => {
    const { container } = renderWorklist();
    const table = within(getCardTable(container));
    expect(table.getByRole("columnheader", { name: "Room" })).toBeInTheDocument();
    expect(table.getByRole("columnheader", { name: "Status" })).toHaveClass("text-right");
    const bodyRows = table.getAllByRole("row").slice(1);
    expect(bodyRows).toHaveLength(2);
    expect(within(bodyRows[0]!).getByText("ICU-101")).toBeInTheDocument();
    expect(within(bodyRows[0]!).getByText("in progress")).toBeInTheDocument();
    expect(within(bodyRows[1]!).getByText("Ward-202")).toBeInTheDocument();
  });

  it("shows the loading state in a panel outside the min-width table", () => {
    const { container } = renderWorklist({ isLoading: true });
    const message = within(getStatePanel(container)).getByText(`Loading ${subject}...`);
    expect(message).toHaveClass("text-muted-foreground");
    expectWrappingText(message);
    expect(screen.queryByText("ICU-101")).toBeNull();
  });

  it("shows the error state in a panel outside the min-width table, without the raw error", () => {
    const { container } = renderWorklist({ error: new Error("boom") });
    const panel = within(getStatePanel(container));
    const failed = panel.getByText(`Failed to load ${subject}.`);
    expect(failed).toHaveClass("text-destructive");
    expectWrappingText(failed);
    expectWrappingText(panel.getByText("Refresh the page or check backend availability."));
    expect(screen.queryByText("boom")).toBeNull();
    expect(screen.queryByText("ICU-101")).toBeNull();
  });

  it("prefers the loading state over a stale error", () => {
    const { container } = renderWorklist({ isLoading: true, error: new Error("boom") });
    const panel = within(getStatePanel(container));
    expect(panel.getByText(`Loading ${subject}...`)).toBeInTheDocument();
    expect(panel.queryByText(`Failed to load ${subject}.`)).toBeNull();
  });

  it("shows the empty text in a panel outside the min-width table", () => {
    const { container } = renderWorklist({ rows: [] });
    const message = within(getStatePanel(container)).getByText("No rooms queued.");
    expect(message).toHaveClass("text-muted-foreground");
    expectWrappingText(message);
  });
});

describe("OperationsWorklist", () => {
  it("falls back to the row index as key when rows have no string id", () => {
    const noIds = [{ room: "A", status: "x" }, { room: "B", status: "y" }] as unknown as Row[];
    const { container } = render(
      <OperationsWorklist eyebrow="E" subject="s" {...baseProps} rows={noIds} />,
    );
    expect(within(getCardTable(container)).getAllByRole("row")).toHaveLength(3);
  });

  it("formats dates, date-times and rupee amounts for India, with '-' for missing dates", () => {
    expect(formatOperationsDate(undefined)).toBe("-");
    expect(formatOperationsDateTime(undefined)).toBe("-");
    expect(formatOperationsDate("2026-11-10T09:30:00Z")).toBe(
      new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" }).format(
        new Date("2026-11-10T09:30:00Z"),
      ),
    );
    expect(formatOperationsDateTime("2026-11-10T09:30:00Z")).toBe(
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date("2026-11-10T09:30:00Z")),
    );
    expect(formatOperationsInr(125000)).toBe("₹1,25,000");
  });

  it("formats in IST whatever the machine zone, so SSR (UTC) and the browser agree", () => {
    // 20:00Z on 10 Nov is 01:30 on 11 Nov in Kolkata, still 10 Nov in UTC.
    const instant = "2026-11-10T20:00:00Z";
    const utcDay = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", dateStyle: "medium" }).format(
      new Date(instant),
    );
    const istDay = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" }).format(
      new Date(instant),
    );
    expect(istDay).not.toBe(utcDay);
    expect(formatOperationsDate(instant)).toBe(istDay);
    expect(formatOperationsDate(instant)).toContain("11");
    expect(formatOperationsDateTime(instant)).toMatch(/1:30\s?am/i);
  });

  it("StatusPill shows the status with spaces instead of underscores", () => {
    render(<StatusPill value="awaiting_pickup" />);
    expect(screen.getByText("awaiting pickup")).toBeInTheDocument();
  });
});
