import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { FacilitiesHistoryListInput, FacilitiesJob } from "@khanect/data-layer";
import { FacilitiesHistoryTable } from "./facilities-history-table";

const { historyQueryOptionsMock, queryState } = vi.hoisted(() => ({
  historyQueryOptionsMock: vi.fn((_runtime: unknown, input: unknown) => ({
    queryKey: ["facilities-history", input],
  })),
  queryState: { total: 2, hasMore: false },
}));

const JOBS: FacilitiesJob[] = [
  {
    id: "j-1",
    title: "Replace ward 3 lights",
    description: "Corridor fittings",
    status: "overdue",
    priority: "urgent",
    due_at: "2026-01-05T00:00:00.000Z",
    created_at: "2026-01-02T10:00:00.000Z",
  },
  {
    id: "j-2",
    title: "Service lift B",
    status: "completed",
    priority: "low",
    created_at: "2026-01-03T10:00:00.000Z",
  },
] as FacilitiesJob[];

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return { ...actual, facilitiesHistoryQueryOptions: historyQueryOptionsMock };
});

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: () => ({
      data: {
        items: JOBS,
        pageInfo: { total: queryState.total, hasMore: queryState.hasMore, limit: 12, offset: 0 },
      },
      isFetching: false,
      isPending: false,
    }),
  };
});

function lastInput() {
  return historyQueryOptionsMock.mock.lastCall?.[1] as FacilitiesHistoryListInput;
}

function desktopTable() {
  return screen.getByRole("table");
}

function desktopFrame() {
  return within(desktopTable().closest<HTMLElement>('[data-slot="card-frame"]')!);
}

describe("FacilitiesHistoryTable", () => {
  it("renders the history in a coss card table, newest first", () => {
    queryState.total = 2;
    queryState.hasMore = false;
    render(<FacilitiesHistoryTable />);

    expect(lastInput()).toMatchObject({ sortBy: "createdAt", sortDirection: "desc", offset: 0 });
    expect(
      within(desktopTable()).getByRole("columnheader", { name: "Completed" }),
    ).toHaveAttribute("aria-sort", "descending");
    expect(screen.getByRole("textbox", { name: "Search history" })).toHaveAttribute(
      "data-slot",
      "input",
    );
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("shows status and priority as coss Badges, keeping red only for overdue and urgent", () => {
    render(<FacilitiesHistoryTable />);

    const table = within(desktopTable());
    expect(table.getByText("overdue")).toHaveAttribute("data-slot", "badge");
    expect(table.getByText("overdue").className).toContain("bg-destructive");
    expect(table.getByText("urgent").className).toContain("bg-destructive");
    expect(table.getByText("completed").className).not.toContain("destructive");
    expect(table.getByText("low").className).not.toContain("destructive");
  });

  it("sorts on the server from the Title, Priority and Completed sort buttons", async () => {
    const user = userEvent.setup();
    render(<FacilitiesHistoryTable />);
    const table = within(desktopTable());

    await user.click(table.getByRole("button", { name: "Title" }));
    expect(lastInput()).toMatchObject({ sortBy: "title", sortDirection: "asc" });

    await user.click(table.getByRole("button", { name: "Priority" }));
    expect(lastInput()).toMatchObject({ sortBy: "priority", sortDirection: "asc" });
    expect(table.getByRole("columnheader", { name: "Priority" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(table.getByRole("columnheader", { name: "Status" })).not.toHaveAttribute("aria-sort");
  });

  it("pages through the server results with coss Pagination", async () => {
    queryState.total = 30;
    queryState.hasMore = true;
    const user = userEvent.setup();
    render(<FacilitiesHistoryTable />);

    const frame = desktopFrame();
    expect(frame.getByText("Page 1 of 3")).toBeInTheDocument();
    await user.click(frame.getByRole("button", { name: "Go to next page" }));
    expect(lastInput()).toMatchObject({ offset: 12, limit: 12 });
    expect(frame.getByRole("button", { name: "Go to previous page" })).toBeEnabled();
  });
});
