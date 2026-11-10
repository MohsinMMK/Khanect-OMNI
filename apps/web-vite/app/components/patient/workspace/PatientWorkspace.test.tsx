import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRechartsMock } from "@/test/mocks/recharts";
import { renderWithProviders } from "@/test/utils";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

vi.mock("recharts", () => createRechartsMock());

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return { ...actual, useNavigate: () => vi.fn() };
});

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  const { workspaceDataLayerHooks } = await import("./PatientWorkspace.fixtures");
  return { ...actual, ...workspaceDataLayerHooks() };
});

import { PatientWorkspace } from "./PatientWorkspace";
import { workspaceMedications, workspaceRecord, workspaceRuntime } from "./PatientWorkspace.fixtures";
import { CommandPaletteProvider } from "@/components/command-palette";

const record = workspaceRecord;
const medications = workspaceMedications;
const mockRuntime = workspaceRuntime;

/** PatientWorkspace takes over the shell palette, so it renders inside the provider. */
function renderWorkspace() {
  return renderWithProviders(
    <CommandPaletteProvider>
      <PatientWorkspace record={record} medications={medications} runtime={mockRuntime} />
    </CommandPaletteProvider>,
  );
}

describe("PatientWorkspace", () => {
  it("renders patient name in the identity rail", () => {
    renderWorkspace();

    // Name appears in the identity rail (left column, compact card, etc.)
    expect(screen.getAllByText("Arjun Reddy").length).toBeGreaterThan(0);
  });

  it("renders one record-backed clinical notes tab and no duplicate notes tab", () => {
    renderWorkspace();

    expect(screen.getByRole("tab", { name: "Summary" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Clinical" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Vitals" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Clinical Notes" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Notes" })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Visits/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Billing" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Lab" })).toBeInTheDocument();
  });

  it("shows the allergy banner when patient has allergies", () => {
    renderWorkspace();

    // "Allergy alert:" is only in the banner, not the identity rail
    expect(screen.getByText(/Allergy alert:/i)).toBeInTheDocument();
  });

  it("switches to the Clinical tab and shows active problems", async () => {
    const user = userEvent.setup();
    renderWorkspace();

    await user.click(screen.getByRole("tab", { name: "Clinical" }));

    // "Active problems" (lowercase p) is the clinical tab CardTitle — distinct from
    // the identity rail's "Active Problems" uppercase section label
    expect(screen.getByText("Active problems")).toBeInTheDocument();
    // The Resolve button only appears in the clinical tab's active dx list
    expect(screen.getByRole("button", { name: "Resolve" })).toBeInTheDocument();
  });

  it("switches to the Clinical Notes tab and shows the record note title", async () => {
    const user = userEvent.setup();
    renderWorkspace();

    await user.click(screen.getByRole("tab", { name: "Clinical Notes" }));

    expect(screen.getAllByText("Follow-up note").length).toBeGreaterThanOrEqual(1);
  });

  it("does not import the static clinical notes mock surface", () => {
    const source = readFileSync(path.resolve(__dirname, "PatientWorkspace.tsx"), "utf8");

    expect(source).not.toContain("ClinicalNotesTab");
    expect(source).toContain("NotesTab");
    expect(source).toContain("record={record}");
  });

  it("opens one record palette on Cmd/Ctrl+K and closes it on the next press", async () => {
    const user = userEvent.setup();
    renderWorkspace();

    await user.keyboard("{Control>}k{/Control}");
    expect(
      await screen.findByRole("dialog", { name: "Patient command palette" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("dialog")).toHaveLength(1);

    await user.keyboard("{Control>}k{/Control}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("switches to the Billing tab and shows empty state", async () => {
    const user = userEvent.setup();
    renderWorkspace();

    await user.click(screen.getByRole("tab", { name: "Billing" }));

    expect(screen.getByText("No billing data")).toBeInTheDocument();
  });
});
