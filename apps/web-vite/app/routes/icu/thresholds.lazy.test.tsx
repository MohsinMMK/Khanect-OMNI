import type { ComponentType } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
  };
});

import { Route } from "./thresholds.lazy";

function renderThresholds() {
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return render(<Page />);
}

function getCardTable(container: HTMLElement) {
  const frame = container.querySelector<HTMLElement>('[data-slot="card-frame"]');
  expect(frame).not.toBeNull();
  const tableContainer = frame!.querySelector<HTMLElement>('[data-slot="table-container"]');
  expect(tableContainer).not.toBeNull();
  // coss members page: the card table is a direct child of the frame, no Card panel around it.
  expect(tableContainer!.parentElement).toBe(frame);
  expect(tableContainer).toHaveAttribute("data-variant", "card");
  expect(tableContainer).toHaveClass("overflow-x-auto");
  expect(frame!.querySelector('[data-slot="card-panel"]')).toBeNull();
  return within(tableContainer!);
}

describe("ICU alarm thresholds page", () => {
  it("puts the thresholds card table directly in the DataCard frame", () => {
    const { container } = renderThresholds();
    const table = getCardTable(container);
    expect(screen.getByText("Thresholds")).toBeInTheDocument();
    expect(table.getByRole("columnheader", { name: "Action" })).toHaveClass("text-right");
    // header row + 11 vitals
    expect(table.getAllByRole("row")).toHaveLength(12);
    expect(table.getByText("Heart Rate")).toBeInTheDocument();
  });

  it("keeps per-row editing and saving working", async () => {
    const user = userEvent.setup();
    const { container } = renderThresholds();
    const row = getCardTable(container).getByText("Heart Rate").closest("tr")!;
    const [min, max] = within(row).getAllByRole("spinbutton");

    await user.type(min!, "50");
    await user.type(max!, "120");
    expect(min).toHaveValue(50);
    expect(max).toHaveValue(120);

    const toggle = within(row).getByRole("switch");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");

    await user.click(within(row).getByRole("button", { name: "Save" }));
    expect(within(row).getByRole("button", { name: "Saved" })).toBeInTheDocument();
  });
});
