import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { PatientFilterSheet, countActiveFilters } from "./PatientFilterSheet";
import type { PatientFilters } from "./PatientFilterSheet";

describe("PatientFilterSheet", () => {
  const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    filters: {},
    onFiltersChange: vi.fn(),
  };

  it("renders filter sections", () => {
    render(<PatientFilterSheet {...defaultProps} />);

    expect(screen.getByText("Filter Patients")).toBeInTheDocument();
    expect(screen.getByText("Quick filters")).toBeInTheDocument();
    expect(screen.getByText("Sort by")).toBeInTheDocument();
    expect(screen.getByText("Gender")).toBeInTheDocument();
    expect(screen.getByText("Blood Group")).toBeInTheDocument();
    expect(screen.getByText("Age Range")).toBeInTheDocument();
    expect(screen.getByText("Registered between")).toBeInTheDocument();
  });

  it("applies gender filter", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByRole("combobox", { name: /gender/i }));
    await user.click(screen.getByRole("option", { name: "Male" }));

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ gender: "male" }));
  });

  it("applies blood group filter", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByRole("combobox", { name: /blood group/i }));
    await user.click(screen.getByRole("option", { name: "B+" }));

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ bloodGroup: "B+" }));
  });

  it("applies age range filters", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    const minInput = screen.getByPlaceholderText("0");
    const maxInput = screen.getByPlaceholderText("120");

    await user.type(minInput, "18");
    await user.type(maxInput, "65");

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(
      expect.objectContaining({ minAge: 18, maxAge: 65 }),
    );
  });

  it("applies missing email and missing phone toggles", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    const missingEmailSwitch = screen.getByRole("switch", { name: /missing email/i });
    const missingPhoneSwitch = screen.getByRole("switch", { name: /missing phone/i });

    await user.click(missingEmailSwitch);
    await user.click(missingPhoneSwitch);

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(
      expect.objectContaining({ missingEmail: true, missingPhone: true }),
    );
  });

  it("applies ABHA toggle", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    const abhaSwitch = screen.getByRole("switch", { name: /has abha/i });
    await user.click(abhaSwitch);

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ hasAbha: true }));
  });

  it("applies sort selection", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByRole("combobox", { name: /sort by/i }));
    await user.click(screen.getByRole("option", { name: "Date added" }));

    await user.click(screen.getByTestId("sort-desc"));

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(
      expect.objectContaining({ sortBy: "createdAt", sortDirection: "desc" }),
    );
  });

  it("resets filters when reset is clicked", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(
      <PatientFilterSheet
        {...defaultProps}
        filters={{ gender: "male", hasAbha: true }}
        onFiltersChange={onFiltersChange}
      />,
    );

    await user.click(screen.getByTestId("filter-reset"));
    expect(onFiltersChange).toHaveBeenCalledWith({});
  });

  it("applies preset chips", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByTestId("preset-missing-email"));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ missingEmail: true }));
  });

  it("shows active filter count on apply button", () => {
    render(<PatientFilterSheet {...defaultProps} filters={{ gender: "female", hasAbha: true }} />);

    const applyBtn = screen.getByTestId("filter-apply");
    expect(applyBtn.textContent).toContain("2");
  });

  it("does not count sort as active filter", () => {
    render(
      <PatientFilterSheet
        {...defaultProps}
        filters={{ sortBy: "createdAt", sortDirection: "desc" }}
      />,
    );

    const applyBtn = screen.getByTestId("filter-apply");
    expect(applyBtn.textContent).not.toContain("1");
  });
});

describe("countActiveFilters", () => {
  it("counts demographic and contact filters", () => {
    const filters: PatientFilters = {
      gender: "male",
      bloodGroup: "O+",
      minAge: 18,
      maxAge: 65,
      hasAllergies: true,
      hasEmail: true,
      hasPhone: true,
      missingEmail: true,
      missingPhone: true,
      hasAbha: true,
      createdAfter: "2026-01-01",
      createdBefore: "2026-12-31",
    };
    expect(countActiveFilters(filters)).toBe(12);
  });

  it("ignores sort fields", () => {
    const filters: PatientFilters = {
      sortBy: "name",
      sortDirection: "asc",
    };
    expect(countActiveFilters(filters)).toBe(0);
  });

  it("returns 0 for empty filters", () => {
    expect(countActiveFilters({})).toBe(0);
  });
});
