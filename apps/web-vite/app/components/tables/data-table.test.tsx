import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { useTable, type RowSelectionState, type SortingState } from "@tanstack/react-table";
import type { Virtualizer } from "@tanstack/react-virtual";
import { Table } from "@khanect/ui";
import {
  DATA_TABLE_SELECTION_OPTIONS,
  DataTableBody,
  DataTableHeader,
  DataTablePagination,
  RecordCard,
  TableSearchInput,
  dataTableFeatures,
  pageSelectionState,
  selectionColumn,
  type DataTableColumn,
} from "./data-table";

interface Bed {
  id: string;
  ward: string;
  beds: number;
}

const BEDS: Bed[] = [
  { id: "b-1", ward: "Cardiology", beds: 12 },
  { id: "b-2", ward: "Neurology", beds: 8 },
  { id: "b-3", ward: "Oncology", beds: 20 },
];

const COLUMNS: DataTableColumn<Bed>[] = [
  selectionColumn<Bed>({ selectAllLabel: "Select all wards", rowLabel: (bed) => `Select ${bed.ward}` }),
  { accessorKey: "ward", header: "Ward", sortFn: "text" },
  { accessorKey: "beds", header: "Beds", enableSorting: false },
];

function fakeVirtualizer(items: Array<{ index: number; start: number; size: number }>, total: number) {
  return {
    getVirtualItems: () => items.map((item) => ({ ...item, end: item.start + item.size, key: item.index, lane: 0 })),
    getTotalSize: () => total,
  } as unknown as Virtualizer<HTMLDivElement, Element>;
}

function Harness({
  data = BEDS,
  rowVirtualizer,
  columnVirtualizer,
  onState,
}: {
  data?: Bed[];
  rowVirtualizer?: Virtualizer<HTMLDivElement, Element>;
  columnVirtualizer?: Virtualizer<HTMLDivElement, Element>;
  onState?: (state: ReturnType<typeof pageSelectionState>) => void;
}) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const table = useTable({
    features: dataTableFeatures,
    data,
    columns: COLUMNS,
    state: { sorting, rowSelection },
    ...DATA_TABLE_SELECTION_OPTIONS,
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
  });
  onState?.(pageSelectionState(table));
  return (
    <Table variant="card">
      <DataTableHeader table={table} columnVirtualizer={columnVirtualizer} />
      <DataTableBody
        table={table}
        emptyText="Nothing here"
        rowVirtualizer={rowVirtualizer}
        columnVirtualizer={columnVirtualizer}
      />
    </Table>
  );
}

function wardOrder() {
  return Array.from(document.querySelectorAll("tbody tr")).map(
    (row) => row.querySelectorAll("td")[1]?.textContent,
  );
}

