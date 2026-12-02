import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { exportInvoiceToPdf } from "@/lib/billing/export-invoice";
import { BillingTable } from "./BillingTable";
import type { Invoice } from "./ExpandableInvoiceRow";

vi.mock("@/lib/billing/export-invoice", () => ({ exportInvoiceToPdf: vi.fn() }));

function invoice(overrides: Partial<Invoice> = {}): Invoice {
  const today = new Date().toISOString();
  return {
    id: "inv-001",
    invoice_number: "INV-2026-001",
    patient_id: "p-001",
    patient_name: "Ravi Kumar",
    patient_avatar: null,
    invoice_date: today,
    due_date: today,
    subtotal: 50000,
    tax_amount: 9000,
    discount_amount: 0,
    total_amount: 59000,
    amount_paid: 0,
    balance_due: 59000,
    status: "pending",
    currency: "INR",
    items: [
      { id: "item-1", description: "Consultation", quantity: 100, unit_price: 20000, total: 20000 },
    ],
    created_at: today,
    ...overrides,
  };
}

describe("BillingTable", () => {
  it("shows the coss empty state when there are no invoices", () => {
    const { container } = render(<BillingTable invoices={[]} isLoading={false} onPaymentClick={vi.fn()} />);

    const empty = container.querySelector('[data-slot="empty"]');
    expect(empty).not.toBeNull();
    expect(within(empty as HTMLElement).getByText("No billing records")).toBeInTheDocument();
  });

  it("renders invoices in a coss card table inside a frame", () => {
    const { container } = render(
      <BillingTable invoices={[invoice()]} isLoading={false} onPaymentClick={vi.fn()} />,
    );

    const tableContainer = container.querySelector('[data-slot="table-container"]');
    expect(tableContainer).toHaveAttribute("data-variant", "card");
    expect(tableContainer?.closest('[data-slot="frame"]')).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Reservation ID" })).toBeInTheDocument();
    expect(screen.getByText("#INV-2026-001")).toBeInTheDocument();
  });

  it("shows payment state as a coss badge in sentence case", () => {
    render(
      <BillingTable
        invoices={[
          invoice({ id: "a", invoice_number: "A-1" }),
          invoice({ id: "b", invoice_number: "B-1", amount_paid: 59000, balance_due: 0 }),
          invoice({ id: "c", invoice_number: "C-1", amount_paid: 1000, balance_due: 58000 }),
        ]}
        isLoading={false}
        onPaymentClick={vi.fn()}
      />,
    );

    for (const label of ["Unpaid", "Fully paid", "Partially paid"]) {
      expect(screen.getByText(label)).toHaveAttribute("data-slot", "badge");
    }
  });

  it("expands an invoice from a keyboard-reachable toggle without nesting the row in a button", async () => {
    const user = userEvent.setup({ delay: null });
    const { container } = render(
      <BillingTable invoices={[invoice()]} isLoading={false} onPaymentClick={vi.fn()} />,
    );

    expect(container.querySelector("button tr, button td")).toBeNull();
    const toggle = screen.getByRole("button", { name: "Show bill details for #INV-2026-001" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Bill Details")).not.toBeInTheDocument();

    toggle.focus();
    await user.keyboard("{Enter}");

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Bill Details")).toBeInTheDocument();
    expect(screen.getByText("Consultation")).toBeInTheDocument();
  });

  it("still toggles an invoice when its row is clicked, but not from the row actions", async () => {
    const user = userEvent.setup({ delay: null });
    render(<BillingTable invoices={[invoice()]} isLoading={false} onPaymentClick={vi.fn()} />);

    await user.click(screen.getByText("Ravi Kumar"));
    expect(screen.getByText("Bill Details")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Invoice inv-001 actions" }));
    expect(screen.getByText("Bill Details")).toBeInTheDocument();
  });

  it("opens payment from the expanded invoice", async () => {
    const user = userEvent.setup({ delay: null });
    const onPaymentClick = vi.fn();
    const inv = invoice();
    render(<BillingTable invoices={[inv]} isLoading={false} onPaymentClick={onPaymentClick} />);

    await user.click(screen.getByRole("button", { name: "Show bill details for #INV-2026-001" }));
    await user.click(screen.getByRole("button", { name: "Set Payment" }));

    expect(onPaymentClick).toHaveBeenCalledWith(inv);
  });

  it("offers only invoice actions that do something: no dead Download or Print", async () => {
    const user = userEvent.setup({ delay: null });
    render(<BillingTable invoices={[invoice()]} isLoading={false} onPaymentClick={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Show bill details for #INV-2026-001" }));
    expect(screen.queryByRole("button", { name: "Download invoice" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Print invoice" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Invoice inv-001 actions" }));
    const items = await screen.findAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["Export PDF"]);
  });

  it("exports the invoice PDF from the row menu and from the expanded invoice", async () => {
    const user = userEvent.setup({ delay: null });
    const inv = invoice();
    vi.mocked(exportInvoiceToPdf).mockClear();
    render(<BillingTable invoices={[inv]} isLoading={false} onPaymentClick={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Invoice inv-001 actions" }));
    await user.click(await screen.findByRole("menuitem", { name: "Export PDF" }));
    expect(exportInvoiceToPdf).toHaveBeenLastCalledWith(inv);

    await user.click(screen.getByRole("button", { name: "Show bill details for #INV-2026-001" }));
    const exportButtons = screen.getAllByRole("button", { name: "Export invoice to PDF" });
    await user.click(exportButtons.at(-1)!);
    expect(exportInvoiceToPdf).toHaveBeenCalledTimes(2);
  });
});
