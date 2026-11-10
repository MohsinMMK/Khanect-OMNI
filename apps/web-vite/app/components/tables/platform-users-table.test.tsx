import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";
import type { PlatformUser, PlatformUserListInput } from "../../lib/server-fns/platform";
import { PlatformUsersTable } from "./platform-users-table";

const { usersQueryOptionsMock, exportToCsvMock, queryState } = vi.hoisted(() => ({
  usersQueryOptionsMock: vi.fn((input: unknown) => ({ queryKey: ["platform-users", input] })),
  exportToCsvMock: vi.fn(),
  queryState: { total: 4, hasMore: false },
}));

const USERS: PlatformUser[] = [
  {
    id: "u-1",
    fullName: "Asha Rao",
    role: "doctor",
    isSuperAdmin: false,
    tenantId: "t-1",
    tenantName: "Apollo Jubilee",
  },
  {
    id: "u-2",
    fullName: "Bilal Khan",
    role: "nurse",
    isSuperAdmin: false,
    tenantId: "t-1",
    tenantName: "Apollo Jubilee",
  },
  {
    id: "u-3",
    fullName: "Chitra Iyer",
    role: "doctor",
    isSuperAdmin: false,
    tenantId: "t-2",
    tenantName: "Care Banjara",
  },
  {
    id: "u-4",
    fullName: "Dev Patel",
    role: null,
    isSuperAdmin: true,
    tenantId: null,
    tenantName: null,
  },
];

vi.mock("../../lib/server-fns/platform", async () => {
  const actual = await vi.importActual<typeof import("../../lib/server-fns/platform")>(
    "../../lib/server-fns/platform",
  );
  return { ...actual, platformUsersQueryOptions: usersQueryOptionsMock };
});

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useSuspenseQuery: () => ({
      data: {
        users: USERS,
        pageInfo: { total: queryState.total, limit: 25, offset: 0, hasMore: queryState.hasMore },
      },
    }),
  };
});

vi.mock("../../lib/csv-export", () => ({ exportToCsv: exportToCsvMock }));

function lastInput() {
  return usersQueryOptionsMock.mock.lastCall?.[0] as PlatformUserListInput;
}

function desktopTable() {
  return screen.getByRole("table");
}

function headerCheckbox() {
  return within(desktopTable()).getByRole("checkbox", { name: "Select all users on this page" });
}

function rowCheckbox(name: string) {
  return within(desktopTable()).getByRole("checkbox", { name: `Select ${name}` });
}

afterEach(() => {
  queryState.total = 4;
  queryState.hasMore = false;
  exportToCsvMock.mockReset();
  vi.restoreAllMocks();
});

describe("PlatformUsersTable role filter", () => {
  it("renders a coss Select trigger showing the 'All roles' label by default", () => {
    render(<PlatformUsersTable />);

    const trigger = screen.getByRole("combobox", { name: "Filter users by role" });
    expect(trigger).toHaveAttribute("data-slot", "select-trigger");
    expect(trigger).toHaveTextContent("All roles");
    expect(screen.getByText("4 visible")).toBeInTheDocument();
  });

  it("shows 'All roles' as a selected value, not a muted placeholder", async () => {
    // Base UI treats a value serialising to "" as "no selection" and marks the
    // trigger/value with data-placeholder (coss styles it text-muted-foreground).
    const user = userEvent.setup();
    render(<PlatformUsersTable />);

    const trigger = screen.getByRole("combobox", { name: "Filter users by role" });
    const value = trigger.querySelector('[data-slot="select-value"]');
    expect(value).not.toBeNull();
    expect(trigger).not.toHaveAttribute("data-placeholder");
    expect(value).not.toHaveAttribute("data-placeholder");

    // Returning to 'All roles' after a real pick must also stay a filled value.
    await user.click(trigger);
    await user.click(
      within(await screen.findByRole("listbox")).getByRole("option", { name: "doctor" }),
    );
    expect(screen.getByText("2 visible")).toBeInTheDocument();
    await user.click(trigger);
    await user.click(
      within(await screen.findByRole("listbox")).getByRole("option", { name: "All roles" }),
    );
    expect(trigger).toHaveTextContent("All roles");
    expect(trigger).not.toHaveAttribute("data-placeholder");
    expect(screen.getByText("4 visible")).toBeInTheDocument();
  });

  it("lists 'All roles' plus each distinct role and filters when one is picked", async () => {
    const user = userEvent.setup();
    render(<PlatformUsersTable />);

    const trigger = screen.getByRole("combobox", { name: "Filter users by role" });
    await user.click(trigger);

    const listbox = await screen.findByRole("listbox");
    expect(
      within(listbox)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["All roles", "doctor", "nurse"]);

    await user.click(within(listbox).getByRole("option", { name: "nurse" }));

    expect(trigger).toHaveTextContent("nurse");
    expect(screen.getByText("1 visible")).toBeInTheDocument();

    await user.click(trigger);
    await user.click(
      within(await screen.findByRole("listbox")).getByRole("option", { name: "All roles" }),
    );

    expect(trigger).toHaveTextContent("All roles");
    expect(screen.getByText("4 visible")).toBeInTheDocument();
  });
});

