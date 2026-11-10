import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { ClaimWorkflowActions } from "./ClaimWorkflowActions";

function steps() {
  return within(screen.getByRole("list", { name: "Claim workflow" })).getAllByRole("listitem");
}

describe("ClaimWorkflowActions", () => {
  it("renders the workflow as an ordered list of coss badges with the current step marked", () => {
    render(<ClaimWorkflowActions status="under_review" onTransition={vi.fn()} />);

    const items = steps();
    expect(items.map((item) => item.textContent)).toEqual([
      "Draft",
      "Submitted",
      "Under Review",
      "Approved",
      "Paid",
    ]);
    for (const item of items) {
      expect(item.querySelector('[data-slot="badge"]')).not.toBeNull();
    }
    expect(items[2]).toHaveAttribute("aria-current", "step");
    expect(items.filter((item) => item.hasAttribute("aria-current"))).toHaveLength(1);
  });

  it("keeps a rejected claim's review step red and nothing else", () => {
    render(<ClaimWorkflowActions status="rejected" onTransition={vi.fn()} />);

    const badges = steps().map((item) => item.querySelector('[data-slot="badge"]')!);
    expect(badges[2].className).toContain("destructive");
    expect(badges.filter((badge) => badge.className.includes("destructive"))).toHaveLength(1);
    expect(screen.getByText("This claim has been rejected.")).toHaveClass("text-destructive");
  });

  it("offers the valid transitions as buttons", async () => {
    const user = userEvent.setup({ delay: null });
    const onTransition = vi.fn();
    render(<ClaimWorkflowActions status="under_review" onTransition={onTransition} />);

    await user.click(screen.getByRole("button", { name: "Approve" }));
    await user.click(screen.getByRole("button", { name: "Reject" }));

    expect(onTransition.mock.calls).toEqual([["approved"], ["rejected"]]);
  });
});
