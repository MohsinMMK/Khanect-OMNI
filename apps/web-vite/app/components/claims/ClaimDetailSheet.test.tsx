import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import type { DataLayerRuntime, InsuranceClaim } from "@khanect/data-layer";

vi.mock("@khanect/data-layer", () => ({
  useClaimDetail: () => ({ data: undefined }),
  useUpdateClaimStatusMutation: () => ({ mutateAsync: vi.fn() }),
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
});
