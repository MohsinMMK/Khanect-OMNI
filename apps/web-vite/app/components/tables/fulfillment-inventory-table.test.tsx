import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toastManager } from "@khanect/ui";
import type { FulfillmentInventoryListInput } from "@khanect/data-layer";
import { FulfillmentInventoryTable } from "./fulfillment-inventory-table";

const { exportToCsvMock, inventoryQueryOptionsMock, queryState } = vi.hoisted(() => ({
  exportToCsvMock: vi.fn(),
  inventoryQueryOptionsMock: vi.fn((_runtime: unknown, _tenantId: unknown, input: unknown) => ({
    queryKey: ["inventory", input],
  })),
  queryState: { total: 2, hasMore: false },
}));

vi.mock("../../lib/csv-export", () => ({ exportToCsv: exportToCsvMock }));

const futureDate = new Date();
futureDate.setDate(futureDate.getDate() + 10);
const expiryDate = futureDate.toISOString().split("T")[0];
const pastDate = new Date();
pastDate.setDate(pastDate.getDate() - 3);
const expiredDate = pastDate.toISOString().split("T")[0];

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: () => ({
      data: {
        items: [
          {
            id: "inv-1",
            name: "Paracetamol",
            category: "medicine",
            quantity: 100,
            min_quantity: 20,
            unit: "tabs",
            expiry_date: expiryDate,
          },
          {
            id: "inv-2",
            name: "Saline",
            category: "fluids",
            quantity: 5,
            min_quantity: 10,
            unit: "bags",
            expiry_date: expiredDate,
          },
        ],
        pageInfo: { total: queryState.total, limit: 25, offset: 0, hasMore: queryState.hasMore },
      },
    }),
  };
});

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return {
    ...actual,
    fulfillmentInventoryQueryOptions: inventoryQueryOptionsMock,
    useTenantSessionQuery: () => ({
      data: { tenantId: "tenant-123" },
      isPending: false,
      error: null,
    }),
  };
});

const queryClient = new QueryClient();

function Wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function lastInput() {
  return inventoryQueryOptionsMock.mock.lastCall?.[2] as FulfillmentInventoryListInput;
}

function desktopTable() {
  return screen.getByRole("table");
}

describe("FulfillmentInventoryTable", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    exportToCsvMock.mockReset();
    queryState.total = 2;
    queryState.hasMore = false;
  });

  it("renders Expiring soon badge for item expiring in 10 days", () => {
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });
    expect(within(desktopTable()).getByText("Expiring soon")).toBeInTheDocument();
  });

  it("keeps Expired red and leaves the other stock badges neutral", () => {
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });
    const table = within(desktopTable());

    expect(table.getByText("Expired")).toHaveAttribute("data-slot", "badge");
    expect(table.getByText("Expired").className).toContain("bg-destructive");
    expect(table.getByText("Low stock").className).not.toContain("destructive");
    expect(table.getByText("OK").className).not.toContain("destructive");
  });

  it("renders Adjust stock button", () => {
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });
    expect(within(desktopTable()).getAllByRole("button", { name: "Adjust stock" })).toHaveLength(2);
  });

  it("exports visible rows and shows a success toast", () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-1");
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });

    fireEvent.click(screen.getByTestId("export-inventory-csv"));

    expect(exportToCsvMock).toHaveBeenCalledTimes(1);
    expect(exportToCsvMock.mock.calls[0]?.[1]).toEqual([
      expect.objectContaining({ id: "inv-1", name: "Paracetamol", status: "OK" }),
      expect.objectContaining({ id: "inv-2", name: "Saline", status: "Low stock" }),
    ]);
    expect(addToast).toHaveBeenCalledWith({
      type: "success",
      title: "Exported 2 inventory items",
    });
  });

  it("filters to low stock with the toggle", async () => {
    const user = userEvent.setup();
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });

    await user.click(screen.getByRole("button", { name: "Low stock only" }));

    expect(within(desktopTable()).queryByText("Paracetamol")).not.toBeInTheDocument();
    expect(within(desktopTable()).getByText("Saline")).toBeInTheDocument();
  });

  it("sorts on the server from the Item, Quantity and Last Restocked sort buttons", async () => {
    const user = userEvent.setup();
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });
    const table = within(desktopTable());

    expect(lastInput()).toMatchObject({ sortBy: "name", sortDirection: "asc" });
    expect(table.getByRole("columnheader", { name: "Item" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    await user.click(table.getByRole("button", { name: "Quantity" }));
    expect(lastInput()).toMatchObject({ sortBy: "quantity", sortDirection: "desc" });

    await user.click(table.getByRole("button", { name: "Last Restocked" }));
    expect(lastInput()).toMatchObject({ sortBy: "lastRestocked" });
    expect(table.getByRole("columnheader", { name: "Category" })).not.toHaveAttribute("aria-sort");
  });

  it("pages through the server results with coss Pagination", async () => {
    queryState.total = 60;
    queryState.hasMore = true;
    const user = userEvent.setup();
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });

    const frame = within(desktopTable().closest<HTMLElement>('[data-slot="card-frame"]')!);
    expect(frame.getByText("Page 1 of 3")).toBeInTheDocument();
    await user.click(frame.getByRole("button", { name: "Go to next page" }));
    expect(lastInput()).toMatchObject({ offset: 25, limit: 25 });
  });

  it("has no row selection", () => {
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });
});
