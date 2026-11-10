import { render, screen } from "@testing-library/react";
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
});
