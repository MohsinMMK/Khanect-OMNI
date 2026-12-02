import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { StaffCard } from "./StaffCard";
import type { StaffMember } from "@khanect/data-layer";

function createStaff(overrides: Partial<StaffMember> = {}): StaffMember {
  return {
    id: "staff-001",
    first_name: "Ravi",
    last_name: "Kumar",
    email: "ravi@khanect.com",
    role: "admin",
    created_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

async function chooseAction(name: string) {
  const user = userEvent.setup({ delay: null });
  await user.click(screen.getByRole("button", { name: "Ravi Kumar actions" }));
  await user.click(await screen.findByRole("menuitem", { name }));
}

describe("StaffCard", () => {
  it("renders staff name and email in a coss card", () => {
    render(<StaffCard staff={createStaff()} />);

    expect(screen.getByText("Ravi Kumar").closest('[data-slot="card"]')).not.toBeNull();
    expect(screen.getByText("ravi@khanect.com")).toBeInTheDocument();
  });

  it("renders avatar initials", () => {
    render(<StaffCard staff={createStaff()} />);

    expect(screen.getByText("RK")).toBeInTheDocument();
  });

  it("renders the role as a coss badge without uppercase styling", () => {
    render(<StaffCard staff={createStaff({ role: "provider" })} />);

    const badge = screen.getByText("provider");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).not.toContain("uppercase");
  });

  it("shows activity as a labelled coss meter", () => {
    render(<StaffCard staff={createStaff()} />);

    const meter = screen.getByRole("meter", { name: "Activity" });
    const value = Number(meter.getAttribute("aria-valuenow"));
    expect(value).toBeGreaterThanOrEqual(60);
    expect(value).toBeLessThanOrEqual(100);
  });

  it("calls onView when card is clicked", async () => {
    const user = userEvent.setup({ delay: null });
    const onView = vi.fn();
    render(<StaffCard staff={createStaff()} onView={onView} />);

    await user.click(screen.getByText("Ravi Kumar"));
    expect(onView).toHaveBeenCalledTimes(1);
  });

  it("calls onEdit from the actions menu without opening the card", async () => {
    const onEdit = vi.fn();
    const onView = vi.fn();
    render(<StaffCard staff={createStaff()} onEdit={onEdit} onView={onView} />);

    await chooseAction("Edit");

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onView).not.toHaveBeenCalled();
  });

  it("calls onDelete from the actions menu", async () => {
    const onDelete = vi.fn();
    render(<StaffCard staff={createStaff()} onDelete={onDelete} />);

    await chooseAction("Delete");

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("calls onEmail from the actions menu", async () => {
    const onEmail = vi.fn();
    render(<StaffCard staff={createStaff()} onEmail={onEmail} />);

    await chooseAction("Send Email");

    expect(onEmail).toHaveBeenCalledTimes(1);
  });

  it("shows role override indicator when present", () => {
    render(<StaffCard staff={createStaff({ role_override: "temp_admin" })} />);

    expect(screen.getByText("Override")).toBeInTheDocument();
  });

  it("renders staff ID suffix in footer", () => {
    render(<StaffCard staff={createStaff({ id: "abc123-def456" })} />);

    expect(screen.getByText(/DEF456/)).toBeInTheDocument();
  });
});
