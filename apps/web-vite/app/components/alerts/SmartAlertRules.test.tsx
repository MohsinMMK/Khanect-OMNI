import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import { SmartAlertRules } from "./SmartAlertRules";

describe("SmartAlertRules rule dialog", () => {
  it("composes Header > Panel > Footer inside one form (coss DialogPopup has no padding)", async () => {
    const user = userEvent.setup();
    render(<SmartAlertRules />);

    await user.click(screen.getAllByRole("button", { name: /Add Rule/ })[0]!);

    const dialog = await screen.findByRole("dialog");
    const threshold = screen.getByLabelText(/Threshold/);
    const submit = screen
      .getAllByRole("button", { name: "Add Rule" })
      .find((b) => dialog.contains(b))!;

    expect(threshold.closest('[data-slot="dialog-panel"]')).not.toBeNull();
    expect(submit.closest('[data-slot="dialog-footer"]')).not.toBeNull();
    expect(submit.closest("form")).not.toBeNull();
    expect(submit.closest("form")).toBe(threshold.closest("form"));
  });
});

describe("SmartAlertRules rules table", () => {
  function getRulesTable(container: HTMLElement) {
    const header = screen.getByText("Alert Rules");
    const frame = header.closest<HTMLElement>('[data-slot="card-frame"]');
    expect(frame).not.toBeNull();
    const tableContainer = frame!.querySelector<HTMLElement>('[data-slot="table-container"]');
    expect(tableContainer).not.toBeNull();
    // coss members page: the card table is a direct child of the frame, no Card panel around it.
    expect(tableContainer!.parentElement).toBe(frame);
    expect(tableContainer).toHaveAttribute("data-variant", "card");
    expect(tableContainer).toHaveClass("overflow-x-auto");
    expect(frame!.querySelector('[data-slot="card-panel"]')).toBeNull();
    expect(container.contains(frame)).toBe(true);
    return within(tableContainer!);
  }

  it("puts a card table directly in the Alert Rules frame", () => {
    const { container } = render(<SmartAlertRules />);
    const table = getRulesTable(container);
    expect(table.getByRole("columnheader", { name: "Actions" })).toHaveClass("text-right");
    expect(table.getAllByRole("row")).toHaveLength(4);
  });

  it("keeps toggle, edit and delete working on each row", async () => {
    const user = userEvent.setup();
    const { container } = render(<SmartAlertRules />);
    const table = getRulesTable(container);

    const firstRow = table.getAllByRole("row")[1]!;
    const toggle = within(firstRow).getByRole("switch");
    expect(toggle).toHaveAttribute("aria-checked", "true");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(firstRow).toHaveClass("opacity-50");

    await user.click(within(firstRow).getByRole("button", { name: "Edit rule" }));
    expect(await screen.findByRole("dialog")).toHaveTextContent("Edit Rule");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(table.getAllByRole("button", { name: "Delete rule" })).toHaveLength(3);
    while (table.queryAllByRole("button", { name: "Delete rule" }).length > 0) {
      await user.click(table.getAllByRole("button", { name: "Delete rule" })[0]!);
    }
    expect(table.getByText(/No rules configured/).closest("td")).toHaveAttribute("colspan", "6");
  });
});

describe("SmartAlertRules triggered alerts (coss)", () => {
  it("lists triggered alerts as coss Alerts; only the critical one is red", () => {
    render(<SmartAlertRules />);

    const list = screen.getByRole("list", { name: "Triggered alerts" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    for (const item of items) expect(item).toHaveAttribute("data-slot", "alert");

    const critical = items.find((item) => item.textContent?.includes("Aarav Sharma"))!;
    expect(critical.className).toMatch(/border-destructive/);

    const notify = items.find((item) => item.textContent?.includes("Priya Patel"))!;
    expect(notify.className).not.toMatch(/destructive/);
    expect(notify.className).not.toMatch(/bg-muted\/30/);
  });

  it("shows coss Empty once no enabled rule matches a reading", async () => {
    const user = userEvent.setup();
    render(<SmartAlertRules />);

    for (const toggle of screen.getAllByRole("switch")) await user.click(toggle);

    expect(
      screen.getByText("No active alerts. All metrics within normal ranges.").closest('[data-slot="empty"]'),
    ).not.toBeNull();
    expect(screen.queryByRole("list", { name: "Triggered alerts" })).not.toBeInTheDocument();
  });
});
