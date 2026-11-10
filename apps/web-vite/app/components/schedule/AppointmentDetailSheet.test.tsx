import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { ScheduleEvent } from "@khanect/data-layer";
import { AppointmentDetailSheet } from "./AppointmentDetailSheet";

const event: ScheduleEvent = {
  id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  kind: "appointment",
  patientId: "22222222-2222-4222-8222-222222222222",
  providerId: "33333333-3333-4333-8333-333333333333",
  scheduledAt: "2026-11-10T09:30:00.000Z",
  durationMinutes: 30,
  status: "scheduled",
  reason: "Diabetes follow-up",
};

/**
 * Base UI Drawer skips its swipe-to-dismiss gesture (and so leaves text selectable)
 * only for pointers that land inside `DrawerContent` or a swipe-ignore element.
 */
function isSwipeExempt(element: Element) {
  return element.closest("[data-drawer-content], [data-base-ui-swipe-ignore]") !== null;
}

describe("AppointmentDetailSheet", () => {
  it("keeps the hero's title, patient name and identifiers selectable", () => {
    render(
      <AppointmentDetailSheet
        event={event}
        open
        onOpenChange={vi.fn()}
        resolvePatient={() => "Ravi Kumar"}
      />,
    );

    const heroText = [
      screen.getByRole("heading", { name: "Diabetes follow-up" }),
      screen.getByText("Ravi Kumar"),
      screen.getByText("Patient · 22222222"),
      screen.getByText("ID · 7c9e6679"),
    ];

    for (const element of heroText) {
      expect(isSwipeExempt(element)).toBe(true);
    }
  });

  it("shows a failed status change with a fixed message, never the server's text", () => {
    const raw = 'update on table "appointments" violates check constraint appointments_status_check';
    render(
      <AppointmentDetailSheet
        event={event}
        open
        onOpenChange={vi.fn()}
        resolvePatient={() => "Ravi Kumar"}
        error={new Error(raw)}
      />,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Couldn't update appointment");
    expect(alert).toHaveTextContent("The change wasn't saved. Try again.");
    expect(alert).not.toHaveTextContent("appointments_status_check");
  });

  it("shows the status as a stock Badge, red only when cancelled", () => {
    const { rerender } = render(
      <AppointmentDetailSheet event={event} open onOpenChange={vi.fn()} canUpdateStatus={false} />,
    );
    const scheduled = screen.getByText("Scheduled");
    expect(scheduled).toHaveAttribute("data-slot", "badge");
    expect(scheduled.className).not.toMatch(/destructive/);

    rerender(
      <AppointmentDetailSheet
        event={{ ...event, status: "cancelled" }}
        open
        onOpenChange={vi.fn()}
        canUpdateStatus={false}
      />,
    );
    expect(screen.getByText("Cancelled").className).toMatch(/destructive/);
  });

  it("offers each status as a coss Button, the current one pressed and disabled", async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn();
    render(
      <AppointmentDetailSheet event={event} open onOpenChange={vi.fn()} onStatusChange={onStatusChange} />,
    );

    const group = screen.getByRole("group", { name: "Update status" });
    const current = screen.getByRole("button", { name: "Scheduled" });
    expect(group.contains(current)).toBe(true);
    expect(current).toHaveAttribute("data-slot", "button");
    expect(current).toHaveAttribute("aria-pressed", "true");
    expect(current).toBeDisabled();

    const confirmed = screen.getByRole("button", { name: "Confirmed" });
    expect(confirmed).toHaveAttribute("aria-pressed", "false");
    await user.click(confirmed);
    expect(onStatusChange).toHaveBeenCalledWith(event, "confirmed");
  });

  it("marks the in-flight status busy and blocks the others while it saves", () => {
    render(
      <AppointmentDetailSheet
        event={event}
        open
        onOpenChange={vi.fn()}
        isPending
        pendingStatus="completed"
      />,
    );

    expect(screen.getByRole("button", { name: "Completed" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Confirmed" })).toBeDisabled();
  });

  it("cancels through a destructive-outline coss Button", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<AppointmentDetailSheet event={event} open onOpenChange={vi.fn()} onCancel={onCancel} />);

    const cancel = screen.getByRole("button", { name: "Cancel appointment" });
    expect(cancel.className).toMatch(/text-destructive-foreground/);
    await user.click(cancel);
    expect(onCancel).toHaveBeenCalledWith(event);
  });

  it("shows the date and time slot in IST, whatever the machine's zone", () => {
    // 20:00Z on 11 Nov is 01:30 on Thursday 12 Nov in Kolkata.
    render(
      <AppointmentDetailSheet
        event={{ ...event, scheduledAt: "2026-11-11T20:00:00.000Z" }}
        open
        onOpenChange={vi.fn()}
        canUpdateStatus={false}
      />,
    );

    expect(screen.getByText("Thursday, 12 November 2026")).toBeInTheDocument();
    expect(screen.getByText("1:30 am → 2:00 am")).toBeInTheDocument();
  });

  it("hides the status actions for tasks", () => {
    render(
      <AppointmentDetailSheet
        event={{ ...event, kind: "task" }}
        open
        onOpenChange={vi.fn()}
        canUpdateStatus={false}
      />,
    );

    expect(screen.queryByRole("group", { name: "Update status" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel appointment" })).toBeNull();
    expect(screen.getByText("Task event")).toBeInTheDocument();
  });
});
