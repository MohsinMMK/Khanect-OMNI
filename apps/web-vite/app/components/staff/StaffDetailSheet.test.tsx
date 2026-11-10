import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { StaffDetailSheet } from "./StaffDetailSheet";

const staff = {
  id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeee1234",
  first_name: "Ravi",
  last_name: "Kumar",
  email: "ravi@example.com",
  role: "admin",
  created_at: "2026-01-01T00:00:00.000Z",
  phone: "+91 98765 43210",
  nationality: "Korean",
};

describe("StaffDetailSheet", () => {
  it("peeks with coss badges and a description list of facts", () => {
    render(<StaffDetailSheet staff={staff} open onOpenChange={vi.fn()} />);

    expect(screen.getByText("Administrator")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("Active")).toHaveAttribute("data-slot", "badge");
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "Email",
      "Phone",
      "Nationality",
      "Staff ID",
    ]);
    expect(screen.getByText("Standard")).toHaveAttribute("data-slot", "badge");
  });

  it("labels its peek actions", async () => {
    const user = userEvent.setup({ delay: null });
    const onEmail = vi.fn();
    const onDelete = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <StaffDetailSheet
        staff={staff}
        open
        onOpenChange={onOpenChange}
        onEmail={onEmail}
        onDelete={onDelete}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Email Ravi Kumar" }));
    await user.click(screen.getByRole("button", { name: "Delete Ravi Kumar" }));

    expect(onEmail).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("expands into a labelled edit form and saves", async () => {
    const user = userEvent.setup({ delay: null });
    const onSave = vi.fn();
    render(<StaffDetailSheet staff={staff} open onOpenChange={vi.fn()} onSave={onSave} />);

    await user.click(screen.getByRole("button", { name: "Edit Ravi Kumar" }));

    for (const title of ["Contact Information", "Additional Details", "Staff ID"]) {
      expect(screen.getByRole("heading", { name: title }).className).not.toContain("uppercase");
    }
    const firstName = screen.getByLabelText("First Name");
    expect(firstName).toHaveAttribute("data-slot", "input");
    await user.clear(firstName);
    await user.type(firstName, "Ravindra");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ first_name: "Ravindra" }));
    expect(screen.getByRole("button", { name: "Expand panel" })).toBeInTheDocument();
  });
});
