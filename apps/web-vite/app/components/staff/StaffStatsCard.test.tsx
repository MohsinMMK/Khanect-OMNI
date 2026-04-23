import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { StaffStatsCard } from "./StaffStatsCard";
import type { StaffMember } from "@khanect/data-layer";

function createStaff(overrides: Partial<StaffMember> = {}): StaffMember {
  return {
    id: "staff-" + Math.random().toString(36).slice(2, 8),
    first_name: "Test",
    last_name: "User",
    email: "test@example.com",
    role: "admin",
    created_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

// Mock @khanect/ui to avoid heavy renders
vi.mock("@khanect/ui", () => ({
  Card: ({ children }: { children: React.ReactNode }) => <div data-testid="card">{children}</div>,
  CardHeader: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-header">{children}</div>
  ),
  CardTitle: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-title">{children}</div>
  ),
  CardContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-content">{children}</div>
  ),
  Badge: ({ children }: { children: React.ReactNode }) => (
    <span data-testid="badge">{children}</span>
  ),
}));

describe("StaffStatsCard", () => {
  it("renders all-staff overview stats", () => {
    const staff = [
      createStaff({ role: "admin" }),
      createStaff({ role: "provider" }),
      createStaff({ role: "provider" }),
      createStaff({ role: "fulfillment" }),
      createStaff({ role: "super_admin" }),
    ];

    render(<StaffStatsCard role="all" staff={staff} />);

    expect(screen.getByText("All Staff Overview")).toBeInTheDocument();
    expect(screen.getByText("Total Staff")).toBeInTheDocument();
    // 5 total staff
    const badges = screen.getAllByTestId("badge");
    expect(badges[0].textContent).toBe("5");
    expect(badges[2].textContent).toBe("1"); // Admins (only "admin", not super_admin)
  });

  it("renders admin overview with super admin count", () => {
    const staff = [
      createStaff({ role: "admin" }),
      createStaff({ role: "admin" }),
      createStaff({ role: "super_admin" }),
    ];

    render(<StaffStatsCard role="admin" staff={staff} />);

    expect(screen.getByText("Admin Overview")).toBeInTheDocument();
    const badges = screen.getAllByTestId("badge");
    expect(badges[0].textContent).toBe("3"); // Total Admins
    expect(badges[1].textContent).toBe("1"); // Super Admins
  });

  it("renders provider overview stats", () => {
    const staff = [
      createStaff({ role: "provider" }),
      createStaff({ role: "provider" }),
      createStaff({ role: "provider" }),
    ];

    render(<StaffStatsCard role="provider" staff={staff} />);

    expect(screen.getByText("Provider Overview")).toBeInTheDocument();
    const badges = screen.getAllByTestId("badge");
    expect(badges[0].textContent).toBe("3"); // Total Providers
  });

  it("renders fulfillment overview stats", () => {
    const staff = [createStaff({ role: "fulfillment" }), createStaff({ role: "fulfillment" })];

    render(<StaffStatsCard role="fulfillment" staff={staff} />);

    expect(screen.getByText("Fulfillment Overview")).toBeInTheDocument();
    const badges = screen.getAllByTestId("badge");
    expect(badges[0].textContent).toBe("2"); // Total Staff
  });

  it("counts role overrides correctly", () => {
    const staff = [
      createStaff({ role: "admin", role_override: "temp_admin" }),
      createStaff({ role: "admin", role_override: "night_supervisor" }),
      createStaff({ role: "admin" }),
    ];

    render(<StaffStatsCard role="all" staff={staff} />);

    expect(screen.getByText("With Override")).toBeInTheDocument();
    const badges = screen.getAllByTestId("badge");
    expect(badges[1].textContent).toBe("2");
  });

  it("renders empty stats when no staff", () => {
    render(<StaffStatsCard role="all" staff={[]} />);

    expect(screen.getByText("Total Staff")).toBeInTheDocument();
    const badges = screen.getAllByTestId("badge");
    expect(badges.every((b) => b.textContent === "0")).toBe(true);
  });

  it("renders other roles overview for unknown roles", () => {
    const staff = [createStaff({ role: "security" }), createStaff({ role: "cleaning" })];

    render(<StaffStatsCard role="other" staff={staff} />);

    expect(screen.getByText("Other Roles Overview")).toBeInTheDocument();
    const badges = screen.getAllByTestId("badge");
    expect(badges[0].textContent).toBe("2"); // Total
  });
});
