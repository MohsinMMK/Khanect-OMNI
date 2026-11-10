import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import {
  FacilitiesOperationsWorklist,
  StatusPill,
  type FacilitiesOperationsColumn,
} from "./FacilitiesOperationsWorklist";

interface Row {
  id: string;
  room: string;
  status: string;
}

const columns: FacilitiesOperationsColumn<Row>[] = [
  { key: "room", label: "Room", render: (row) => row.room },
  {
    key: "status",
    label: "Status",
    render: (row) => <StatusPill value={row.status} />,
    align: "right",
  },
];

const rows: Row[] = [
  { id: "r1", room: "ICU-101", status: "in_progress" },
  { id: "r2", room: "Ward-202", status: "done" },
];

type WorklistProps = Partial<Parameters<typeof FacilitiesOperationsWorklist<Row>>[0]>;

function renderWorklist(props: WorklistProps = {}) {
  return render(
    <FacilitiesOperationsWorklist<Row>
      title="Room cleaning"
      description="Cleaning queue"
      rows={rows}
      columns={columns}
      isLoading={false}
      error={null}
      emptyText="No rooms queued."
      {...props}
    />,
  );
}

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

/**
 * Loading, error and empty messages sit in a DataCard panel, not in the min-width card table,
 * so they stay in view and wrap on narrow screens.
 */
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

describe("FacilitiesOperationsWorklist", () => {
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

  it("shows the loading state in a DataCard panel outside the min-width table", () => {
    const { container } = renderWorklist({ isLoading: true });
    const message = within(getStatePanel(container)).getByText("Loading facilities worklist...");
    expect(message).toHaveClass("text-muted-foreground");
    expectWrappingText(message);
    expect(screen.queryByText("ICU-101")).toBeNull();
  });

  it("shows the error state in a DataCard panel outside the min-width table", () => {
    const { container } = renderWorklist({ error: new Error("boom") });
    const panel = within(getStatePanel(container));
    const failed = panel.getByText("Failed to load facilities worklist.");
    expect(failed).toHaveClass("text-destructive");
    expectWrappingText(failed);
    const hint = panel.getByText("Refresh the page or check backend availability.");
    expectWrappingText(hint);
    expect(screen.queryByText("boom")).toBeNull();
    expect(screen.queryByText("ICU-101")).toBeNull();
  });

  it("prefers the loading state over a stale error", () => {
    const { container } = renderWorklist({ isLoading: true, error: new Error("boom") });
    const panel = within(getStatePanel(container));
    expect(panel.getByText("Loading facilities worklist...")).toBeInTheDocument();
    expect(panel.queryByText("Failed to load facilities worklist.")).toBeNull();
  });

  it("shows the empty text in a DataCard panel outside the min-width table", () => {
    const { container } = renderWorklist({ rows: [] });
    const message = within(getStatePanel(container)).getByText("No rooms queued.");
    expect(message).toHaveClass("text-muted-foreground");
    expectWrappingText(message);
  });
});
