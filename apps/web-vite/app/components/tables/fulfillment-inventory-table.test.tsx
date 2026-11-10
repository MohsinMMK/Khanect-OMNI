import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toastManager } from "@khanect/ui";
import { FulfillmentInventoryTable } from "./fulfillment-inventory-table";

const { exportToCsvMock } = vi.hoisted(() => ({ exportToCsvMock: vi.fn() }));

vi.mock("../../lib/csv-export", () => ({ exportToCsv: exportToCsvMock }));

const futureDate = new Date();
futureDate.setDate(futureDate.getDate() + 10);
const expiryDate = futureDate.toISOString().split("T")[0];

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
        ],
        pageInfo: { total: 1, limit: 25, offset: 0, hasMore: false },
      },
    }),
  };
});

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return {
    ...actual,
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

describe("FulfillmentInventoryTable", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    exportToCsvMock.mockReset();
  });

  it("renders Expiring soon badge for item expiring in 10 days", () => {
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });
    expect(screen.getByText("Expiring soon")).toBeInTheDocument();
  });

  it("renders Adjust stock button", () => {
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });
    expect(screen.getByText("Adjust stock")).toBeInTheDocument();
  });

  it("exports visible rows and shows a success toast", () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-1");
    render(<FulfillmentInventoryTable />, { wrapper: Wrapper });

    fireEvent.click(screen.getByTestId("export-inventory-csv"));

    expect(exportToCsvMock).toHaveBeenCalledTimes(1);
    expect(exportToCsvMock.mock.calls[0]?.[1]).toEqual([
      expect.objectContaining({ id: "inv-1", name: "Paracetamol", status: "OK" }),
    ]);
    expect(addToast).toHaveBeenCalledWith({
      type: "success",
      title: "Exported 1 inventory items",
    });
  });
});
