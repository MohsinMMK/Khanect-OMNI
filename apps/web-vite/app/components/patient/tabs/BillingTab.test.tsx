import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";
import type { PatientBillingSummaryResult } from "../../../lib/server/view-types";

vi.mock("recharts", () => createRechartsMock());

import { BillingTab } from "./BillingTab";

const invoice = {
  id: "inv-1",
  invoice_number: "INV-001",
  invoice_date: "2026-04-01",
  due_date: "2026-04-15",
  subtotal: 100000,
  tax_amount: 18000,
  total_amount: 118000,
  amount_paid: 0,
  balance_due: 118000,
  status: "overdue",
};

const data = {
  totalInvoiced: 118000,
  totalPaid: 0,
  totalOutstanding: 118000,
  balanceDue: 118000,
  totalGst: 18000,
  invoices: [invoice],
  chartData: [{ date: "Apr", invoiced: 118000, paid: 0 }],
} as unknown as PatientBillingSummaryResult;

describe("BillingTab", () => {
  it("shows the four totals as coss stat cards and keeps an outstanding balance red", () => {
    render(<BillingTab data={data} />);

    for (const label of ["Total Invoiced", "Total Paid", "Outstanding", "Balance Due"]) {
      const description = screen.getByText(label);
      expect(description).toHaveAttribute("data-slot", "card-description");
      expect(description.closest("[data-slot=card]")).not.toBeNull();
    }
    const outstanding = screen.getByText("Outstanding").closest("[data-slot=card]") as HTMLElement;
    expect(within(outstanding).getByText("Due").className).toContain("text-destructive");
  });

  it("lists invoices in a coss card table inside a CardFrame with a red overdue badge", () => {
    render(<BillingTab data={data} />);

    const table = screen.getByRole("table");
    expect(table.closest("[data-slot=table-container]")).toHaveAttribute("data-variant", "card");
    expect(table.closest("[data-slot=card-frame]")).not.toBeNull();
    expect(within(table).getByText("INV-001")).toBeInTheDocument();
    expect(within(table).getByText("overdue").className).toContain("bg-destructive");
  });

  it("explains the GST aggregation in a coss Alert", () => {
    render(<BillingTab data={data} />);

    const note = screen.getByText(/GST is calculated per invoice line item/).closest("[data-slot=alert]");
    expect(note).not.toBeNull();
  });

  it("shows an empty state without data", () => {
    render(<BillingTab data={null} />);

    expect(screen.getByText("No billing data").closest("[data-slot=empty]")).not.toBeNull();
  });
});
