import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";
import type { PlatformHospital, PlatformHospitalListInput } from "../../lib/server-fns/platform";
import { PlatformHospitalsTable } from "./platform-hospitals-table";

const { hospitalsQueryOptionsMock, exportToCsvMock, queryState } = vi.hoisted(() => ({
  hospitalsQueryOptionsMock: vi.fn((input: unknown) => ({ queryKey: ["hospitals", input] })),
  exportToCsvMock: vi.fn(),
  queryState: { total: 2, hasMore: false },
}));

const HOSPITALS: PlatformHospital[] = [
  {
    id: "h-1",
    name: "Apollo Jubilee",
    slug: "apollo-jubilee",
    planType: "pro",
    isActive: true,
    isVerified: true,
    insertedAt: "2026-01-02T00:00:00.000Z",
    userCount: 12,
  },
  {
    id: "h-2",
    name: "Care Banjara",
    slug: "care-banjara",
    planType: "basic",
    isActive: false,
    isVerified: false,
    insertedAt: "2026-02-03T00:00:00.000Z",
    userCount: 4,
  },
];

vi.mock("../../lib/server-fns/platform", async () => {
  const actual = await vi.importActual<typeof import("../../lib/server-fns/platform")>(
    "../../lib/server-fns/platform",
  );
  return { ...actual, platformHospitalsQueryOptions: hospitalsQueryOptionsMock };
});

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useSuspenseQuery: () => ({
      data: {
        hospitals: HOSPITALS,
        pageInfo: { total: queryState.total, limit: 25, offset: 0, hasMore: queryState.hasMore },
      },
    }),
  };
});

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    params: _params,
    search: _search,
    ...props
  }: {
    children: React.ReactNode;
    to: string;
    params?: unknown;
    search?: unknown;
  }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("../platform/CreateHospitalSheet", () => ({
  CreateHospitalSheet: ({ open }: { open: boolean }) =>
    open ? <div data-testid="create-hospital-sheet" /> : null,
}));

vi.mock("../../lib/csv-export", () => ({ exportToCsv: exportToCsvMock }));

/** Each hospital renders a selection checkbox in the desktop row and the mobile card. */
function visibleHospitalNames() {
  return HOSPITALS.map((hospital) => hospital.name).filter(
    (name) => screen.queryAllByRole("checkbox", { name: `Select ${name}` }).length > 0,
  );
}

function lastInput() {
  return hospitalsQueryOptionsMock.mock.lastCall?.[0] as PlatformHospitalListInput;
}

function desktopTable() {
  return screen.getByRole("table");
}

function headerCheckbox() {
  return within(desktopTable()).getByRole("checkbox", { name: "Select all hospitals on this page" });
}

function rowCheckbox(name: string) {
  return within(desktopTable()).getByRole("checkbox", { name: `Select ${name}` });
}

afterEach(() => {
  queryState.total = 2;
  queryState.hasMore = false;
  exportToCsvMock.mockReset();
  vi.restoreAllMocks();
});

describe("PlatformHospitalsTable active-state filter", () => {
  it("renders a coss Select trigger showing the default label, not the raw value", () => {
    render(<PlatformHospitalsTable />);

    const trigger = screen.getByRole("combobox", { name: "Filter hospitals by active state" });
    expect(trigger).toHaveAttribute("data-slot", "select-trigger");
    expect(trigger).toHaveTextContent("All statuses");
    expect(trigger).not.toHaveTextContent(/^all$/);
    expect(visibleHospitalNames()).toEqual(["Apollo Jubilee", "Care Banjara"]);
  });

  it("lists every status option and filters rows when one is picked", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalsTable />);

    const trigger = screen.getByRole("combobox", { name: "Filter hospitals by active state" });
    await user.click(trigger);

    const listbox = await screen.findByRole("listbox");
    for (const label of ["All statuses", "Active only", "Inactive only"]) {
      expect(within(listbox).getByRole("option", { name: label })).toBeInTheDocument();
    }

    await user.click(within(listbox).getByRole("option", { name: "Inactive only" }));

    expect(trigger).toHaveTextContent("Inactive only");
    expect(visibleHospitalNames()).toEqual(["Care Banjara"]);

    await user.click(trigger);
    await user.click(
      within(await screen.findByRole("listbox")).getByRole("option", { name: "Active only" }),
    );

    expect(trigger).toHaveTextContent("Active only");
    expect(visibleHospitalNames()).toEqual(["Apollo Jubilee"]);
  });

  it("does not render the filter in the summary variant", () => {
    render(<PlatformHospitalsTable variant="summary" />);

    expect(
      screen.queryByRole("combobox", { name: "Filter hospitals by active state" }),
    ).not.toBeInTheDocument();
  });
});

