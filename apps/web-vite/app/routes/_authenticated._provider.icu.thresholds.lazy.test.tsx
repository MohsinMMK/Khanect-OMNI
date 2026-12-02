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

import { Route } from "./_authenticated._provider.icu.thresholds.lazy";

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
    expect(table.getByRole("columnheader", { name: "Enabled" })).toBeInTheDocument();
    // header row + 11 vitals
    expect(table.getAllByRole("row")).toHaveLength(12);
    expect(table.getByText("Heart Rate")).toBeInTheDocument();
  });

  it("keeps per-row editing working", async () => {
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
  });

  it("is honest that thresholds are not persisted: saving is disabled and explained", () => {
    const { container } = renderThresholds();

    const notice = screen.getByTestId("thresholds-not-persisted");
    expect(notice).toHaveAttribute("data-slot", "alert");
    expect(notice).toHaveTextContent("Not yet persisted");
    expect(notice).toHaveTextContent("do not change live ICU alarms");

    expect(screen.getByRole("button", { name: "Save All (not yet persisted)" })).toBeDisabled();
    // No per-row "Save" that only pretends to save.
    const table = getCardTable(container);
    expect(table.queryByRole("button", { name: /^Save/ })).toBeNull();
    expect(screen.queryByText("Saved")).toBeNull();
  });
});

describe("ICU alarm thresholds route", () => {
  it("lives under the authenticated provider layout, not as a public route", async () => {
    const { readFileSync, existsSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const routesDir = import.meta.dirname;

    expect(existsSync(resolve(routesDir, "icu/thresholds.tsx"))).toBe(false);
    expect(existsSync(resolve(routesDir, "icu/thresholds.lazy.tsx"))).toBe(false);

    const tree = readFileSync(resolve(routesDir, "../routeTree.gen.ts"), "utf8");
    expect(tree).toContain("'/_authenticated/_provider/icu/thresholds'");
    expect(tree).not.toContain("./routes/icu/thresholds");
    expect(tree).not.toContain("IcuThresholdsRouteImport.update");
    // The route's parent is the provider layout (role gate) under _authenticated (session gate).
    expect(tree).toMatch(
      /AuthenticatedProviderIcuThresholdsLazyRouteImport\.update\(\{\s*id: '\/icu\/thresholds',\s*path: '\/icu\/thresholds',\s*getParentRoute: \(\) => AuthenticatedProviderRoute,/,
    );
  });
});
