import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";
import {
  PlatformHospitalUsersTable,
  type PlatformHospitalUsersTableProps,
} from "./platform-hospital-users-table";

const { exportToCsvMock } = vi.hoisted(() => ({ exportToCsvMock: vi.fn() }));

vi.mock("../../lib/csv-export", () => ({ exportToCsv: exportToCsvMock }));

const USERS: PlatformHospitalUsersTableProps["users"] = [
  { id: "u-3", fullName: "Chitra Iyer", role: "admin", isSuperAdmin: true, tenantId: "t-1" },
  { id: "u-1", fullName: "Asha Rao", role: "nurse", isSuperAdmin: false, tenantId: "t-1" },
  { id: "u-2", fullName: "Bilal Khan", role: "doctor", isSuperAdmin: false, tenantId: "t-1" },
];

function desktopTable() {
  return screen.getByRole("table");
}

/** Name order of the desktop table body rows. */
function rowOrder() {
  return Array.from(desktopTable().querySelectorAll("tbody tr")).map(
    (row) => row.querySelector("td:nth-child(2) span")?.textContent,
  );
}

function headerCheckbox() {
  return within(desktopTable()).getByRole("checkbox", { name: "Select all hospital users" });
}

function rowCheckbox(name: string) {
  return within(desktopTable()).getByRole("checkbox", { name: `Select ${name}` });
}

afterEach(() => {
  exportToCsvMock.mockReset();
  vi.restoreAllMocks();
});

describe("PlatformHospitalUsersTable", () => {
  it("renders a coss card table sorted by user name", () => {
    render(<PlatformHospitalUsersTable users={USERS} />);

    expect(desktopTable().closest('[data-slot="card-frame"]')).not.toBeNull();
    expect(rowOrder()).toEqual(["Asha Rao", "Bilal Khan", "Chitra Iyer"]);
    expect(within(desktopTable()).getByRole("columnheader", { name: "User" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(
      within(desktopTable()).getByText("Super Admin", { selector: "[data-slot=badge]" }),
    ).toBeInTheDocument();
  });

  it("sorts by user and role from the coss sort buttons", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalUsersTable users={USERS} />);
    const table = within(desktopTable());

    await user.click(table.getByRole("button", { name: "User" }));
    expect(rowOrder()).toEqual(["Chitra Iyer", "Bilal Khan", "Asha Rao"]);

    await user.click(table.getByRole("button", { name: "Role" }));
    expect(rowOrder()).toEqual(["Chitra Iyer", "Bilal Khan", "Asha Rao"]);
    expect(table.getByRole("columnheader", { name: "Role" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    await user.click(table.getByRole("button", { name: "Role" }));
    expect(rowOrder()).toEqual(["Asha Rao", "Bilal Khan", "Chitra Iyer"]);
  });

  it("selects every user from the header checkbox: checked at full selection, mixed when partial", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalUsersTable users={USERS} />);

    await user.click(headerCheckbox());
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "true");

    await user.click(rowCheckbox("Asha Rao"));
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "mixed");
    expect(rowCheckbox("Asha Rao")).toHaveAttribute("aria-checked", "false");
  });

  it("does not range-select on Shift+click", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalUsersTable users={USERS} />);

    await user.click(rowCheckbox("Asha Rao"));
    await user.keyboard("{Shift>}");
    await user.click(rowCheckbox("Chitra Iyer"));
    await user.keyboard("{/Shift}");

    expect(rowCheckbox("Bilal Khan")).toHaveAttribute("aria-checked", "false");
  });

  it("exports the users in the current sort order", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-1");
    const user = userEvent.setup();
    render(<PlatformHospitalUsersTable users={USERS} />);

    await user.click(screen.getByTestId("export-hospital-users-csv"));
    expect(exportToCsvMock.mock.calls[0]?.[1].map((row: { name: string }) => row.name)).toEqual([
      "Asha Rao",
      "Bilal Khan",
      "Chitra Iyer",
    ]);
    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Exported 3 users" });
  });

  it("shows the empty state without an export button", () => {
    render(<PlatformHospitalUsersTable users={[]} />);

    expect(screen.getAllByText("No users assigned")).toHaveLength(2);
    expect(screen.queryByTestId("export-hospital-users-csv")).not.toBeInTheDocument();
  });
});