describe("data-table kit", () => {
  it("reports page selection as none, some (indeterminate) and all (checked, not indeterminate)", async () => {
    const user = userEvent.setup();
    const onState = vi.fn();
    render(<Harness onState={onState} />);

    expect(onState).toHaveBeenLastCalledWith({ checked: false, indeterminate: false });
    await user.click(screen.getByRole("checkbox", { name: "Select Neurology" }));
    expect(onState).toHaveBeenLastCalledWith({ checked: false, indeterminate: true });
    await user.click(screen.getByRole("checkbox", { name: "Select all wards" }));
    expect(onState).toHaveBeenLastCalledWith({ checked: true, indeterminate: false });
    expect(screen.getByRole("checkbox", { name: "Select all wards" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.click(screen.getByRole("checkbox", { name: "Select all wards" }));
    expect(onState).toHaveBeenLastCalledWith({ checked: false, indeterminate: false });
  });

  it("marks selected rows with data-state for the card table styles", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("checkbox", { name: "Select Oncology" }));
    const row = screen.getByRole("checkbox", { name: "Select Oncology" }).closest("tr");
    expect(row).toHaveAttribute("data-state", "selected");
  });

  it("sorts client-side through the sorted row model, cycling asc, desc, off", async () => {
    const user = userEvent.setup();
    render(<Harness data={[BEDS[1], BEDS[2], BEDS[0]]} />);
    const ward = () => screen.getByRole("columnheader", { name: "Ward" });

    expect(ward()).toHaveAttribute("aria-sort", "none");
    await user.click(screen.getByRole("button", { name: "Ward" }));
    expect(wardOrder()).toEqual(["Cardiology", "Neurology", "Oncology"]);
    expect(ward()).toHaveAttribute("aria-sort", "ascending");
    await user.click(screen.getByRole("button", { name: "Ward" }));
    expect(wardOrder()).toEqual(["Oncology", "Neurology", "Cardiology"]);
    await user.click(screen.getByRole("button", { name: "Ward" }));
    expect(wardOrder()).toEqual(["Neurology", "Oncology", "Cardiology"]);
    expect(ward()).toHaveAttribute("aria-sort", "none");

    expect(screen.getByRole("columnheader", { name: "Beds" })).not.toHaveAttribute("aria-sort");
    expect(screen.queryByRole("button", { name: "Beds" })).not.toBeInTheDocument();
  });

  it("renders the empty row across every column", () => {
    render(<Harness data={[]} />);

    expect(screen.getByRole("cell", { name: "Nothing here" })).toHaveAttribute("colspan", "3");
  });

  it("renders only the virtual rows in table flow, between spacer rows that keep the scroll height", () => {
    render(
      <Harness
        rowVirtualizer={fakeVirtualizer(
          [
            { index: 1, start: 40, size: 40 },
            { index: 2, start: 80, size: 40 },
          ],
          200,
        )}
      />,
    );

    const body = document.querySelector("tbody")!;
    const rows = Array.from(body.querySelectorAll("tr"));
    // Top spacer, two virtual rows, bottom spacer.
    expect(rows).toHaveLength(4);
    const [top, , , bottom] = rows;
    for (const spacer of [top, bottom]) {
      expect(spacer).toHaveAttribute("aria-hidden", "true");
      expect(spacer.querySelector("td")).toHaveAttribute("colspan", "3");
    }
    expect(top).toHaveStyle({ height: "40px" });
    expect(bottom).toHaveStyle({ height: "80px" });

    // Data rows stay table rows, so their cells share the header's columns.
    expect(screen.getAllByRole("row").slice(1).map((row) => row.querySelectorAll("td")[1]?.textContent)).toEqual([
      "Neurology",
      "Oncology",
    ]);
    expect(body).not.toHaveClass("block");
    for (const row of rows) {
      expect(row).not.toHaveClass("absolute");
      expect(row.style.transform).toBe("");
    }
  });

  it("drops a spacer row when the window touches that edge", () => {
    render(<Harness rowVirtualizer={fakeVirtualizer([{ index: 0, start: 0, size: 40 }], 40)} />);
    expect(document.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(wardOrder()).toEqual(["Cardiology"]);
  });

  it("gives rows their virtual height when only some columns render", () => {
    render(
      <Harness
        rowVirtualizer={fakeVirtualizer([{ index: 0, start: 0, size: 52 }], 52)}
        columnVirtualizer={fakeVirtualizer([{ index: 1, start: 48, size: 160 }], 208)}
      />,
    );
    const row = document.querySelector("tbody tr")!;
    expect(row).toHaveStyle({ height: "52px" });
    expect(row).toHaveClass("relative");
  });

  it("renders only the virtual columns, positioned by their offset", () => {
    render(
      <Harness
        columnVirtualizer={fakeVirtualizer(
          [
            { index: 1, start: 48, size: 160 },
            { index: 2, start: 208, size: 80 },
          ],
          288,
        )}
      />,
    );

    const headers = screen.getAllByRole("columnheader");
    expect(headers.map((header) => header.textContent)).toEqual(["Ward", "Beds"]);
    expect(headers[0]).toHaveStyle({ left: "48px", width: "160px" });
    expect(document.querySelector("tbody")).toHaveStyle({ width: "288px" });
    expect(document.querySelector("tbody tr")?.querySelectorAll("td")).toHaveLength(2);
  });
});

describe("scroll container", () => {
  it("hands the virtualizers the card table's own container through Table render", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Table variant="card" render={<div ref={ref} className="max-h-[72vh] overflow-auto" />}>
        <tbody />
      </Table>,
    );

    expect(ref.current).toHaveAttribute("data-slot", "table-container");
    expect(ref.current).toHaveAttribute("data-variant", "card");
    expect(ref.current?.className).toContain("overflow-auto");
  });
});

