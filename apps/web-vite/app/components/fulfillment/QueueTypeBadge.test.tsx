import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { badgeVariants, cn } from "@khanect/ui";
import { QueueTypeBadge } from "./QueueTypeBadge";

describe("QueueTypeBadge", () => {
  it("renders prescription as the stock coss default (primary) Badge", () => {
    render(<QueueTypeBadge type="prescription" />);
    const badge = screen.getByText("Prescription");

    expect(badge).toHaveAttribute("data-slot", "badge");
    // Stock variant only: no hand-built tint layered over the coss Badge.
    expect(badge.className).toBe(cn(badgeVariants({ variant: "default" })));
  });

  it("renders requisition as the stock coss secondary Badge", () => {
    render(<QueueTypeBadge type="requisition" />);
    const badge = screen.getByText("Requisition");

    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).toBe(cn(badgeVariants({ variant: "secondary" })));
  });
});
