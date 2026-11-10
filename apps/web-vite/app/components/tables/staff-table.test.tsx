import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { StaffListInput, StaffMember } from "@khanect/data-layer";
import { StaffTable } from "./staff-table";

const { staffListQueryOptionsMock, queryState } = vi.hoisted(() => ({
  staffListQueryOptionsMock: vi.fn((_runtime: unknown, input: unknown) => ({
    queryKey: ["staff", input],
  })),
  queryState: { total: 3, hasMore: false },
}));

const STAFF: StaffMember[] = [
  {
    id: "s-1",
    first_name: "Asha",
    last_name: "Rao",
    email: "asha@example.com",
    role: "provider",
    role_override: null,
    created_at: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "s-2",
    first_name: "Bilal",
    last_name: "Khan",
    email: "bilal@example.com",
    role: "admin",
    role_override: "super_admin",
    created_at: "2026-02-03T00:00:00.000Z",
  },
  {
    id: "s-3",
    first_name: "Chitra",
    last_name: "Iyer",
    email: "chitra@example.com",
    role: "fulfillment",
    role_override: null,
    created_at: "2026-03-04T00:00:00.000Z",
  },
] as StaffMember[];

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return { ...actual, staffListQueryOptions: staffListQueryOptionsMock };
});

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: () => ({
      data: {
        staff: STAFF,
        pageInfo: {
          total: queryState.total,
          hasMore: queryState.hasMore,
          limit: 25,
          offset: 0,
        },
      },
      isFetching: false,
      isPending: false,
    }),
  };
});

function lastInput() {
  return staffListQueryOptionsMock.mock.lastCall?.[1] as StaffListInput;
}

function desktopTable() {
  return screen.getByRole("table");
}

function desktopFrame() {
  return desktopTable().closest<HTMLElement>('[data-slot="card-frame"]')!;
}

function headerCheckbox() {
  return within(desktopTable()).getByRole("checkbox", { name: "Select all staff on this page" });
}

function rowCheckbox(name: string) {
  return within(desktopTable()).getByRole("checkbox", { name: `Select ${name}` });
}

describe("StaffTable", () => {
  it("renders the roster in a coss card table and requests name order first", () => {
    queryState.total = 3;
    queryState.hasMore = false;
    render(<StaffTable />);

    expect(desktopFrame()).not.toBeNull();
    expect(lastInput()).toMatchObject({ sortBy: "name", sortDirection: "asc", offset: 0 });
    expect(within(desktopTable()).getByRole("columnheader", { name: "Name" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(within(desktopTable()).getByRole("columnheader", { name: "Role" })).not.toHaveAttribute(
      "aria-sort",
    );
  });

  it("sorts on the server from the Name and Email sort buttons", async () => {
    const user = userEvent.setup();
    render(<StaffTable />);

    await user.click(within(desktopTable()).getByRole("button", { name: "Email" }));
    expect(lastInput()).toMatchObject({ sortBy: "email", sortDirection: "asc" });
    expect(within(desktopTable()).getByRole("columnheader", { name: "Email" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    await user.click(within(desktopTable()).getByRole("button", { name: "Email" }));
    expect(lastInput()).toMatchObject({ sortBy: "email", sortDirection: "desc" });
  });

  it("pages through the server results with coss Pagination", async () => {
    queryState.total = 60;
    queryState.hasMore = true;
    const user = userEvent.setup();
    render(<StaffTable />);

    const frame = within(desktopFrame());
    expect(frame.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(frame.getByRole("button", { name: "Go to previous page" })).toBeDisabled();

    await user.click(frame.getByRole("button", { name: "Go to next page" }));
    expect(lastInput()).toMatchObject({ offset: 25, limit: 25 });
    expect(frame.getByText("Page 2 of 3")).toBeInTheDocument();

    await user.click(frame.getByRole("button", { name: "Go to previous page" }));
    expect(lastInput()).toMatchObject({ offset: 0 });
  });

  it("disables Next when the server has no more rows", () => {
    queryState.total = 3;
    queryState.hasMore = false;
    render(<StaffTable />);

    expect(within(desktopFrame()).getByRole("button", { name: "Go to next page" })).toBeDisabled();
  });

  it("selects the page from the header checkbox: checked at full selection, mixed otherwise", async () => {
    const user = userEvent.setup();
    render(<StaffTable />);

    await user.click(headerCheckbox());
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "true");
    expect(rowCheckbox("Bilal Khan")).toHaveAttribute("aria-checked", "true");

    await user.click(rowCheckbox("Bilal Khan"));
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "mixed");
  });

  it("does not range-select on Shift+click", async () => {
    const user = userEvent.setup();
    render(<StaffTable />);

    await user.click(rowCheckbox("Asha Rao"));
    await user.keyboard("{Shift>}");
    await user.click(rowCheckbox("Chitra Iyer"));
    await user.keyboard("{/Shift}");

    expect(rowCheckbox("Bilal Khan")).toHaveAttribute("aria-checked", "false");
  });

  it("filters by the override state and shows the visible count", async () => {
    const user = userEvent.setup();
    render(<StaffTable />);

    expect(screen.getByText("3 visible")).toBeInTheDocument();
    await user.click(screen.getByRole("combobox", { name: "Filter override state" }));
    await user.click(
      within(await screen.findByRole("listbox")).getByRole("option", { name: "Overrides set" }),
    );

    expect(screen.getByText("1 visible")).toBeInTheDocument();
    expect(within(desktopTable()).queryByText("Asha Rao")).not.toBeInTheDocument();
  });
});
