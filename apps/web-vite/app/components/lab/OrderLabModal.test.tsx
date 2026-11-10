import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { renderWithProviders } from "@/test/utils";
import { createTestRuntime } from "@/test/create-test-runtime";
import { OrderLabModal } from "./OrderLabModal";

vi.mock("@/lib/server-fns/lab", () => ({
  createLabOrderServerFn: vi.fn(),
}));

describe("OrderLabModal", () => {
  it("composes Header > Panel > Footer inside one form (coss DialogPopup has no padding)", async () => {
    renderWithProviders(
      <OrderLabModal
        open
        onClose={() => {}}
        patientId="550e8400-e29b-41d4-a716-446655440001"
        patientName="Arjun Reddy"
        runtime={createTestRuntime()}
      />,
    );

    const panelName = await screen.findByLabelText("Panel Name");
    const submit = screen.getByRole("button", { name: "Create Order" });

    expect(panelName.closest('[data-slot="dialog-panel"]')).not.toBeNull();
    expect(submit.closest('[data-slot="dialog-footer"]')).not.toBeNull();
    expect(submit.closest("form")).not.toBeNull();
    expect(submit.closest("form")).toBe(panelName.closest("form"));
  });
});
