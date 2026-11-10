import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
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

/** Stat values, in display order (each rendered as the <dd> of its label). */
function statValues(): HTMLElement[] {
  return screen.getAllByRole("definition");
}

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
    const values = statValues();
    expect(values[0].textContent).toBe("5");
    expect(values[2].textContent).toBe("1"); // Admins (only "admin", not super_admin)
  });

  it("renders admin overview with super admin count", () => {
    const staff = [
      createStaff({ role: "admin" }),
      createStaff({ role: "admin" }),
      createStaff({ role: "super_admin" }),
    ];

    render(<StaffStatsCard role="admin" staff={staff} />);

    expect(screen.getByText("Admin Overview")).toBeInTheDocument();
    const values = statValues();
    expect(values[0].textContent).toBe("3"); // Total Admins
    expect(values[1].textContent).toBe("1"); // Super Admins
  });

  it("renders provider overview stats", () => {
    const staff = [
      createStaff({ role: "provider" }),
      createStaff({ role: "provider" }),
      createStaff({ role: "provider" }),
    ];

    render(<StaffStatsCard role="provider" staff={staff} />);

    expect(screen.getByText("Provider Overview")).toBeInTheDocument();
    const values = statValues();
    expect(values[0].textContent).toBe("3"); // Total Providers
  });

  it("renders fulfillment overview stats", () => {
    const staff = [createStaff({ role: "fulfillment" }), createStaff({ role: "fulfillment" })];

    render(<StaffStatsCard role="fulfillment" staff={staff} />);

    expect(screen.getByText("Fulfillment Overview")).toBeInTheDocument();
    const values = statValues();
    expect(values[0].textContent).toBe("2"); // Total Staff
  });

  it("counts role overrides correctly", () => {
    const staff = [
      createStaff({ role: "admin", role_override: "temp_admin" }),
      createStaff({ role: "admin", role_override: "night_supervisor" }),
      createStaff({ role: "admin" }),
    ];

    render(<StaffStatsCard role="all" staff={staff} />);

    expect(screen.getByText("With Override")).toBeInTheDocument();
    const values = statValues();
    expect(values[1].textContent).toBe("2");
  });

  it("renders empty stats when no staff", () => {
    render(<StaffStatsCard role="all" staff={[]} />);

    expect(screen.getByText("Total Staff")).toBeInTheDocument();
    const values = statValues();
    expect(values.every((b) => b.textContent === "0")).toBe(true);
  });

  it("renders other roles overview for unknown roles", () => {
    const staff = [createStaff({ role: "security" }), createStaff({ role: "cleaning" })];

    render(<StaffStatsCard role="other" staff={staff} />);

    expect(screen.getByText("Other Roles Overview")).toBeInTheDocument();
    const values = statValues();
    expect(values[0].textContent).toBe("2"); // Total
  });

  it("renders each stat as a labelled term/value pair", () => {
    render(<StaffStatsCard role="admin" staff={[createStaff({ role: "admin" })]} />);

    const terms = screen.getAllByRole("term").map((term) => term.textContent);
    expect(terms).toEqual(["Total Admins", "Super Admins", "With Override"]);
    expect(statValues().map((value) => value.textContent)).toEqual(["1", "0", "0"]);
  });

  it("keeps metric values large at every breakpoint (no Badge size classes shrinking them)", () => {
    render(<StaffStatsCard role="provider" staff={[createStaff({ role: "provider" })]} />);

    // "Total Providers" is the only stat with the value 1.
    const value = screen.getByText("1");
    // coss Badge adds `sm:text-xs sm:h-4.5`, which undoes a large text size on desktop.
    expect(value).not.toHaveAttribute("data-slot", "badge");
    const classes = value.className.split(/\s+/);
    expect(classes).toContain("text-lg");
    expect(classes.some((cls) => /^\w+:(text-(xs|sm|base)|h-)/.test(cls))).toBe(false);
  });
});
