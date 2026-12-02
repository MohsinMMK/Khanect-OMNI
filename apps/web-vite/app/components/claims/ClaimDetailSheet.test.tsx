import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { DataLayerRuntime, InsuranceClaim } from "@khanect/data-layer";

const mutateAsync = vi.fn();

vi.mock("@khanect/data-layer", () => ({
  useClaimDetail: () => ({ data: undefined }),
  useUpdateClaimStatusMutation: () => ({ mutateAsync, isPending: false }),
}));

import { ClaimDetailSheet } from "./ClaimDetailSheet";

const claim: InsuranceClaim = {
  id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  tenant_id: "11111111-1111-4111-8111-111111111111",
  claim_number: "CLM-2026-0042",
  patient_id: "22222222-2222-4222-8222-222222222222",
  insurance_policy_id: "POL-889",
  claim_amount: 1250000,
  approved_amount: 0,
  status: "submitted",
  submission_date: "2026-11-01T00:00:00Z",
  resubmission_count: 0,
  created_at: "2026-11-01T00:00:00Z",
  updated_at: "2026-11-01T00:00:00Z",
  created_by: "33333333-3333-4333-8333-333333333333",
  updated_by: "33333333-3333-4333-8333-333333333333",
};

/**
 * Base UI Drawer skips its swipe-to-dismiss gesture (and so leaves text selectable)
 * only for pointers that land inside `DrawerContent` or a swipe-ignore element.
 */
function isSwipeExempt(element: Element) {
  return element.closest("[data-drawer-content], [data-base-ui-swipe-ignore]") !== null;
}

describe("ClaimDetailSheet", () => {
  it("keeps the claim number in the header selectable instead of starting a swipe", () => {
    render(
      <ClaimDetailSheet
        claim={claim}
        open
        onOpenChange={vi.fn()}
        runtime={{} as DataLayerRuntime}
      />,
    );

    const title = screen.getByRole("heading", { name: /Claim CLM-2026-0042/ });
    expect(title.closest('[data-slot="drawer-header"]')).not.toBeNull();
    expect(isSwipeExempt(title)).toBe(true);
  });

  it("shows claim facts as a description list and linked invoices as badges", () => {
    render(
      <ClaimDetailSheet
        claim={{ ...claim, invoice_ids: ["INV-1", "INV-2"] }}
        open
        onOpenChange={vi.fn()}
        runtime={{} as DataLayerRuntime}
      />,
    );

    const terms = screen.getAllByRole("term").map((term) => term.textContent);
    expect(terms).toEqual(
      expect.arrayContaining(["Patient ID", "Policy ID", "Claim Amount", "Submission Date"]),
    );
    expect(screen.getByText("INV-1")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("INV-2")).toHaveAttribute("data-slot", "badge");
  });

  it("labels the review inputs through coss Field", () => {
    render(
      <ClaimDetailSheet
        claim={{ ...claim, status: "under_review" }}
        open
        onOpenChange={vi.fn()}
        runtime={{} as DataLayerRuntime}
      />,
    );

    expect(screen.getByLabelText("Approved Amount (₹)")).toHaveAttribute("type", "number");
    expect(screen.getByLabelText("Rejection Reason")).toHaveAttribute(
      "placeholder",
      "Reason for rejection",
    );
  });

  it("shows a failed status change as a coss error alert", async () => {
    const user = userEvent.setup({ delay: null });
    mutateAsync.mockRejectedValueOnce(
      new Error('update or delete on table "claims" violates foreign key constraint claims_invoice_fk'),
    );
    render(
      <ClaimDetailSheet
        claim={claim}
        open
        onOpenChange={vi.fn()}
        runtime={{} as DataLayerRuntime}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Start Review" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Couldn't update the claim status. Try again.");
    expect(alert).not.toHaveTextContent("claims_invoice_fk");
  });
});
