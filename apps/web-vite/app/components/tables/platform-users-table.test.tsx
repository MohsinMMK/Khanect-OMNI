import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { PlatformUser } from "../../lib/server-fns/platform";
import { PlatformUsersTable } from "./platform-users-table";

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

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useSuspenseQuery: () => ({
      data: {
        users: USERS,
        pageInfo: { total: USERS.length, limit: 25, offset: 0, hasMore: false },
      },
    }),
  };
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
