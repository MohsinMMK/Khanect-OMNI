import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { LabResultsTab } from "./LabResultsTab";
import { renderWithProviders, createTestQueryClient } from "@/test/utils";
import { createTestRuntime } from "@/test/create-test-runtime";

const mockOrders = [
  {
    fulfillment_item_id: "550e8400-e29b-41d4-a716-446655440000",
    panel_name: "CBC with Differential",
    status: "completed",
    created_at: "2026-04-20T08:00:00Z",
    results: [
      {
        id: "550e8400-e29b-41d4-a716-446655440001",
        fulfillment_item_id: "550e8400-e29b-41d4-a716-446655440000",
        patient_id: "550e8400-e29b-41d4-a716-446655440002",
        test_name: "Hemoglobin",
        test_code: "HB",
        value: "14.2",
        unit: "g/dL",
        reference_range: "13.5-17.5",
        flag: "normal",
        created_at: "2026-04-20T08:00:00Z",
        updated_at: "2026-04-20T08:00:00Z",
      },
      {
        id: "550e8400-e29b-41d4-a716-446655440003",
        fulfillment_item_id: "550e8400-e29b-41d4-a716-446655440000",
        patient_id: "550e8400-e29b-41d4-a716-446655440002",
        test_name: "WBC Count",
        test_code: "WBC",
        value: "11.5",
        unit: "K/μL",
        reference_range: "4.5-11.0",
        flag: "high",
        created_at: "2026-04-20T08:00:00Z",
        updated_at: "2026-04-20T08:00:00Z",
      },
    ],
  },
];

async function renderLabResultsTab(props?: { onCreateOrder?: () => void }) {
  const queryClient = createTestQueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["lab", "patient-results", "550e8400-e29b-41d4-a716-446655440002"],
    queryFn: () => Promise.resolve({ orders: mockOrders }),
  });

  const runtime = createTestRuntime();

  return renderWithProviders(
    <LabResultsTab
      patientId="550e8400-e29b-41d4-a716-446655440002"
      runtime={runtime}
      {...props}
    />,
    { queryClient },
  );
}

describe("LabResultsTab", () => {
  it("renders lab orders and results", async () => {
    await renderLabResultsTab();

    expect(screen.getByText("CBC with Differential")).toBeInTheDocument();
    expect(screen.getByText("Hemoglobin")).toBeInTheDocument();
    expect(screen.getByText("14.2")).toBeInTheDocument();
    expect(screen.getByText("WBC Count")).toBeInTheDocument();
    expect(screen.getByText("11.5")).toBeInTheDocument();
  });

  it("shows new lab order button", async () => {
    await renderLabResultsTab();

    expect(screen.getByRole("button", { name: /new lab order/i })).toBeInTheDocument();
  });

  it("calls onCreateOrder when button clicked", async () => {
    const user = userEvent.setup();
    const onCreateOrder = vi.fn();
    await renderLabResultsTab({ onCreateOrder });

    await user.click(screen.getByRole("button", { name: /new lab order/i }));

    expect(onCreateOrder).toHaveBeenCalled();
  });
});
