import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { PatientViewSheet } from "./PatientViewSheet";

const patient = {
  id: "11111111-2222-3333-4444-5555abcdef12",
  first_name: "Asha",
  last_name: "Rao",
  email: "asha@example.com",
  phone: "9876543210",
  gender: "female",
  blood_group: "B+",
  allergies: "Peanuts",
  abha_id: "91-1234-5678-9012",
  emergency_contact_name: "Ravi Rao",
  emergency_contact_phone: "9000000000",
  created_at: "2026-01-01T00:00:00Z",
} as Parameters<typeof PatientViewSheet>[0]["patient"];

function renderSheet(overrides: Partial<Parameters<typeof PatientViewSheet>[0]> = {}) {
  const props = {
    patient,
    open: true,
    onOpenChange: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onEmail: vi.fn(),
    ...overrides,
  };
  render(<PatientViewSheet {...props} />);
  return props;
}

describe("PatientViewSheet", () => {
  it("renders the profile header with a coss Badge for the blood group", () => {
    renderSheet();

    expect(screen.getByRole("heading", { name: "Asha Rao" })).toBeInTheDocument();
    expect(screen.getByText("Patient ID: #ABCDEF12")).toBeInTheDocument();
    const bloodBadges = screen.getAllByText("B+");
    expect(bloodBadges.some((el) => el.closest('[data-slot="badge"]'))).toBe(true);
  });

  it.each(["Contact Information", "Medical Information", "ABHA (Ayushman Bharat)", "Emergency Contact"])(
    "renders the %s section as a coss CardFrame",
    (title) => {
      renderSheet();

      expect(screen.getByText(title)).toHaveAttribute("data-slot", "card-frame-title");
    },
  );

  it("lists each detail as a term and its value", () => {
    renderSheet();

    expect(screen.getByText("Email Address").tagName).toBe("DT");
    expect(screen.getByText("asha@example.com").tagName).toBe("DD");
    expect(screen.getByText("Peanuts").tagName).toBe("DD");
    expect(screen.getByText("91-1234-5678-9012").tagName).toBe("DD");
    expect(screen.getByText("Ravi Rao").tagName).toBe("DD");
  });

  it("falls back for missing details and hides the ABHA section", () => {
    renderSheet({
      patient: { ...patient!, email: undefined, abha_id: undefined, allergies: undefined },
    });

    expect(screen.getAllByText("Not provided").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("No known allergies")).toBeInTheDocument();
    expect(screen.queryByText("ABHA (Ayushman Bharat)")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Email" })).toBeDisabled();
  });

  it("wires the footer actions", async () => {
    const user = userEvent.setup();
    const props = renderSheet();

    await user.click(screen.getByRole("button", { name: "Email" }));
    expect(props.onEmail).toHaveBeenCalledWith(patient);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(props.onEdit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(props.onOpenChange).toHaveBeenCalledWith(false);
    expect(props.onDelete).toHaveBeenCalledWith(patient);
  });
});
