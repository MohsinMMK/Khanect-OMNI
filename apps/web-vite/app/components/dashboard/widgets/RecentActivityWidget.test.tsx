import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { RecentActivityWidget } from "./RecentActivityWidget";

describe("RecentActivityWidget", () => {
  it("renders with title and no decorative header action", () => {
    const { container } = render(<RecentActivityWidget />);

    expect(screen.getByText("Recent Activity")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="card-action"]')).toBeNull();
  });

  it("shows correct number of activity items", () => {
    render(<RecentActivityWidget />);

    // Mock data has 8 activity items
    const items = screen.getAllByText(/ago$/);
    expect(items.length).toBe(8);
  });

  it("displays correct event type badges", () => {
    render(<RecentActivityWidget />);

    expect(screen.getAllByText("Patient").length).toBe(2);
    expect(screen.getByText("Staff")).toBeInTheDocument();
    expect(screen.getAllByText("Appointment").length).toBe(2);
    expect(screen.getAllByText("Billing").length).toBe(2);
    expect(screen.getByText("Alert")).toBeInTheDocument();
  });

  it("renders actor names and actions", () => {
    render(<RecentActivityWidget />);

    expect(screen.getByText("Dr. Sharma")).toBeInTheDocument();
    expect(screen.getByText("Reception")).toBeInTheDocument();
    expect(screen.getByText("Billing Desk")).toBeInTheDocument();
    expect(screen.getByText("System")).toBeInTheDocument();
  });
});
