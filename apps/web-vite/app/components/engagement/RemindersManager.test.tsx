import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { renderWithProviders } from "@/test/utils";
import { RemindersManager } from "./RemindersManager";

const { deleteReminder, createReminder, loadError } = vi.hoisted(() => ({
  loadError: { value: null as Error | null },
  deleteReminder: vi.fn(() => Promise.resolve({})),
  createReminder: vi.fn(() => Promise.resolve({})),
}));

vi.mock("@/lib/server-fns/engagement", () => ({
  allRemindersQueryOptions: () => ({
    queryKey: ["engagement", "reminders"],
    queryFn: () =>
      loadError.value ? Promise.reject(loadError.value) : Promise.resolve({
        reminders: [
          {
            id: "rem-1",
            tenant_id: "t-1",
            patient_id: "aaaaaaaa-1111-2222-3333-444444444444",
            type: "SMS",
            status: "scheduled",
            scheduled_at: "2026-11-12T09:30:00.000Z",
            content: "Your appointment is tomorrow.",
            created_at: "2026-11-10T00:00:00.000Z",
          },
          {
            id: "rem-2",
            tenant_id: "t-1",
            patient_id: "bbbbbbbb-1111-2222-3333-444444444444",
            type: "Email",
            status: "cancelled",
            scheduled_at: "2026-11-08T09:30:00.000Z",
            content: "Lab report ready.",
            created_at: "2026-11-07T00:00:00.000Z",
          },
        ],
      }),
  }),
  createReminderServerFn: createReminder,
  deleteReminderServerFn: deleteReminder,
}));

describe("RemindersManager", () => {
  beforeEach(() => {
    deleteReminder.mockClear();
    createReminder.mockClear();
    loadError.value = null;
  });

  it("shows a safe load-error message, never the raw error (SafeMessage)", async () => {
    loadError.value = new Error("connect ECONNREFUSED 10.0.0.12:5432");
    renderWithProviders(<RemindersManager />);

    expect(await screen.findByText("Failed to load reminders. Refresh the page or try again later.")).toBeInTheDocument();
    expect(screen.queryByText(/ECONNREFUSED/)).toBeNull();
  });

  it("lists upcoming reminders as coss Frame panels with a labelled delete action", async () => {
    const user = userEvent.setup();
    renderWithProviders(<RemindersManager />);

    const patient = await screen.findByText("aaaaaaaa…");
    const panel = patient.closest<HTMLElement>('[data-slot="frame-panel"]');
    expect(panel).not.toBeNull();
    expect(within(panel!).getByText("SMS", { selector: '[data-slot="badge"]' })).toBeInTheDocument();

    await user.click(within(panel!).getByRole("button", { name: "Delete reminder" }));
    expect(deleteReminder).toHaveBeenCalledWith({ data: { id: "rem-1" } });
  });

  it("shows the delivery log as a coss card table; only failures are red", async () => {
    const user = userEvent.setup();
    renderWithProviders(<RemindersManager />);

    await user.click(await screen.findByRole("tab", { name: "Delivery Log" }));

    const table = screen.getByRole("table");
    const container = table.closest('[data-slot="table-container"]');
    expect(container).toHaveAttribute("data-variant", "card");
    expect(container!.closest('[data-slot="card-frame"]')).not.toBeNull();

    const failed = within(table).getByText("Failed");
    expect(failed).toHaveAttribute("data-slot", "badge");
    expect(failed).toHaveClass("bg-destructive");

    const pending = within(table).getByText("Pending");
    expect(pending.className).not.toMatch(/bg-primary\/10|destructive/);
  });

  it("labels the template edit action", async () => {
    const user = userEvent.setup();
    renderWithProviders(<RemindersManager />);

    await user.click(await screen.findByRole("tab", { name: "Templates" }));
    expect(screen.getAllByRole("button", { name: "Edit template" })).toHaveLength(2);
  });
});
