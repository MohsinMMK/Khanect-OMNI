import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

function renderDialog() {
  return render(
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
}

describe("AdjustStockDialog", () => {
  it("composes Header > Panel > Footer inside one form (coss DialogPopup has no padding)", () => {
    renderDialog();

    const field = screen.getByLabelText("New quantity");
    const save = screen.getByRole("button", { name: "Save" });

    expect(field.closest('[data-slot="dialog-panel"]')).not.toBeNull();
    expect(save.closest('[data-slot="dialog-footer"]')).not.toBeNull();
    expect(save.closest("form")).not.toBeNull();
    expect(save.closest("form")).toBe(field.closest("form"));
  });

  it("renders reason options", async () => {
    const user = userEvent.setup();
    renderDialog();

    const reasonTrigger = screen.getByRole("combobox", { name: "Reason" });
    // The trigger shows the selected reason's label, not its raw value.
    expect(reasonTrigger).toHaveTextContent("Restock");

    await user.click(reasonTrigger);

    expect(await screen.findByRole("option", { name: "Restock" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Damaged" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Expired" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Correction" })).toBeInTheDocument();
  });
});
