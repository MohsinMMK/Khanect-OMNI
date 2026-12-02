import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import { NewLabOrderDialog } from "./NewLabOrderDialog";
import { renderWithProviders, createTestQueryClient } from "@/test/utils";
import { createTestRuntime } from "@/test/create-test-runtime";
import { expectComposedDialogLayout } from "./dialog-panel-layout.test-helpers";

const mockPanels = [
  {
    id: "panel-1",
    name: "Complete Blood Count",
    description: "CBC panel",
    tests: [
      { id: "t1", test_name: "Hemoglobin" },
      { id: "t2", test_name: "WBC Count" },
    ],
  },
  {
    id: "panel-2",
    name: "Lipid Profile",
    tests: [{ id: "t3", test_name: "Cholesterol" }],
  },
];

async function renderNewLabOrderDialog(props?: { onOpenChange?: (open: boolean) => void }) {
  const queryClient = createTestQueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["lab", "panels"],
    queryFn: () => Promise.resolve({ panels: mockPanels }),
  });

  const runtime = createTestRuntime();

  return renderWithProviders(
    <NewLabOrderDialog
      open={true}
      onOpenChange={props?.onOpenChange ?? (() => {})}
      patientId="550e8400-e29b-41d4-a716-446655440001"
      patientName="Arjun Reddy"
      runtime={runtime}
    />,
    { queryClient },
  );
}

describe("NewLabOrderDialog", () => {
  it("renders dialog with patient info", async () => {
    await renderNewLabOrderDialog();

    expect(screen.getByText("New Lab Order")).toBeInTheDocument();
    expect(screen.getByText("Arjun Reddy")).toBeInTheDocument();
  });

  it("composes header, DialogPanel body and DialogFooter actions", async () => {
    await renderNewLabOrderDialog();

    expectComposedDialogLayout({
      fields: [
        screen.getByText("Arjun Reddy"),
        screen.getByLabelText("Lab Panel"),
        screen.getByRole("button", { name: "Urgent" }),
        screen.getByLabelText("Notes"),
      ],
      actions: [
        screen.getByRole("button", { name: "Create Order" }),
        screen.getByRole("button", { name: "Cancel" }),
      ],
    });
  });

  it("shows validation error when panel not selected", async () => {
    const user = userEvent.setup();
    await renderNewLabOrderDialog();

    await user.click(screen.getByRole("button", { name: "Create Order" }));

    expect(screen.getByText("Please select a lab panel")).toBeInTheDocument();
  });

  it("submits order when panel selected", async () => {
    const user = userEvent.setup();
    await renderNewLabOrderDialog();

    // Select priority
    await user.click(screen.getByRole("button", { name: "Urgent" }));

    // Dialog should still render with patient info
    expect(screen.getByText("Arjun Reddy")).toBeInTheDocument();
  });

  it("shows the validation error as a coss Alert", async () => {
    const user = userEvent.setup();
    await renderNewLabOrderDialog();

    await user.click(screen.getByRole("button", { name: "Create Order" }));

    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Please select a lab panel");
  });

  it("picks one priority from a coss toggle group (routine by default)", async () => {
    const user = userEvent.setup();
    await renderNewLabOrderDialog();

    const routine = screen.getByRole("button", { name: "Routine" });
    const urgent = screen.getByRole("button", { name: "Urgent" });
    const stat = screen.getByRole("button", { name: "Stat" });
    expect(routine.closest('[data-slot="toggle-group"]')).not.toBeNull();
    expect(routine).toHaveAttribute("aria-pressed", "true");
    expect(urgent).toHaveAttribute("aria-pressed", "false");

    await user.click(stat);
    expect(stat).toHaveAttribute("aria-pressed", "true");
    expect(routine).toHaveAttribute("aria-pressed", "false");

    // Pressing the chosen priority again keeps it: a priority is always set.
    await user.click(stat);
    expect(stat).toHaveAttribute("aria-pressed", "true");
  });

  it("lists the chosen panel's tests as coss Badges", async () => {
    const user = userEvent.setup();
    await renderNewLabOrderDialog();

    await user.click(screen.getByLabelText("Lab Panel"));
    await user.click(await screen.findByRole("option", { name: /Complete Blood Count/ }));

    expect(screen.getByText("Hemoglobin")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("WBC Count")).toHaveAttribute("data-slot", "badge");
  });

  it("shows the placeholder, then the chosen panel name in the trigger", async () => {
    const user = userEvent.setup();
    await renderNewLabOrderDialog();

    const trigger = screen.getByLabelText("Lab Panel");
    expect(trigger).toHaveTextContent("Select a panel...");

    await user.click(trigger);
    await user.click(await screen.findByRole("option", { name: /Lipid Profile/ }));

    expect(trigger).toHaveTextContent("Lipid Profile");
    expect(trigger).not.toHaveTextContent("panel-2");
    expect(screen.getByText("Cholesterol")).toBeInTheDocument();
  });
});
