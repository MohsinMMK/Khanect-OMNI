import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { NotificationItem } from "./NotificationItem";

describe("NotificationItem", () => {
  it("shows the type as a small coss Badge and keeps alerts destructive", () => {
    render(
      <NotificationItem title="Low SpO2" message="Bed 4" timestamp="2 minutes ago" type="alert" read={false} />,
    );
    const badge = screen.getByText("Alert");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.classList).toContain("bg-destructive");
    expect(badge.className).not.toMatch(/text-\[\d+px\]/);
  });

  it("sets the timestamp in the coss xs size", () => {
    render(
      <NotificationItem title="Claim" message="Approved" timestamp="1 hour ago" type="billing" read />,
    );
    const time = screen.getByText("1 hour ago");
    expect(time.classList).toContain("text-xs");
    expect(time.className).not.toMatch(/text-\[\d+px\]/);
  });
});
