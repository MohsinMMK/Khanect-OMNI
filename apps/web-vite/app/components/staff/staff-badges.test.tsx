import { render, screen } from "@testing-library/react";
import { badgeVariants, cn } from "@khanect/ui";
import { describe, expect, it } from "vite-plus/test";
import { StaffFact, StaffRoleBadge, StaffStatusBadge, nationalityFlag } from "./staff-badges";

/** The exact class list the coss Badge renders for a variant. */
function badgeClass(variant: "outline" | "destructive") {
  return cn(badgeVariants({ variant }));
}

describe("StaffRoleBadge", () => {
  it("shows the role label in a coss badge in sentence case", () => {
    render(<StaffRoleBadge role="provider" />);

    const badge = screen.getByText("Healthcare Provider");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).not.toContain("uppercase");
  });

  it.each([
    ["admin", "Administrator"],
    ["provider", "Healthcare Provider"],
    ["fulfillment", "Fulfillment Staff"],
    ["facilities", "Facilities Staff"],
  ])("renders %s as an outline badge labelled %s", (role, label) => {
    render(<StaffRoleBadge role={role} />);

    const badge = screen.getByText(label);
    expect(badge.className).toBe(badgeClass("outline"));
    expect(badge.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps super admins red and nothing else", () => {
    const { rerender } = render(<StaffRoleBadge role="super_admin" />);
    expect(screen.getByText("Super Admin").className).toBe(badgeClass("destructive"));
    expect(screen.getByText("Super Admin").className).toContain("destructive");

    rerender(<StaffRoleBadge role="admin" />);
    expect(screen.getByText("Administrator").className).not.toContain("destructive");
  });

  it("matches roles case-insensitively", () => {
    render(<StaffRoleBadge role="SUPER_ADMIN" />);

    expect(screen.getByText("Super Admin").className).toBe(badgeClass("destructive"));
  });

  it("falls back to the raw role and accepts a label override", () => {
    const { rerender } = render(<StaffRoleBadge role="lab_tech" />);
    expect(screen.getByText("lab tech")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("lab tech").className).toBe(badgeClass("outline"));

    rerender(<StaffRoleBadge role="admin" label="admin" />);
    expect(screen.getByText("admin")).toHaveAttribute("data-slot", "badge");
  });
});

describe("StaffStatusBadge", () => {
  it.each([
    ["active", "Active", "bg-chart-2"],
    ["onboarding", "Onboarding", "bg-chart-3"],
    ["terminated", "Terminated", "bg-destructive"],
  ])("renders %s as an outline badge labelled %s with a %s dot", (status, label, dot) => {
    render(<StaffStatusBadge status={status} />);

    const badge = screen.getByText(label);
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).toBe(badgeClass("outline"));
    const marker = badge.querySelector("span[aria-hidden='true']");
    expect(marker?.className).toContain(dot);
  });

  it("defaults to active when the status is missing, empty or unknown", () => {
    const { rerender } = render(<StaffStatusBadge />);
    expect(screen.getByText("Active")).toHaveAttribute("data-slot", "badge");

    rerender(<StaffStatusBadge status="" />);
    expect(screen.getByText("Active")).toHaveAttribute("data-slot", "badge");

    rerender(<StaffStatusBadge status="retired" />);
    expect(screen.getByText("Active")).toHaveAttribute("data-slot", "badge");
  });
});

describe("nationalityFlag", () => {
  it.each([
    ["japanese", "🇯🇵"],
    ["american", "🇺🇸"],
    ["brazilian", "🇧🇷"],
    ["korean", "🇰🇷"],
    ["indonesian", "🇮🇩"],
  ])("maps %s to its flag", (nationality, flag) => {
    expect(nationalityFlag(nationality)).toBe(flag);
  });

  it("matches nationalities case-insensitively", () => {
    expect(nationalityFlag("Japanese")).toBe("🇯🇵");
    expect(nationalityFlag("AMERICAN")).toBe("🇺🇸");
  });

  it("falls back to a globe for missing or unknown nationalities", () => {
    expect(nationalityFlag()).toBe("🌍");
    expect(nationalityFlag("")).toBe("🌍");
    expect(nationalityFlag("indian")).toBe("🌍");
  });
});

describe("StaffFact", () => {
  it("renders a term and description with a decorative icon", () => {
    render(
      <dl>
        <StaffFact icon={<svg data-testid="fact-icon" />} label="Email Address">
          ravi@example.com
        </StaffFact>
      </dl>,
    );

    expect(screen.getByRole("term")).toHaveTextContent("Email Address");
    expect(screen.getByRole("definition")).toHaveTextContent("ravi@example.com");
    expect(screen.getByText("ravi@example.com").tagName).toBe("DD");
    expect(screen.getByTestId("fact-icon").parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it("accepts a text icon and merges a custom class", () => {
    const { container } = render(
      <dl>
        <StaffFact icon={nationalityFlag("korean")} label="Nationality" className="col-span-2">
          Korean
        </StaffFact>
      </dl>,
    );

    expect(screen.getByText("🇰🇷")).toHaveAttribute("aria-hidden", "true");
    const fact = container.querySelector("dl > div");
    expect(fact?.className).toContain("col-span-2");
    expect(fact?.className).toContain("gap-3");
  });
});
