import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { ClaimsTable } from "./ClaimsTable";
import type { InsuranceClaim } from "@khanect/data-layer";

const mockClaims: InsuranceClaim[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440000",
    tenant_id: "550e8400-e29b-41d4-a716-446655440001",
    claim_number: "CLM-2026-0001",
    patient_id: "550e8400-e29b-41d4-a716-446655440002",
    insurance_policy_id: "POL-123456",
    claim_amount: 500000,
    approved_amount: 0,
    status: "submitted",
    submission_date: "2026-04-20",
    resubmission_count: 0,
    created_at: "2026-04-20T08:00:00Z",
    updated_at: "2026-04-20T08:00:00Z",
    created_by: "550e8400-e29b-41d4-a716-446655440003",
    updated_by: "550e8400-e29b-41d4-a716-446655440003",
    invoice_ids: ["INV-001"],
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440010",
    tenant_id: "550e8400-e29b-41d4-a716-446655440001",
    claim_number: "CLM-2026-0002",
    patient_id: "550e8400-e29b-41d4-a716-446655440012",
    insurance_policy_id: "POL-789012",
    insurance_provider: "Star Health",
    claim_amount: 1250000,
    approved_amount: 1000000,
    status: "approved",
    submission_date: "2026-04-15",
    approval_date: "2026-04-18",
    resubmission_count: 0,
    created_at: "2026-04-15T10:00:00Z",
    updated_at: "2026-04-18T14:00:00Z",
    created_by: "550e8400-e29b-41d4-a716-446655440003",
    updated_by: "550e8400-e29b-41d4-a716-446655440003",
    invoice_ids: ["INV-002", "INV-003"],
  },
];

describe("ClaimsTable", () => {
  it("renders claim rows with formatted data", () => {
    render(<ClaimsTable claims={mockClaims} />);

    expect(screen.getByText("CLM-2026-0001")).toBeInTheDocument();
    expect(screen.getByText("CLM-2026-0002")).toBeInTheDocument();
    expect(screen.getByText("₹5,000.00")).toBeInTheDocument();
    expect(screen.getByText("₹12,500.00")).toBeInTheDocument();
    expect(screen.getByText("₹10,000.00")).toBeInTheDocument();
  });

  it("shows empty state when no claims", () => {
    render(<ClaimsTable claims={[]} />);

    expect(screen.getByText("No claims found")).toBeInTheDocument();
  });

  it("shows skeleton loader when isLoading", () => {
    const { container } = render(<ClaimsTable claims={[]} isLoading />);

    expect(container.querySelectorAll("[class*='animate-pulse']").length).toBeGreaterThan(0);
  });

  it("calls onViewClaim when view button is clicked", async () => {
    const user = userEvent.setup();
    const onViewClaim = vi.fn();
    render(<ClaimsTable claims={mockClaims} onViewClaim={onViewClaim} />);

    const viewButtons = screen.getAllByRole("button", { name: "View claim" });
    await user.click(viewButtons[0]);

    expect(onViewClaim).toHaveBeenCalledWith(mockClaims[0]);
  });
});
