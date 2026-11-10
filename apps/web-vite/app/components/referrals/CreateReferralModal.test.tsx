import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import { CreateReferralModal } from "./CreateReferralModal";
import { renderWithProviders, createTestQueryClient } from "@/test/utils";
import { createTestRuntime } from "@/test/create-test-runtime";

const mockHospitals = [
  { id: "hosp-1", name: "Metro Hospital", city: "Hyderabad" },
  { id: "hosp-2", name: "City Hospital", city: "Secunderabad" },
];

async function renderCreateReferralModal() {
  const queryClient = createTestQueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["network", "hospitals"],
    queryFn: () => Promise.resolve({ hospitals: mockHospitals }),
  });

  const runtime = createTestRuntime();

  return renderWithProviders(
    <CreateReferralModal
      patientId="550e8400-e29b-41d4-a716-446655440001"
      patientName="Arjun Reddy"
      onClose={() => {}}
      runtime={runtime}
    />,
    { queryClient },
  );
}

describe("CreateReferralModal", () => {
  it("renders modal with patient info", async () => {
    await renderCreateReferralModal();

    expect(screen.getByText("Create Referral")).toBeInTheDocument();
    expect(screen.getByText("Arjun Reddy")).toBeInTheDocument();
  });

  it("puts the fields in DialogPanel and the actions in DialogFooter (coss DialogPopup has no padding)", async () => {
    await renderCreateReferralModal();

    const reason = screen.getByPlaceholderText("e.g., Cardiac surgery required");
    expect(reason.closest('[data-slot="dialog-panel"]')).not.toBeNull();

    for (const name of ["Cancel", "Send Referral"]) {
      const button = screen.getByRole("button", { name });
      expect(button.closest('[data-slot="dialog-footer"]')).not.toBeNull();
      expect(button.closest('[data-slot="dialog-panel"]')).toBeNull();
    }
  });

  it("shows validation error when required fields missing", async () => {
    const user = userEvent.setup();
    await renderCreateReferralModal();

    await user.click(screen.getByRole("button", { name: "Send Referral" }));

    expect(screen.getByText("Target hospital and reason are required")).toBeInTheDocument();
  });

  it("allows selecting priority", async () => {
    const user = userEvent.setup();
    await renderCreateReferralModal();

    await user.click(screen.getByRole("button", { name: "Emergency" }));

    expect(screen.getByText("Create Referral")).toBeInTheDocument();
  });
});

describe("CreateReferralModal coss fields", () => {
  it("picks priority from a coss toggle group (one pressed at a time)", async () => {
    const user = userEvent.setup();
    await renderCreateReferralModal();

    const group = screen.getByRole("group", { name: "Priority" });
    const routine = within(group).getByRole("button", { name: "Routine" });
    const emergency = within(group).getByRole("button", { name: "Emergency" });
    expect(routine).toHaveAttribute("aria-pressed", "true");

    await user.click(emergency);
    expect(emergency).toHaveAttribute("aria-pressed", "true");
    expect(routine).toHaveAttribute("aria-pressed", "false");

    // Pressing the selected option again keeps a priority selected.
    await user.click(emergency);
    expect(emergency).toHaveAttribute("aria-pressed", "true");
  });

  it("labels the reason and notes fields through coss Field", async () => {
    await renderCreateReferralModal();

    expect(screen.getByLabelText("Reason for Referral")).toHaveAttribute(
      "placeholder",
      "e.g., Cardiac surgery required",
    );
    expect(screen.getByLabelText("Clinical Notes")).toHaveAttribute(
      "placeholder",
      "Patient history, current medications, etc.",
    );
  });

  it("shows the validation error in a coss error Alert", async () => {
    const user = userEvent.setup();
    await renderCreateReferralModal();

    await user.click(screen.getByRole("button", { name: "Send Referral" }));

    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Target hospital and reason are required");
  });
});