describe("DataTablePagination", () => {
  it("shows the page position and pages with coss Pagination buttons", async () => {
    const user = userEvent.setup();
    const onPreviousPage = vi.fn();
    const onNextPage = vi.fn();
    render(
      <DataTablePagination
        pageIndex={1}
        pageCount={4}
        canPreviousPage
        canNextPage={false}
        onPreviousPage={onPreviousPage}
        onNextPage={onNextPage}
      />,
    );

    expect(screen.getByText("Page 2 of 4")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go to next page" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Go to previous page" }));
    expect(onPreviousPage).toHaveBeenCalledTimes(1);
    expect(onNextPage).not.toHaveBeenCalled();
  });
});

describe("TableSearchInput", () => {
  it("uses a coss InputGroup and clears with its button", async () => {
    const user = userEvent.setup();
    function Search() {
      const [value, setValue] = React.useState("");
      return <TableSearchInput label="Search wards" value={value} onValueChange={setValue} />;
    }
    render(<Search />);

    const input = screen.getByRole("textbox", { name: "Search wards" });
    expect(input.closest('[data-slot="input-group"]')).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
    await user.type(input, "card");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
  });
});

describe("RecordCard", () => {
  const baseProps = {
    title: "Asha Rao",
    description: "asha@example.com",
    fields: [{ label: "Phone", value: "9000000001" }],
    details: <span>Created 2 Jan 2026</span>,
    footer: "No ABHA ID",
  };

  function ControlledCard(props: { onOpen?: () => void }) {
    const [expanded, setExpanded] = React.useState(false);
    return <RecordCard {...baseProps} {...props} expanded={expanded} onExpandedChange={setExpanded} />;
  }

  it("lists its fields and collapses its details behind the Expand trigger", async () => {
    const user = userEvent.setup();
    render(<ControlledCard />);

    expect(screen.getByText("Phone").tagName).toBe("DT");
    expect(screen.queryByText("Created 2 Jan 2026")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Expand" }));
    expect(screen.getByText("Created 2 Jan 2026")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Collapse" }));
    expect(screen.queryByText("Created 2 Jan 2026")).not.toBeInTheDocument();
  });

  it("toggles from the header when the card does not open a record", async () => {
    const user = userEvent.setup();
    render(<ControlledCard />);

    await user.click(screen.getByText("Asha Rao"));
    expect(screen.getByRole("button", { name: "Collapse" })).toBeInTheDocument();
  });

  it("opens the record by click, Enter and Space, but not from the Expand trigger", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<ControlledCard onOpen={onOpen} />);
    const card = screen.getByText("Asha Rao").closest<HTMLElement>('[data-slot="card"]')!;

    await user.click(within(card).getByRole("button", { name: "Expand" }));
    expect(onOpen).not.toHaveBeenCalled();
    within(card).getByRole("button", { name: "Collapse" }).focus();
    await user.keyboard("{Enter}");
    expect(onOpen).not.toHaveBeenCalled();

    await user.click(screen.getByText("Asha Rao"));
    expect(onOpen).toHaveBeenCalledTimes(1);
    card.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onOpen).toHaveBeenCalledTimes(3);
  });
});
