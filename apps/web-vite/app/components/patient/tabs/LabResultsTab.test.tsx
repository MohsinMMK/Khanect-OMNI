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
    <LabResultsTab patientId="550e8400-e29b-41d4-a716-446655440002" runtime={runtime} {...props} />,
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

  it("lists the results in a coss card table inside a CardFrame", async () => {
    await renderLabResultsTab();

    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("data-slot", "table");
    expect(table.closest("[data-slot=table-container]")).toHaveAttribute("data-variant", "card");
    expect(table.closest("[data-slot=card-frame]")).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Ref Range" })).toBeInTheDocument();
  });

  it("collapses and expands an order with a labelled toggle", async () => {
    const user = userEvent.setup();
    await renderLabResultsTab();

    const toggle = screen.getByRole("button", { name: "Collapse CBC with Differential" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await user.click(toggle);
    expect(screen.queryByText("Hemoglobin")).not.toBeInTheDocument();
    const expand = screen.getByRole("button", { name: "Expand CBC with Differential" });
    expect(expand).toHaveAttribute("aria-expanded", "false");

    await user.click(expand);
    expect(screen.getByText("Hemoglobin")).toBeInTheDocument();
  });

  it("keeps critical flags red and gives other flags no colour", async () => {
    const queryClient = createTestQueryClient();
    const criticalOrder = {
      ...mockOrders[0],
      results: [{ ...mockOrders[0].results[1], flag: "critical" }, mockOrders[0].results[0]],
    };
    await queryClient.prefetchQuery({
      queryKey: ["lab", "patient-results", "550e8400-e29b-41d4-a716-446655440002"],
      queryFn: () => Promise.resolve({ orders: [criticalOrder] }),
    });
    renderWithProviders(
      <LabResultsTab patientId="550e8400-e29b-41d4-a716-446655440002" runtime={createTestRuntime()} />,
      { queryClient },
    );

    expect(screen.getByText("Critical").className).toContain("text-destructive");
    expect(screen.getByText("Normal").className).not.toMatch(/success|warning|info/);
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
