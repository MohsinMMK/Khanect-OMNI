import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";

const mutate = vi.hoisted(() => vi.fn());

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return { ...actual, useUpdateClinicalNoteMutation: () => ({ mutate, isPending: false }) };
});

import { NotesTab } from "./NotesTab";
import { workspaceRecord, workspaceRuntime } from "../workspace/PatientWorkspace.fixtures";

const AUTHOR_ID = "author-1";
/** A note the current user wrote just now, so it can be edited. */
const ownRecentRecord = {
  ...workspaceRecord,
  clinicalNotes: workspaceRecord.clinicalNotes.map((note) => ({
    ...note,
    authorId: AUTHOR_ID,
    recordedAt: new Date().toISOString(),
  })),
};

describe("NotesTab", () => {
  it("filters notes by type with a coss toggle group", async () => {
    const user = userEvent.setup();
    render(<NotesTab record={workspaceRecord} runtime={workspaceRuntime} onNewNote={vi.fn()} />);

    const filters = screen.getByRole("group", { name: "Note type" });
    expect(filters).toHaveAttribute("data-slot", "toggle-group");
    expect(within(filters).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(filters).getByRole("button", { name: "Plan" }));
    expect(within(filters).getByRole("button", { name: "Plan" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Follow-up note")).not.toBeInTheDocument();
    expect(screen.getByText("No notes").closest("[data-slot=empty]")).not.toBeNull();

    // Pressing the active filter again keeps it (a filter is always set).
    await user.click(within(filters).getByRole("button", { name: "Plan" }));
    expect(within(filters).getByRole("button", { name: "Plan" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(filters).getByRole("button", { name: "Progress" }));
    expect(screen.getByText("Follow-up note")).toBeInTheDocument();
  });

  it("expands a note from a labelled toggle button and shows its body", async () => {
    const user = userEvent.setup();
    render(<NotesTab record={workspaceRecord} runtime={workspaceRuntime} onNewNote={vi.fn()} />);

    expect(screen.queryByText("Patient stable on current medications.")).not.toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: /Follow-up note/ });
    expect(toggle).toHaveAttribute("data-slot", "button");
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Patient stable on current medications.")).toBeInTheDocument();
  });

  it("starts a new note", async () => {
    const user = userEvent.setup();
    const onNewNote = vi.fn();
    render(<NotesTab record={workspaceRecord} runtime={workspaceRuntime} onNewNote={onNewNote} />);

    await user.click(screen.getByRole("button", { name: "New note" }));
    expect(onNewNote).toHaveBeenCalledTimes(1);
  });

  it("lets the note toggle grow above sm (h-auto must also override the Button's sm:h-8)", () => {
    render(<NotesTab record={workspaceRecord} runtime={workspaceRuntime} onNewNote={vi.fn()} />);

    const classes = screen.getByRole("button", { name: /Follow-up note/ }).className.split(/\s+/);
    expect(classes).toContain("h-auto");
    expect(classes).toContain("sm:h-auto");
    expect(classes).not.toContain("sm:h-8");
  });

  it("toasts a fixed message, never the server's text, when saving an edit fails", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    render(
      <NotesTab
        record={ownRecentRecord}
        runtime={workspaceRuntime}
        currentUserId={AUTHOR_ID}
        onNewNote={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(mutate).toHaveBeenCalledTimes(1);

    const [, options] = mutate.mock.calls[0];
    act(() => options.onError(new Error('permission denied for table "clinical_notes"')));

    expect(addToast).toHaveBeenCalledWith({
      type: "error",
      title: "Couldn't update the note. Try again.",
    });
    expect(addToast).not.toHaveBeenCalledWith(
      expect.objectContaining({ title: expect.stringContaining("clinical_notes") }),
    );
    addToast.mockRestore();
  });
});
