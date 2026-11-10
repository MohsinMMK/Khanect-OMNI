import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { StaffFilterSheet, type StaffFilters } from "./StaffFilterSheet";

const PRESETS_KEY = "khanect:staff-filter-presets";

function renderSheet(filters: StaffFilters = {}) {
  const onFiltersChange = vi.fn();
  const onOpenChange = vi.fn();
  render(
    <StaffFilterSheet
      open
      onOpenChange={onOpenChange}
      filters={filters}
      onFiltersChange={onFiltersChange}
    />,
  );
  return { onFiltersChange, onOpenChange };
}

/** Fresh in-memory Storage per test; the environment's localStorage is not reliable. */
function stubLocalStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, String(value)),
    removeItem: (key: string) => void store.delete(key),
    clear: () => store.clear(),
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  } satisfies Storage);
}

describe("StaffFilterSheet", () => {
  beforeEach(() => stubLocalStorage());
  afterEach(() => vi.unstubAllGlobals());

  it("names the preset with a labelled coss Input", () => {
    renderSheet();

    const input = screen.getByLabelText("Save current as preset");
    expect(input).toHaveAttribute("data-slot", "input");
    expect(input).toHaveAttribute("placeholder", "Preset name...");
  });

  it("saves a preset and shows it as a coss button group", async () => {
    const user = userEvent.setup({ delay: null });
    renderSheet();

    await user.type(screen.getByLabelText("Save current as preset"), "Night shift");
    await user.click(screen.getByRole("button", { name: "Save" }));

    const group = screen.getByRole("group", { name: "Preset Night shift" });
    expect(group).toHaveAttribute("data-slot", "group");
    expect(JSON.parse(localStorage.getItem(PRESETS_KEY)!)).toEqual([
      { label: "Night shift", filters: {} },
    ]);
  });

  it("applies and deletes saved presets with real buttons", async () => {
    const user = userEvent.setup({ delay: null });
    localStorage.setItem(
      PRESETS_KEY,
      JSON.stringify([{ label: "Onboarding", filters: { status: "onboarding" } }]),
    );
    const { onFiltersChange } = renderSheet();

    await user.click(screen.getByRole("button", { name: "Onboarding" }));
    expect(onFiltersChange).toHaveBeenCalledWith({ status: "onboarding" });

    await user.click(screen.getByRole("button", { name: "Delete preset Onboarding" }));
    expect(screen.queryByRole("group", { name: "Preset Onboarding" })).not.toBeInTheDocument();
    expect(onFiltersChange).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(PRESETS_KEY)!)).toEqual([]);
  });

  it("shows the active filter count as a coss badge on Apply", () => {
    renderSheet({ status: "active", hasPhone: true });

    expect(screen.getByText("2")).toHaveAttribute("data-slot", "badge");
  });

  it("applies the has-phone switch from its label", async () => {
    const user = userEvent.setup({ delay: null });
    const { onFiltersChange, onOpenChange } = renderSheet();

    await user.click(screen.getByRole("switch", { name: "Has Phone" }));
    await user.click(screen.getByRole("button", { name: /Apply Filters/ }));

    expect(onFiltersChange).toHaveBeenCalledWith({ hasPhone: true });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
