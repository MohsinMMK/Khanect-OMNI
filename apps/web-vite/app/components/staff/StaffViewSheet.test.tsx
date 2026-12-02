import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { StaffViewSheet } from "./StaffViewSheet";

const staff = {
  id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeee1234",
  first_name: "Ravi",
  last_name: "Kumar",
  email: "ravi@example.com",
  role: "provider",
  created_at: "2026-01-01T00:00:00.000Z",
  phone: "+91 98765 43210",
  status: "onboarding" as const,
  nationality: "Japanese",
  location: "Madrid, Spain",
};

function renderSheet(overrides: Partial<typeof staff> & { role?: string } = {}) {
  const props = {
    onOpenChange: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onEmail: vi.fn(),
  };
  render(<StaffViewSheet staff={{ ...staff, ...overrides }} open {...props} />);
  return props;
}

describe("StaffViewSheet", () => {
  it("shows role and status as coss badges", () => {
    renderSheet();

    expect(screen.getByText("Healthcare Provider")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("Onboarding")).toHaveAttribute("data-slot", "badge");
  });

  it("groups details in coss frames with description lists", () => {
    renderSheet();

    for (const title of ["Contact Information", "Additional Details", "Role Configuration"]) {
      expect(screen.getByText(title).closest('[data-slot="frame"]')).not.toBeNull();
    }
    const contact = screen.getByText("Contact Information").closest('[data-slot="frame"]') as HTMLElement;
    expect(within(contact).getAllByRole("term").map((term) => term.textContent)).toEqual([
      "Email Address",
      "Phone Number",
      "Location",
    ]);
    expect(within(contact).getByText("ravi@example.com").tagName).toBe("DD");
    expect(screen.getByText("#EEEE1234")).toBeInTheDocument();
  });

  it("runs the footer actions", async () => {
    const user = userEvent.setup({ delay: null });
    const props = renderSheet();

    await user.click(screen.getByRole("button", { name: "Email" }));
    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(props.onEmail).toHaveBeenCalledTimes(1);
    expect(props.onEdit).toHaveBeenCalledTimes(1);
    expect(props.onOpenChange).toHaveBeenCalledWith(false);
    expect(props.onDelete).toHaveBeenCalledTimes(1);
  });
});