describe("PlatformUsersTable on TanStack Table v9", () => {
  it("renders a coss card table with avatars and Badges", () => {
    render(<PlatformUsersTable />);
    const table = within(desktopTable());

    expect(desktopTable().closest('[data-slot="card-frame"]')).not.toBeNull();
    expect(desktopTable().querySelectorAll('[data-slot="avatar"]')).toHaveLength(USERS.length);
    expect(table.getAllByText("doctor")[0]).toHaveAttribute("data-slot", "badge");
    expect(table.getByText("Super Admin", { selector: "[data-slot=badge]" })).toBeInTheDocument();
  });

  it("sorts on the server from the coss sort buttons", async () => {
    const user = userEvent.setup();
    render(<PlatformUsersTable />);
    const table = within(desktopTable());

    expect(lastInput()).toMatchObject({ sortBy: "fullName", sortDirection: "asc" });
    expect(table.getByRole("columnheader", { name: "User" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    await user.click(table.getByRole("button", { name: "Tenant" }));
    expect(lastInput()).toMatchObject({ sortBy: "tenantId", sortDirection: "asc" });

    await user.click(table.getByRole("button", { name: "Tenant" }));
    expect(lastInput()).toMatchObject({ sortBy: "tenantId", sortDirection: "desc" });
    expect(table.getByRole("columnheader", { name: "Tenant" })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
  });

  it("pages through the server results with coss Pagination", async () => {
    queryState.total = 60;
    queryState.hasMore = true;
    const user = userEvent.setup();
    render(<PlatformUsersTable />);

    const frame = within(desktopTable().closest<HTMLElement>('[data-slot="card-frame"]')!);
    expect(frame.getByText("Page 1 of 3")).toBeInTheDocument();
    await user.click(frame.getByRole("button", { name: "Go to next page" }));
    expect(lastInput()).toMatchObject({ offset: 25, limit: 25 });
    expect(frame.getByText("Page 2 of 3")).toBeInTheDocument();
  });

  it("selects the page: checked at full selection, mixed when partial, and clears", async () => {
    const user = userEvent.setup();
    render(<PlatformUsersTable />);

    await user.click(headerCheckbox());
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "true");
    for (const user_ of USERS) {
      expect(rowCheckbox(user_.fullName!)).toHaveAttribute("aria-checked", "true");
    }

    await user.click(rowCheckbox("Dev Patel"));
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "mixed");

    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "false");
  });

  it("does not range-select on Shift+click", async () => {
    const user = userEvent.setup();
    render(<PlatformUsersTable />);

    await user.click(rowCheckbox("Asha Rao"));
    await user.keyboard("{Shift>}");
    await user.click(rowCheckbox("Dev Patel"));
    await user.keyboard("{/Shift}");

    expect(rowCheckbox("Bilal Khan")).toHaveAttribute("aria-checked", "false");
    expect(rowCheckbox("Chitra Iyer")).toHaveAttribute("aria-checked", "false");
  });

  it("searches on the server and clears the search", async () => {
    const user = userEvent.setup();
    render(<PlatformUsersTable />);

    await user.type(screen.getByRole("textbox", { name: "Search platform users" }), "asha");
    expect(lastInput()).toMatchObject({ search: "asha" });

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(lastInput().search).toBeUndefined();
  });

  it("exports the filtered users", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-1");
    const user = userEvent.setup();
    render(<PlatformUsersTable />);

    await user.click(screen.getByTestId("export-users-csv"));
    expect(exportToCsvMock.mock.calls[0]?.[1]).toHaveLength(4);
    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Exported 4 users" });
  });
});
