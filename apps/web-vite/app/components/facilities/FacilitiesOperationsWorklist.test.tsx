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

  it("shows the loading state as a full-width row of the card table", () => {
    const { container } = renderWorklist({ isLoading: true });
    const cell = within(getCardTable(container)).getByText("Loading facilities worklist...");
    expect(cell.closest("td")).toHaveAttribute("colspan", String(columns.length));
    expect(screen.queryByText("ICU-101")).toBeNull();
  });

  it("shows the error state as a full-width row of the card table", () => {
    const { container } = renderWorklist({ error: new Error("boom") });
    const table = within(getCardTable(container));
    const failed = table.getByText("Failed to load facilities worklist.");
    expect(failed).toHaveClass("text-destructive");
    expect(table.getByText("Refresh the page or check backend availability.")).toBeInTheDocument();
    expect(screen.queryByText("boom")).toBeNull();
  });

  it("shows the empty text as a full-width row of the card table", () => {
    const { container } = renderWorklist({ rows: [] });
    const cell = within(getCardTable(container)).getByText("No rooms queued.");
    expect(cell.closest("td")).toHaveAttribute("colspan", String(columns.length));
  });
});