describe("PlatformHospitalsTable on TanStack Table v9", () => {
  it("renders a coss card table with Badges for plan and status", () => {
    render(<PlatformHospitalsTable />);
    const table = within(desktopTable());

    expect(desktopTable().closest('[data-slot="card-frame"]')).not.toBeNull();
    expect(table.getByText("pro")).toHaveAttribute("data-slot", "badge");
    expect(table.getByText("Active")).toHaveAttribute("data-slot", "badge");
    expect(table.getByText("Inactive")).toHaveAttribute("data-slot", "badge");
    expect(table.getAllByRole("link", { name: "View" })[0]).toHaveAttribute("data-slot", "button");
  });

  it("sorts on the server from the coss sort buttons", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalsTable />);
    const table = within(desktopTable());

    expect(lastInput()).toMatchObject({ sortBy: "name", sortDirection: "asc" });
    await user.click(table.getByRole("button", { name: "Slug" }));
    expect(lastInput()).toMatchObject({ sortBy: "slug", sortDirection: "asc" });
    expect(table.getByRole("columnheader", { name: "Slug" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    await user.click(table.getByRole("button", { name: "Users" }));
    expect(lastInput()).toMatchObject({ sortBy: "userCount", sortDirection: "desc" });
  });

  it("pages through the server results with coss Pagination", async () => {
    queryState.total = 60;
    queryState.hasMore = true;
    const user = userEvent.setup();
    render(<PlatformHospitalsTable />);

    const frame = within(desktopTable().closest<HTMLElement>('[data-slot="card-frame"]')!);
    expect(frame.getByText("Page 1 of 3")).toBeInTheDocument();
    await user.click(frame.getByRole("button", { name: "Go to next page" }));
    expect(lastInput()).toMatchObject({ offset: 25, limit: 25 });
  });

  it("selects the page: checked at full selection, mixed when partial, and clears", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalsTable />);

    expect(screen.queryByRole("button", { name: "Clear selection" })).not.toBeInTheDocument();
    await user.click(headerCheckbox());
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "true");
    expect(rowCheckbox("Care Banjara")).toHaveAttribute("aria-checked", "true");

    await user.click(rowCheckbox("Care Banjara"));
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "mixed");

    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByRole("button", { name: "Clear selection" })).not.toBeInTheDocument();
  });

  it("does not range-select on Shift+click", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalsTable />);

    await user.keyboard("{Shift>}");
    await user.click(rowCheckbox("Care Banjara"));
    await user.keyboard("{/Shift}");

    expect(rowCheckbox("Apollo Jubilee")).toHaveAttribute("aria-checked", "false");
    expect(rowCheckbox("Care Banjara")).toHaveAttribute("aria-checked", "true");
  });

  it("clears the search from the input group button", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalsTable />);

    const search = screen.getByRole("textbox", { name: "Search hospitals" });
    await user.type(search, "apollo");
    expect(lastInput()).toMatchObject({ search: "apollo" });

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(search).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });

  it("opens the create sheet and exports the filtered hospitals", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-1");
    const user = userEvent.setup();
    render(<PlatformHospitalsTable />);

    await user.click(screen.getByRole("button", { name: "Add Hospital" }));
    expect(screen.getByTestId("create-hospital-sheet")).toBeInTheDocument();

    await user.click(screen.getByTestId("export-hospitals-csv"));
    expect(exportToCsvMock.mock.calls[0]?.[1]).toHaveLength(2);
    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Exported 2 hospitals" });
  });

  it("keeps the summary variant read-only: five rows, no selection, no pagination", () => {
    render(<PlatformHospitalsTable variant="summary" />);

    expect(lastInput()).toMatchObject({ limit: 5 });
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Go to next page" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View all hospitals" })).toBeInTheDocument();
  });
});
