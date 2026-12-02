import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { Patient } from "@khanect/data-layer";
import { PatientsTable } from "./patients-table";

const PATIENTS: Patient[] = [
  {
    id: "p-2",
    first_name: "Zara",
    last_name: "Khan",
    email: "zara@example.com",
    phone: "9000000002",
    abha_id: "ABHA-2",
    created_at: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "p-1",
    first_name: "Asha",
    last_name: "Rao",
    email: "asha@example.com",
    phone: "9000000001",
    abha_id: "ABHA-1",
    created_at: "2026-03-04T00:00:00.000Z",
  },
  {
    id: "p-3",
    first_name: "Meera",
    last_name: "Iyer",
    email: null,
    phone: null,
    abha_id: null,
    created_at: "2026-02-03T00:00:00.000Z",
  },
] as Patient[];

function desktopTable() {
  return screen.getByRole("table");
}

/** First-name order of the desktop table body rows. */
function rowOrder() {
  return Array.from(desktopTable().querySelectorAll("tbody tr")).map(
    (row) => row.querySelectorAll("td")[1]?.textContent?.split(" ")[0],
  );
}

function headerCheckbox() {
  return within(desktopTable()).getByRole("checkbox", { name: "Select all patients on this page" });
}

function rowCheckbox(name: string) {
  return within(desktopTable()).getByRole("checkbox", { name: `Select ${name}` });
}

describe("PatientsTable", () => {
  it("renders a coss card table sorted by name, with aria-sort on the sortable headers", () => {
    render(<PatientsTable patients={PATIENTS} />);

    expect(desktopTable().closest('[data-slot="card-frame"]')).not.toBeNull();
    expect(desktopTable().closest('[data-slot="table-container"]')).toHaveAttribute(
      "data-variant",
      "card",
    );
    expect(rowOrder()).toEqual(["Asha", "Meera", "Zara"]);
    const nameHead = within(desktopTable()).getByRole("columnheader", { name: "Name" });
    expect(nameHead).toHaveAttribute("aria-sort", "ascending");
    expect(within(desktopTable()).getByRole("columnheader", { name: "Created" })).toHaveAttribute(
      "aria-sort",
      "none",
    );
    expect(within(desktopTable()).getByRole("columnheader", { name: "Phone" })).not.toHaveAttribute(
      "aria-sort",
    );
  });

  it("sorts by name and created date from the coss sort buttons", async () => {
    const user = userEvent.setup();
    render(<PatientsTable patients={PATIENTS} />);

    const nameButton = within(desktopTable()).getByRole("button", { name: "Name" });
    expect(nameButton).toHaveAttribute("data-slot", "button");
    await user.click(nameButton);
    expect(rowOrder()).toEqual(["Zara", "Meera", "Asha"]);
    expect(within(desktopTable()).getByRole("columnheader", { name: "Name" })).toHaveAttribute(
      "aria-sort",
      "descending",
    );

    await user.click(within(desktopTable()).getByRole("button", { name: "Created" }));
    expect(rowOrder()).toEqual(["Zara", "Meera", "Asha"]);
    expect(within(desktopTable()).getByRole("columnheader", { name: "Created" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
  });

  it("selects every row from the header checkbox and shows checked, not mixed, at full selection", async () => {
    const user = userEvent.setup();
    render(<PatientsTable patients={PATIENTS} />);

    expect(headerCheckbox()).toHaveAttribute("data-slot", "checkbox");
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "false");

    await user.click(headerCheckbox());
    for (const name of ["Asha Rao", "Meera Iyer", "Zara Khan"]) {
      expect(rowCheckbox(name)).toHaveAttribute("aria-checked", "true");
    }
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "true");

    await user.click(rowCheckbox("Meera Iyer"));
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "mixed");

    await user.click(headerCheckbox());
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "true");
  });

  it("does not range-select on Shift+click (v9 range selection stays off)", async () => {
    const user = userEvent.setup();
    render(<PatientsTable patients={PATIENTS} />);

    await user.click(rowCheckbox("Asha Rao"));
    await user.keyboard("{Shift>}");
    await user.click(rowCheckbox("Zara Khan"));
    await user.keyboard("{/Shift}");

    expect(rowCheckbox("Asha Rao")).toHaveAttribute("aria-checked", "true");
    expect(rowCheckbox("Meera Iyer")).toHaveAttribute("aria-checked", "false");
    expect(rowCheckbox("Zara Khan")).toHaveAttribute("aria-checked", "true");
  });

  it("keeps the mobile card checkbox in sync with the table row", async () => {
    const user = userEvent.setup();
    render(<PatientsTable patients={PATIENTS} />);

    const [, mobileAsha] = screen.getAllByRole("checkbox", { name: "Select Asha Rao" });
    await user.click(mobileAsha);

    expect(rowCheckbox("Asha Rao")).toHaveAttribute("aria-checked", "true");
    expect(headerCheckbox()).toHaveAttribute("aria-checked", "mixed");
  });

  it("opens a patient from the row by click and keyboard, but not from its checkbox", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<PatientsTable patients={PATIENTS} onNavigate={onNavigate} />);

    await user.click(rowCheckbox("Asha Rao"));
    expect(onNavigate).not.toHaveBeenCalled();
    rowCheckbox("Asha Rao").focus();
    await user.keyboard(" ");
    expect(onNavigate).not.toHaveBeenCalled();

    const ashaRow = rowCheckbox("Asha Rao").closest("tr")!;
    await user.click(ashaRow);
    expect(onNavigate).toHaveBeenLastCalledWith("p-1");

    ashaRow.focus();
    await user.keyboard("{Enter}");
    expect(onNavigate).toHaveBeenCalledTimes(2);

    await user.click(within(ashaRow).getByRole("button", { name: "View" }));
    expect(onNavigate).toHaveBeenCalledTimes(3);
  });

  it("expands a mobile card with the coss Collapsible trigger", async () => {
    const user = userEvent.setup();
    render(<PatientsTable patients={PATIENTS} />);

    expect(screen.queryByRole("button", { name: "Open patient" })).not.toBeInTheDocument();
    const [firstExpand] = screen.getAllByRole("button", { name: "Expand" });
    await user.click(firstExpand);

    expect(screen.getByRole("button", { name: "Open patient" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Collapse" })).toBeInTheDocument();
  });

  it("shows the empty state in the table and the card list", () => {
    render(<PatientsTable patients={[]} />);

    expect(screen.getAllByText("No patients found")).toHaveLength(2);
  });
});
