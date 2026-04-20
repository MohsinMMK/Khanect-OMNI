import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { AdjustStockDialog } from "./AdjustStockDialog";

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return {
    ...actual,
    useAdjustStockMutation: () => ({
      mutate: vi.fn(),
      isPending: false,
    }),
  };
});

const mockRuntime = {} as import("@khanect/data-layer").DataLayerRuntime;

describe("AdjustStockDialog", () => {
  it("renders reason options", () => {
    render(
      <AdjustStockDialog
        open={true}
        onOpenChange={() => {}}
        item={{
          id: "00000000-0000-0000-0000-000000000001",
          name: "Test Item",
          category: "medicine",
          quantity: 10,
          min_quantity: 5,
          unit: "tabs",
        }}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByText("Restock")).toBeInTheDocument();
    expect(screen.getByText("Damaged")).toBeInTheDocument();
    expect(screen.getByText("Expired")).toBeInTheDocument();
    expect(screen.getByText("Correction")).toBeInTheDocument();
  });
});
