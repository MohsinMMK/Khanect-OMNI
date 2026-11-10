import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { renderWithProviders } from "@/test/utils";
import { createTestRuntime } from "@/test/create-test-runtime";
import { LabResultsModal } from "./LabResultsModal";

/**
 * A server failure is returned outside a spy: a vi.fn whose result is a rejected promise fails
 * the test even though the mutation handles the rejection.
 */
const serverFailure = vi.hoisted(() => ({ error: null as Error | null }));

vi.mock("@/lib/server-fns/lab", () => ({
  enterLabResultServerFn: () =>
    serverFailure.error ? Promise.reject(serverFailure.error) : Promise.resolve({}),
  approveLabResultsServerFn: () =>
    serverFailure.error ? Promise.reject(serverFailure.error) : Promise.resolve({}),
}));

/** What Supabase puts in an error: never shown to the user (SafeMessage). */
const RAW_DB_ERROR = "duplicate key value violates unique constraint lab_results_pkey";

afterEach(() => {
  serverFailure.error = null;
});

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

function renderModalWithResults(results: Array<Record<string, unknown>>) {
  const runtime = createTestRuntime({
    lab: {
      ...createTestRuntime().lab,
      listPatientResults: vi.fn(() =>
        Promise.resolve({ orders: [{ fulfillment_item_id: FULFILLMENT_ITEM_ID, results }] }),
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

const entered = (id: string, test_name: string, flag: string) => ({
  id,
  test_name,
  value: "10",
  unit: "g/dL",
  reference_range: "12-16",
  flag,
});

describe("LabResultsModal coss composition", () => {
  it("lists results in coss Frame panels; only a critical flag is red", async () => {
    renderModalWithResults([
      entered("r-1", "Haemoglobin", "critical"),
      entered("r-2", "Platelets", "high"),
      entered("r-3", "WBC", "normal"),
    ]);

    const row = (await screen.findByText("Haemoglobin")).closest('[data-slot="frame-panel"]');
    expect(row).not.toBeNull();
    expect(row!.closest('[data-slot="frame"]')).not.toBeNull();

    const critical = screen.getByText("critical");
    expect(critical).toHaveAttribute("data-slot", "badge");
    expect(critical).toHaveClass("bg-destructive");

    const high = screen.getByText("high");
    expect(high).toHaveClass("bg-secondary");
    expect(high.className).not.toMatch(/destructive/);

    const normal = screen.getByText("normal").closest('[data-slot="badge"]')!;
    expect(normal.className).not.toMatch(/bg-primary\/10/);
  });

  it("approves with a stock primary Button once every result is entered", async () => {
    renderModalWithResults([entered("r-1", "Haemoglobin", "normal")]);

    const approve = await screen.findByRole("button", { name: "Approve All Results" });
    expect(approve.className).not.toMatch(/bg-primary\/10|border-primary\/20/);
  });

  it("labels the result entry fields through coss Field", async () => {
    const user = userEvent.setup();
    renderModalWithResults([{ id: "r-1", test_name: "Haemoglobin", value: null }]);

    await user.click(await screen.findByRole("button", { name: "Enter Result" }));
    expect(screen.getByLabelText("Value")).toHaveAttribute("placeholder", "e.g. 14.2");
    expect(screen.getByLabelText("Unit")).toHaveAttribute("placeholder", "e.g. g/dL");
    expect(screen.getByLabelText("Reference Range")).toHaveAttribute("placeholder", "e.g. 13.5-17.5");
    expect(screen.getByLabelText("Notes").tagName).toBe("TEXTAREA");
  });

  it("shows a fixed message, not the server's text, when saving a result fails", async () => {
    serverFailure.error = new Error(RAW_DB_ERROR);
    const user = userEvent.setup();
    renderModalWithResults([{ id: "r-1", test_name: "Haemoglobin", value: null }]);

    await user.click(await screen.findByRole("button", { name: "Enter Result" }));
    await user.type(screen.getByLabelText("Value"), "14.2");
    await user.type(screen.getByLabelText("Unit"), "g/dL");
    await user.type(screen.getByLabelText("Reference Range"), "13.5-17.5");
    await user.click(screen.getByRole("button", { name: "Save Result" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Couldn't save the lab result. Try again.");
    expect(alert).not.toHaveTextContent(RAW_DB_ERROR);
  });

  it("shows a fixed message, not the server's text, when approving fails", async () => {
    serverFailure.error = new Error(RAW_DB_ERROR);
    const user = userEvent.setup();
    renderModalWithResults([entered("r-1", "Haemoglobin", "normal")]);

    await user.click(await screen.findByRole("button", { name: "Approve All Results" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Couldn't approve the lab results. Try again.");
    expect(alert).not.toHaveTextContent(RAW_DB_ERROR);
  });

  it("shows no results in coss Empty", async () => {
    renderModalWithResults([]);

    expect(
      (await screen.findByText("No results yet. Results will appear here once entered.")).closest(
        '[data-slot="empty"]',
      ),
    ).not.toBeNull();
  });
});
