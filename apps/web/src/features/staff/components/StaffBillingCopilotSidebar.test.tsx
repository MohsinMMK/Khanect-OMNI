import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { StaffBillingCopilotSidebar } from "./StaffBillingCopilotSidebar"

const mockContext = {
  source: "patient-search" as const,
  patientId: "patient-123",
  patientName: "John Doe",
  balanceDue: 50000,
  currency: "INR",
  insuranceStatus: "verified" as const,
  summary: "Patient has outstanding balance",
}

const mockOnClose = vi.fn()

describe("StaffBillingCopilotSidebar", () => {
  it("renders with patient context", () => {
    render(<StaffBillingCopilotSidebar context={mockContext} onClose={mockOnClose} />)

    expect(screen.getByTestId("staff-billing-copilot-sidebar")).toBeInTheDocument()
    expect(screen.getByText("John Doe")).toBeInTheDocument()
    expect(screen.getByText("ID: patient-123")).toBeInTheDocument()
  })

  it("displays balance information", () => {
    render(<StaffBillingCopilotSidebar context={mockContext} onClose={mockOnClose} />)

    expect(screen.getByText("Current balance")).toBeInTheDocument()
    expect(screen.getByText("₹500.00")).toBeInTheDocument()
  })

  it("shows insurance status", () => {
    render(<StaffBillingCopilotSidebar context={mockContext} onClose={mockOnClose} />)

    expect(screen.getByText("Insurance:")).toBeInTheDocument()
    expect(screen.getByText("Verified")).toBeInTheDocument()
  })

  it("disables process payment button when no outstanding balance", () => {
    const contextNoBalance = { ...mockContext, balanceDue: 0 }
    render(<StaffBillingCopilotSidebar context={contextNoBalance} onClose={mockOnClose} />)

    const paymentButton = screen.getByTestId("process-payment-button")
    expect(paymentButton).toBeDisabled()
  })

  it("enables process payment button when there is outstanding balance", () => {
    render(<StaffBillingCopilotSidebar context={mockContext} onClose={mockOnClose} />)

    const paymentButton = screen.getByTestId("process-payment-button")
    expect(paymentButton).not.toBeDisabled()
  })

  it("renders action buttons", () => {
    render(<StaffBillingCopilotSidebar context={mockContext} onClose={mockOnClose} />)

    expect(screen.getByTestId("create-invoice-button")).toBeInTheDocument()
    expect(screen.getByTestId("process-payment-button")).toBeInTheDocument()
    expect(screen.getByTestId("verify-insurance-button")).toBeInTheDocument()
  })

  it("accepts onClose prop for interface compatibility", () => {
    // Close button was removed from the component; onClose is kept for interface compatibility
    render(<StaffBillingCopilotSidebar context={mockContext} onClose={mockOnClose} />)

    expect(screen.getByTestId("staff-billing-copilot-sidebar")).toBeInTheDocument()
  })

  it("renders suggested prompts", () => {
    render(<StaffBillingCopilotSidebar context={mockContext} onClose={mockOnClose} />)

    expect(screen.getByText(/Create a new invoice for John Doe/)).toBeInTheDocument()
    expect(screen.getByText(/Process a payment for John Doe/)).toBeInTheDocument()
    expect(screen.getByText(/Verify insurance coverage for John Doe/)).toBeInTheDocument()
  })

  it("shows empty state when no patient context", () => {
    const emptyContext = {
      source: "billing-dashboard" as const,
      patientName: undefined,
      patientId: undefined,
    }

    render(<StaffBillingCopilotSidebar context={emptyContext} onClose={mockOnClose} />)

    expect(screen.getByText("No patient preloaded")).toBeInTheDocument()
  })

  it("displays different insurance status colors", () => {
    const pendingContext = { ...mockContext, insuranceStatus: "pending" as const }
    const { rerender } = render(
      <StaffBillingCopilotSidebar context={pendingContext} onClose={mockOnClose} />
    )

    expect(screen.getByText("Pending")).toBeInTheDocument()

    const unverifiedContext = { ...mockContext, insuranceStatus: "unverified" as const }
    rerender(<StaffBillingCopilotSidebar context={unverifiedContext} onClose={mockOnClose} />)

    expect(screen.getByText("Unverified")).toBeInTheDocument()
  })
})
