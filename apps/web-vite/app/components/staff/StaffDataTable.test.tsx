import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { StaffDataTable } from "./StaffDataTable";

const ravi = {
  id: "aaaaaaaa-0000-0000-0000-00000000ab12",
  first_name: "Ravi",
  last_name: "Kumar",
  email: "ravi@example.com",
  role: "provider",
  created_at: "2026-01-01T00:00:00.000Z",
  status: "terminated" as const,
  nationality: "Korean",
};
const asha = {
  id: "bbbbbbbb-0000-0000-0000-00000000cd34",
  first_name: "Asha",
  last_name: "Rao",
  email: "asha@example.com",
  role: "admin",
  created_at: "2026-01-01T00:00:00.000Z",
};

function renderTable(props: Partial<Parameters<typeof StaffDataTable>[0]> = {}) {
  const handlers = {
    onSelectionChange: vi.fn(),
    onView: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onEmail: vi.fn(),
  };
  const utils = render(<StaffDataTable staff={[ravi, asha]} {...handlers} {...props} />);
  return { ...utils, ...handlers };
}

describe("StaffDataTable", () => {
  it("is a coss card table", () => {
    const { container } = renderTable();

    expect(container.querySelector('[data-slot="table-container"]')).toHaveAttribute(
      "data-variant",
      "card",
    );
  });

  it("labels the selection checkboxes and keeps row clicks out of selection", async () => {
    const user = userEvent.setup({ delay: null });
    const { onSelectionChange, onView } = renderTable();

    await user.click(screen.getByRole("checkbox", { name: "Select Ravi Kumar" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([ravi.id]);
    expect(onView).not.toHaveBeenCalled();

    await user.click(screen.getByRole("checkbox", { name: "Select all staff" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([ravi.id, asha.id]);
  });

  it("shows a partial selection as indeterminate", () => {
    renderTable({ selectedIds: [ravi.id] });

    expect(screen.getByRole("checkbox", { name: "Select all staff" })).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
  });

  it("opens a member from the row and from the keyboard-reachable name button", async () => {
    const user = userEvent.setup({ delay: null });
    const { onView } = renderTable();

    await user.click(screen.getByText("ravi@example.com"));
    expect(onView).toHaveBeenCalledWith(ravi);

    screen.getByRole("button", { name: "Asha Rao" }).focus();
    await user.keyboard("{Enter}");
    expect(onView).toHaveBeenLastCalledWith(asha);
    expect(onView).toHaveBeenCalledTimes(2);
  });

  it("shows the status as a coss badge", () => {
    renderTable();

    expect(screen.getByText("Terminated")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("Active")).toHaveAttribute("data-slot", "badge");
  });

  it("toggles a labelled favorite without opening the member", async () => {
    const user = userEvent.setup({ delay: null });
    const { onView } = renderTable();

    const favorite = screen.getByRole("button", { name: "Favorite Ravi Kumar" });
    expect(favorite).toHaveAttribute("aria-pressed", "false");
    await user.click(favorite);
    expect(favorite).toHaveAttribute("aria-pressed", "true");
    expect(onView).not.toHaveBeenCalled();
  });

  it("runs row actions from a labelled menu without opening the member", async () => {
    const user = userEvent.setup({ delay: null });
    const { onEdit, onView } = renderTable();

    await user.click(screen.getByRole("button", { name: "Ravi Kumar actions" }));
    await user.click(await screen.findByRole("menuitem", { name: "Edit" }));

    expect(onEdit).toHaveBeenCalledWith(ravi);
    expect(onView).not.toHaveBeenCalled();
  });

  it("shows an empty row when there is no staff", () => {
    render(<StaffDataTable staff={[]} />);

    const cell = screen.getByText("No staff members found.");
    expect(within(cell.closest("tr")!).getAllByRole("cell")).toHaveLength(1);
  });
});
