import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";

const ROOT = "app";

function read(relPath: string) {
  return readFileSync(`${ROOT}/${relPath}`, "utf8");
}

describe("phase 30 facilities and fulfillment tables", () => {
  it("keeps the facilities history screen table-driven", () => {
    const component = read("components/tables/facilities-history-table.tsx");
    const route = read("routes/_authenticated._facilities.facilities.history.tsx");
    const lazy = read("routes/_authenticated._facilities.facilities.history.lazy.tsx");

    expect(component).toContain("FacilitiesHistoryTable");
    expect(component).toContain("useReactTable");
    expect(component).toContain("keepPreviousData");
    expect(component).toContain("md:hidden");
    expect(component).toContain("hidden md:block");
    expect(route).toContain("ensureQueryData");
    expect(lazy).toContain("FacilitiesHistoryTable");
  });

  it("keeps the fulfillment inventory screen table-driven", () => {
    const component = read("components/tables/fulfillment-inventory-table.tsx");
    const route = read("routes/_authenticated._fulfillment.inventory.tsx");
    const lazy = read("routes/_authenticated._fulfillment.inventory.lazy.tsx");

    expect(component).toContain("FulfillmentInventoryTable");
    expect(component).toContain("useReactTable");
    expect(component).toContain("keepPreviousData");
    expect(component).toContain("useVirtualizer");
    expect(component).toContain("md:hidden");
    expect(route).toContain("ensureQueryData");
    expect(lazy).toContain("FulfillmentInventoryTable");
  });
});
