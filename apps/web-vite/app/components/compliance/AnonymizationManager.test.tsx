import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { renderWithProviders } from "@/test/utils";
import { AnonymizationManager } from "./AnonymizationManager";

const { updateJob, loadError } = vi.hoisted(() => ({
  updateJob: vi.fn(() => Promise.resolve({})),
  loadError: { value: null as Error | null },
}));

vi.mock("@/lib/server-fns/compliance-extended", () => ({
  anonymizationJobsQueryOptions: () => ({
    queryKey: ["compliance", "anonymization"],
    queryFn: () =>
      loadError.value ? Promise.reject(loadError.value) : Promise.resolve({
        jobs: [
          {
            id: "job-1",
            patient_ids: ["patient-1"],
            created_at: "2026-11-01T00:00:00.000Z",
            status: "pending",
            purpose: "Research",
          },
        ],
      }),
  }),
  createAnonymizationJobServerFn: vi.fn(),
  updateAnonymizationJobServerFn: updateJob,
}));

describe("AnonymizationManager dialogs", () => {
  beforeEach(() => updateJob.mockClear());

  it("details dialog puts its body in DialogPanel and its actions in DialogFooter", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AnonymizationManager />);

    await user.click(await screen.findByRole("button", { name: "View Details" }));

    const dialog = await screen.findByRole("dialog", { name: "Anonymization Request" });
    expect(
      within(dialog).getByText("Request ID").closest('[data-slot="dialog-panel"]'),
    ).not.toBeNull();

    for (const name of ["Close", "Reject", "Approve"]) {
      const button = within(dialog)
        .getAllByRole("button", { name })
        .find((b) => b.textContent === name)!;
      expect(button.closest('[data-slot="dialog-footer"]')).not.toBeNull();
      expect(button.closest('[data-slot="dialog-panel"]')).toBeNull();
    }
  });

  it("confirms approval in an AlertDialog and approves the request", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AnonymizationManager />);

    await user.click(await screen.findByRole("button", { name: "Approve" }));

    const confirm = await screen.findByRole("alertdialog", {
      name: "Approve Anonymization Request",
    });
    const action = within(confirm).getByRole("button", { name: "Approve" });
    expect(action.closest('[data-slot="alert-dialog-footer"]')).not.toBeNull();

    await user.click(action);
    expect(updateJob).toHaveBeenCalledWith({ data: { id: "job-1", status: "completed" } });
  });
});

describe("AnonymizationManager coss composition", () => {
  it("lists requests as coss Frame panels with a neutral pending Badge", async () => {
    renderWithProviders(<AnonymizationManager />);

    const button = await screen.findByRole("button", { name: "View Details" });
    const panel = button.closest('[data-slot="frame-panel"]');
    expect(panel).not.toBeNull();
    expect(panel!.closest('[data-slot="frame"]')).not.toBeNull();

    const badge = within(panel as HTMLElement).getByText("pending");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge).toHaveClass("bg-secondary");
    expect(badge.className).not.toMatch(/border-border\/20/);
  });
});

describe("AnonymizationManager load error", () => {
  beforeEach(() => {
    loadError.value = null;
  });

  it("shows a safe message in a coss error Alert, never the raw error (SafeMessage)", async () => {
    loadError.value = new Error("permission denied for table anonymization_jobs");
    renderWithProviders(<AnonymizationManager />);

    const message = await screen.findByText(
      "Failed to load anonymization jobs. Refresh the page or try again later.",
    );
    expect(message.closest('[data-slot="alert"]')).not.toBeNull();
    expect(screen.queryByText(/permission denied/)).toBeNull();
  });
});
