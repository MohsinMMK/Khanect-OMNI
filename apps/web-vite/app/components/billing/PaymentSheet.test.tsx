import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { PaymentSheet } from "./PaymentSheet";
import type { Invoice } from "./ExpandableInvoiceRow";

const mockInvoice: Invoice = {
  id: "inv-001",
  invoice_number: "INV-2026-001",
  patient_id: "p-001",
  patient_name: "Ravi Kumar",
  patient_avatar: null,
  invoice_date: "2026-04-20",
  due_date: "2026-04-30",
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
    { id: "item-2", description: "X-Ray", quantity: 100, unit_price: 30000, total: 30000 },
  ],
  created_at: "2026-04-20T08:00:00Z",
};

describe("PaymentSheet", () => {
  it("renders invoice details and line items", () => {
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    expect(screen.getByText("#INV-2026-001")).toBeInTheDocument();
    expect(screen.getByText("Consultation")).toBeInTheDocument();
    expect(screen.getByText("X-Ray")).toBeInTheDocument();
    expect(screen.getByText("₹590.00")).toBeInTheDocument();
  });

  it("renders payment method buttons", () => {
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    expect(screen.getByText("Cash")).toBeInTheDocument();
    expect(screen.getByText("Credit card")).toBeInTheDocument();
    expect(screen.getByText("Show More")).toBeInTheDocument();
  });

  it("reveals all payment methods when Show More is clicked", async () => {
    const user = userEvent.setup();
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Show More"));

    expect(screen.getByText("UPI")).toBeInTheDocument();
    expect(screen.getByText("QR Code")).toBeInTheDocument();
  });

  it("advances to cash form when Cash method is selected", async () => {
    const user = userEvent.setup();
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Cash"));

    expect(screen.getByText("Cash Payment")).toBeInTheDocument();
    expect(screen.getByDisplayValue("590.00")).toBeInTheDocument();
  });

  it("disables Pay button when cash amount is empty or zero", async () => {
    const user = userEvent.setup();
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Cash"));

    const payButton = screen.getByRole("button", { name: "Pay" });
    // Default value is 590.00 so button should be enabled initially
    expect(payButton).not.toBeDisabled();

    const input = screen.getByPlaceholderText("0.00");
    await user.clear(input);
    await user.type(input, "0");

    expect(payButton).toBeDisabled();
  });

  it("populates amount via quick-select buttons", async () => {
    const user = userEvent.setup();
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Cash"));
    await user.click(screen.getByText("₹50"));

    expect(screen.getByDisplayValue("50")).toBeInTheDocument();
  });

  it("calls onPaymentComplete with correct amount and shows success", async () => {
    const user = userEvent.setup({ delay: null });
    const onPaymentComplete = vi.fn();
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={onPaymentComplete}
      />,
    );

    await user.click(screen.getByText("Cash"));
    const input = screen.getByPlaceholderText("0.00");
    await user.clear(input);
    await user.type(input, "600");

    await user.click(screen.getByRole("button", { name: "Pay" }));

    expect(onPaymentComplete).toHaveBeenCalledWith(60000, "cash");
    expect(screen.getByText("Payment successfully")).toBeInTheDocument();
  });

  it("navigates back from cash-form to method selection", async () => {
    const user = userEvent.setup();
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Cash"));
    expect(screen.getByText("Cash Payment")).toBeInTheDocument();

    // The icon-only back control has an accessible name.
    const backButton = screen.getByRole("button", { name: "Back" });
    expect(backButton.textContent).toBe("");
    await user.click(backButton);

    // After going back to method step, we should see all payment methods
    expect(screen.getByText("Select Payment Method")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
  });

  it("keeps the payment-method label stacked above the method list at every breakpoint", () => {
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    const label = screen.getByText("Select a payment method");
    const footer = label.closest('[data-slot="drawer-footer"]');
    expect(footer).not.toBeNull();

    // coss DrawerFooter switches to `sm:flex-row sm:justify-end`; this footer must
    // stay a column so the label is not squeezed beside the method buttons on desktop.
    const footerClasses = footer!.className.split(/\s+/);
    expect(footerClasses).toContain("flex-col");
    expect(footerClasses).toContain("sm:flex-col");
    expect(footerClasses).not.toContain("sm:flex-row");
    expect(footerClasses).not.toContain("sm:justify-end");

    // The method list is a real column so its gap applies between the buttons.
    const methodList = screen.getByRole("button", { name: "Cash" }).parentElement!;
    expect(methodList.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["flex", "flex-col", "gap-2", "w-full"]),
    );
  });

  it("labels the note and amount fields through coss Field", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("Add Note (Optional)")).toBe(
      screen.getByPlaceholderText("Type a message..."),
    );

    await user.click(screen.getByText("Cash"));

    expect(screen.getByLabelText("Input amount")).toBe(screen.getByPlaceholderText("0.00"));
  });

  it("confirms a payment with the coss empty-state pattern and a payment details card", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <PaymentSheet
        invoice={mockInvoice}
        isOpen={true}
        onClose={vi.fn()}
        onPaymentComplete={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Cash"));
    await user.click(screen.getByRole("button", { name: "Pay" }));

    const title = screen.getByText("Payment successfully");
    expect(title).toHaveAttribute("data-slot", "empty-title");
    const details = screen.getByText("Payment Details").closest('[data-slot="card"]');
    expect(details).not.toBeNull();
  });

  it("returns null when invoice is null", () => {
    const { container } = render(
      <PaymentSheet invoice={null} isOpen={true} onClose={vi.fn()} onPaymentComplete={vi.fn()} />,
    );

    expect(container.firstChild).toBeNull();
  });
});
