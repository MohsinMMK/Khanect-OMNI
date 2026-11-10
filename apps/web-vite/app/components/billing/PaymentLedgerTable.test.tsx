import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { PaymentLedgerTable } from "./PaymentLedgerTable";
import type { PaymentLedgerEntry } from "../../lib/server/view-types";

function entry(overrides: Partial<PaymentLedgerEntry> = {}): PaymentLedgerEntry {
  return {
    id: "led-1",
    type: "payment",
    amount: 59000,
    method: "upi",
    invoice_id: "inv-1",
    patient_id: "p-1",
    created_by: "u-1",
    invoice_number: "INV-1",
    patient_name: "Ravi Kumar",
    recorded_by_name: "Asha",
    running_balance: 59000,
    notes: null,
    created_at: new Date().toISOString(),
    ...overrides,
  };
}

describe("PaymentLedgerTable", () => {
  it("shows the coss empty state when there are no entries", () => {
    const { container } = render(<PaymentLedgerTable entries={[]} isLoading={false} />);

    const empty = container.querySelector('[data-slot="empty"]');
    expect(empty).not.toBeNull();
    expect(within(empty as HTMLElement).getByText("No payment records")).toBeInTheDocument();
  });

  it("renders the ledger in a coss card table inside a frame", () => {
    const { container } = render(<PaymentLedgerTable entries={[entry()]} isLoading={false} />);

    const tableContainer = container.querySelector('[data-slot="table-container"]');
    expect(tableContainer).toHaveAttribute("data-variant", "card");
    expect(tableContainer?.closest('[data-slot="frame"]')).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Recorded by" })).toBeInTheDocument();
  });

  it("shows the payment method as a coss badge", () => {
    render(<PaymentLedgerTable entries={[entry()]} isLoading={false} />);

    expect(screen.getByText("UPI")).toHaveAttribute("data-slot", "badge");
  });

  it("keeps refunds red", () => {
    render(<PaymentLedgerTable entries={[entry({ type: "refund", amount: 1000 })]} isLoading={false} />);

    expect(screen.getByText("₹10.00")).toHaveClass("text-destructive");
  });
});
