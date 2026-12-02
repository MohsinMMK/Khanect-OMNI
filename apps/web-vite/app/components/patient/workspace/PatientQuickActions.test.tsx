import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { PatientQuickActions } from "./PatientQuickActions";

function renderActions() {
  const handlers = {
    onRecordVitals: vi.fn(),
    onNewNote: vi.fn(),
    onAddDiagnosis: vi.fn(),
    onPrescribe: vi.fn(),
    onEditPatient: vi.fn(),
    onUploadDoc: vi.fn(),
    onNewAppointment: vi.fn(),
    onStartVideo: vi.fn(),
    onNewLabOrder: vi.fn(),
    onCreateReferral: vi.fn(),
  };
  render(<PatientQuickActions {...handlers} />);
  return handlers;
}

describe("PatientQuickActions", () => {
  it("sits in a coss CardFrame titled Quick actions", () => {
    renderActions();

    const title = screen.getByText("Quick actions");
    expect(title).toHaveAttribute("data-slot", "card-frame-title");
    expect(
      screen.getByRole("button", { name: /Record vitals/ }).closest('[data-slot="card-frame"]'),
    ).not.toBeNull();
  });

  it("shows keyboard shortcuts as coss Kbd", () => {
    renderActions();

    expect(screen.getByText("V")).toHaveAttribute("data-slot", "kbd");
    expect(screen.getByText("N")).toHaveAttribute("data-slot", "kbd");
  });

  it.each([
    [/Record vitals/, "onRecordVitals"],
    [/New note/, "onNewNote"],
    [/Add diagnosis/, "onAddDiagnosis"],
    [/Prescribe/, "onPrescribe"],
    [/Upload document/, "onUploadDoc"],
    [/New appointment/, "onNewAppointment"],
    [/Edit patient/, "onEditPatient"],
    [/Start video/, "onStartVideo"],
    [/New lab order/, "onNewLabOrder"],
    [/Refer patient/, "onCreateReferral"],
  ] as const)("%s calls %s", async (name, handler) => {
    const user = userEvent.setup();
    const handlers = renderActions();

    await user.click(screen.getByRole("button", { name }));

    expect(handlers[handler]).toHaveBeenCalledTimes(1);
  });
});
