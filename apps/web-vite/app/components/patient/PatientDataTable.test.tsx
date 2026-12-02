import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { PatientDataTable } from "./PatientDataTable";
import type { PatientWithUI } from "./types";

const mockPatients: PatientWithUI[] = [
  {
    id: "p-001",
    first_name: "Ravi",
    last_name: "Kumar",
    phone: "+919876543210",
    email: "ravi@example.com",
    address: "Hyderabad",
    created_at: "2026-01-15T08:00:00Z",
    last_visit: "2026-04-10T10:00:00Z",
    last_treatment: "Root Canal",
    date_of_birth: "1985-03-12",
    gender: "male",
    abha_id: undefined,
    emergency_contact: undefined,
    blood_group: undefined,
    allergies: undefined,
    medical_history: undefined,
  },
  {
    id: "p-002",
    first_name: "Sita",
    last_name: "Devi",
    phone: undefined,
    email: undefined,
    address: undefined,
    created_at: "2026-02-20T08:00:00Z",
    last_visit: undefined,
    last_treatment: undefined,
    date_of_birth: "1990-07-22",
    gender: "female",
    abha_id: undefined,
    emergency_contact: undefined,
    blood_group: undefined,
    allergies: undefined,
    medical_history: undefined,
  },
];

describe("PatientDataTable", () => {
  it("renders patient rows with correct data", () => {
    render(<PatientDataTable patients={mockPatients} />);

    expect(screen.getByText("Ravi Kumar")).toBeInTheDocument();
    expect(screen.getByText("Sita Devi")).toBeInTheDocument();
    expect(screen.getByText("+919876543210")).toBeInTheDocument();
    expect(screen.getByText("ravi@example.com")).toBeInTheDocument();
    expect(screen.getByText("Root Canal")).toBeInTheDocument();
  });

  it("shows em-dash for missing optional fields", () => {
    render(<PatientDataTable patients={mockPatients} />);

    const cells = screen.getAllByText("—");
    // Sita has null phone, email, address, last_visit, last_treatment
    expect(cells.length).toBeGreaterThanOrEqual(5);
  });

  it("shows empty state when no patients", () => {
    render(<PatientDataTable patients={[]} />);

    expect(screen.getByText("No patients found.")).toBeInTheDocument();
  });

  it("toggles select all checkbox", async () => {
    const user = userEvent.setup({ delay: null });
    const onSelectionChange = vi.fn();
    render(
      <PatientDataTable
        patients={mockPatients}
        selectedIds={[]}
        onSelectionChange={onSelectionChange}
      />,
    );

    const checkboxes = screen.getAllByRole("checkbox");
    // First checkbox is the "select all" header checkbox
    await user.click(checkboxes[0]);

    expect(onSelectionChange).toHaveBeenCalledWith(["p-001", "p-002"]);
  });

  it("toggles individual row selection", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <PatientDataTable
        patients={mockPatients}
        selectedIds={[]}
        onSelectionChange={onSelectionChange}
      />,
    );

    const checkboxes = screen.getAllByRole("checkbox");
    // Click the second checkbox (first data row)
    await user.click(checkboxes[1]);

    expect(onSelectionChange).toHaveBeenCalledWith(["p-001"]);
  });

  it("deselects all when all are selected and toggle all is clicked", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <PatientDataTable
        patients={mockPatients}
        selectedIds={["p-001", "p-002"]}
        onSelectionChange={onSelectionChange}
      />,
    );

    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);

    expect(onSelectionChange).toHaveBeenCalledWith([]);
  });

  it("calls onNavigate when a row is clicked", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<PatientDataTable patients={mockPatients} onNavigate={onNavigate} />);

    await user.click(screen.getByText("Ravi Kumar"));

    expect(onNavigate).toHaveBeenCalledWith("p-001");
  });

  it("calls onView when a row is clicked and onNavigate is absent", async () => {
    const user = userEvent.setup();
    const onView = vi.fn();
    render(<PatientDataTable patients={mockPatients} onView={onView} />);

    await user.click(screen.getByText("Sita Devi"));

    expect(onView).toHaveBeenCalledWith(expect.objectContaining({ id: "p-002" }));
  });

  it("renders correct initials from patient names", () => {
    render(<PatientDataTable patients={mockPatients} />);

    expect(screen.getByText("RK")).toBeInTheDocument();
    expect(screen.getByText("SD")).toBeInTheDocument();
  });

  it("renders as a coss card table inside a CardFrame (p-table pattern)", () => {
    render(<PatientDataTable patients={mockPatients} />);

    const container = screen.getByRole("table").closest('[data-slot="table-container"]');
    expect(container).toHaveAttribute("data-variant", "card");
    expect(container?.closest('[data-slot="card-frame"]')).not.toBeNull();
  });

  it("marks selected rows with data-state=selected for the coss row highlight", () => {
    render(<PatientDataTable patients={mockPatients} selectedIds={["p-002"]} />);

    const [, raviRow, sitaRow] = screen.getAllByRole("row");
    expect(raviRow).not.toHaveAttribute("data-state");
    expect(sitaRow).toHaveAttribute("data-state", "selected");
  });

  it("names the select checkboxes and row action buttons", () => {
    render(<PatientDataTable patients={mockPatients} />);

    expect(screen.getByRole("checkbox", { name: "Select all patients" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select Ravi Kumar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Favourite Ravi Kumar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ravi Kumar actions" })).toBeInTheDocument();
  });

  it("formats dates correctly", () => {
    render(<PatientDataTable patients={mockPatients} />);

    // en-IN short dates (stable across CI locales)
    expect(screen.getByText("15 Jan 2026")).toBeInTheDocument();
    expect(screen.getByText("10 Apr 2026")).toBeInTheDocument();
  });
});
