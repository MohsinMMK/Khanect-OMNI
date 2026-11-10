import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { renderWithProviders } from "@/test/utils";
import { createTestRuntime } from "@/test/create-test-runtime";
import { LabResultsModal } from "./LabResultsModal";

vi.mock("@/lib/server-fns/lab", () => ({
  enterLabResultServerFn: vi.fn(),
  approveLabResultsServerFn: vi.fn(),
}));

const FULFILLMENT_ITEM_ID = "11111111-1111-1111-1111-111111111111";

function renderModal() {
  const runtime = createTestRuntime({
    lab: {
      ...createTestRuntime().lab,
      listPatientResults: vi.fn(() =>
        Promise.resolve({
          orders: [
            {
              fulfillment_item_id: FULFILLMENT_ITEM_ID,
              results: [{ id: "result-1", test_name: "Haemoglobin", value: null }],
            },
          ],
        }),
      ),
    } as never,
  });

  return renderWithProviders(
    <LabResultsModal
      open
      onClose={() => {}}
      fulfillmentItemId={FULFILLMENT_ITEM_ID}
      patientId="550e8400-e29b-41d4-a716-446655440001"
      panelName="CBC"
      status="pending"
      runtime={runtime}
    />,
  );
}

describe("LabResultsModal", () => {
  it("puts the results and the entry form in DialogPanel, Close in DialogFooter (coss DialogPopup has no padding)", async () => {
    const user = userEvent.setup();
    renderModal();

    const result = await screen.findByText("Haemoglobin");
    expect(result.closest('[data-slot="dialog-panel"]')).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Enter Result" }));
    const save = screen.getByRole("button", { name: "Save Result" });
    expect(save.closest("form")?.closest('[data-slot="dialog-panel"]')).not.toBeNull();

    const close = screen
      .getAllByRole("button", { name: "Close" })
      .find((b) => b.textContent === "Close")!;
    expect(close.closest('[data-slot="dialog-footer"]')).not.toBeNull();
    expect(close.closest('[data-slot="dialog-panel"]')).toBeNull();
  });
});
