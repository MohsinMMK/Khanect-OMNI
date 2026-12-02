import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { StaffEditSheet } from "./StaffEditSheet";

const staff = {
  id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeee1234",
  first_name: "Ravi",
  last_name: "Kumar",
  email: "ravi@example.com",
  role: "super_admin",
  created_at: "2026-01-01T00:00:00.000Z",
};

describe("StaffEditSheet", () => {
  it("groups the form in coss frames and shows the role as a coss badge", () => {
    render(<StaffEditSheet staff={staff} open onOpenChange={vi.fn()} onSave={vi.fn()} />);

    for (const title of ["Personal Information", "Contact Information", "Additional Details"]) {
      const heading = screen.getByText(title);
      expect(heading.closest('[data-slot="frame"]')).not.toBeNull();
      expect(heading.className).not.toContain("uppercase");
    }
    const role = screen.getByText("Super Admin");
    expect(role).toHaveAttribute("data-slot", "badge");
    expect(role.className).toContain("destructive");
  });

  it("labels every input through coss Field", () => {
    render(<StaffEditSheet staff={staff} open onOpenChange={vi.fn()} onSave={vi.fn()} />);

    for (const label of [
      "First Name",
      "Last Name",
      "Job Title",
      "Email Address",
      "Phone",
      "Location",
      "Nationality",
      "Join Date",
      "Department",
    ]) {
      expect(screen.getByLabelText(label)).toHaveAttribute("data-slot", "input");
    }
    expect(screen.getByLabelText("First Name")).toHaveValue("Ravi");
  });

  it("saves the edited values and closes", async () => {
    const user = userEvent.setup({ delay: null });
    const onSave = vi.fn();
    const onOpenChange = vi.fn();
    render(<StaffEditSheet staff={staff} open onOpenChange={onOpenChange} onSave={onSave} />);

    const firstName = screen.getByLabelText("First Name");
    await user.clear(firstName);
    await user.type(firstName, "Ravindra");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ first_name: "Ravindra" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("starts empty in add mode with a Create action", () => {
    render(<StaffEditSheet open mode="add" onOpenChange={vi.fn()} onSave={vi.fn()} />);

    expect(screen.getByLabelText("First Name")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
  });
});
