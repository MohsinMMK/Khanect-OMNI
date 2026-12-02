import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PatientFilterSheet, countActiveFilters } from "./PatientFilterSheet";
import type { PatientFilters } from "./PatientFilterSheet";


function readPatientFilterSheetSource() {
  return readFileSync(join(process.cwd(), "app/components/patient/PatientFilterSheet.tsx"), "utf8");
}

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
    expect(screen.getByText("Registered date")).toBeInTheDocument();
    expect(screen.getByText("Sort results")).toBeInTheDocument();
    expect(screen.getByText("Advanced filters")).toBeInTheDocument();
    expect(screen.getByText("Sort by")).toBeInTheDocument();
    expect(screen.getByTestId("created-after-trigger")).toBeInTheDocument();
    expect(screen.getByTestId("created-before-trigger")).toBeInTheDocument();
  });

  it("keeps advanced filters collapsed by default", async () => {
    const user = userEvent.setup();
    render(<PatientFilterSheet {...defaultProps} />);

    expect(screen.queryByRole("combobox", { name: /gender/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: /blood group/i })).not.toBeInTheDocument();
    expect(screen.queryByText("Age Range")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /advanced filters/i }));

    expect(screen.getByRole("combobox", { name: /gender/i })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /blood group/i })).toBeInTheDocument();
    expect(screen.getByText("Age Range")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: /has allergies/i })).toBeInTheDocument();
  });

  it("does not render unsupported patient filters", () => {
    render(<PatientFilterSheet {...defaultProps} />);

    expect(screen.queryByText("Department")).not.toBeInTheDocument();
    expect(screen.queryByText("Priority")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: /^status$/i })).not.toBeInTheDocument();
  });

  it("does not duplicate quick contact filters in a common section", () => {
    render(<PatientFilterSheet {...defaultProps} />);

    expect(screen.queryByText("Common filters")).not.toBeInTheDocument();
    expect(screen.queryByText("Missing contact info")).not.toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: /has abha/i })).not.toBeInTheDocument();
  });

  it("applies gender filter", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByRole("button", { name: /advanced filters/i }));
    await user.click(screen.getByRole("combobox", { name: /gender/i }));
    await user.click(screen.getByRole("option", { name: "Male" }));

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ gender: "male" }));
  });

  it("applies blood group filter", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByRole("button", { name: /advanced filters/i }));
    await user.click(screen.getByRole("combobox", { name: /blood group/i }));
    await user.click(screen.getByRole("option", { name: "B+" }));

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ bloodGroup: "B+" }));
  });

  it("applies age range filters", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByRole("button", { name: /advanced filters/i }));
    const minInput = screen.getByPlaceholderText("0");
    const maxInput = screen.getByPlaceholderText("120");

    await user.type(minInput, "18");
    await user.type(maxInput, "65");

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(
      expect.objectContaining({ minAge: 18, maxAge: 65 }),
    );
  });

  it("applies missing contact quick filters immediately", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByTestId("preset-missing-email"));
    expect(onFiltersChange).toHaveBeenLastCalledWith(expect.objectContaining({ missingEmail: true }));

    await user.click(screen.getByTestId("preset-missing-phone"));
    expect(onFiltersChange).toHaveBeenLastCalledWith(expect.objectContaining({ missingPhone: true }));
  });

  it("applies ABHA quick filter immediately", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByTestId("preset-has-abha"));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ hasAbha: true }));
  });

  it("applies registered date range from calendar picker", async () => {
    // Pin "today" so the calendar default month always shows June 2026 days.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date("2026-06-15T12:00:00Z"));

    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onFiltersChange = vi.fn();
      render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

      await user.click(screen.getByTestId("created-after-trigger"));
      await user.click(screen.getByRole("button", { name: /June 1st, 2026/i }));
      expect(screen.getByTestId("created-after-trigger")).toHaveTextContent("1 Jun 2026");

      // The start-date popover may still be animating out, so scope the end-date
      // pick to the most recently opened calendar grid.
      await user.click(screen.getByTestId("created-before-trigger"));
      const endCalendar = screen.getAllByRole("grid").at(-1)!;
      await user.click(within(endCalendar).getByRole("button", { name: /June 20th, 2026/i }));

      await user.click(screen.getByTestId("filter-apply"));
      expect(onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          createdAfter: expect.stringMatching(/^\d{4}-\d{2}-01$/),
          createdBefore: "2026-06-20",
        }),
      );
    } finally {
      vi.useRealTimers();
    }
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

  it("shows option labels (not raw values) in select triggers", async () => {
    const user = userEvent.setup();
    render(<PatientFilterSheet {...defaultProps} filters={{ sortBy: "createdAt" }} />);

    expect(screen.getByRole("combobox", { name: /sort by/i })).toHaveTextContent("Date added");

    await user.click(screen.getByRole("button", { name: /advanced filters/i }));
    expect(screen.getByRole("combobox", { name: /gender/i })).toHaveTextContent("Any");

    await user.click(screen.getByRole("combobox", { name: /gender/i }));
    await user.click(screen.getByRole("option", { name: "Prefer not to say" }));
    expect(screen.getByRole("combobox", { name: /gender/i })).toHaveTextContent(
      "Prefer not to say",
    );
  });

  it("clears the gender filter when 'Any' is chosen again", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(
      <PatientFilterSheet
        {...defaultProps}
        filters={{ gender: "female" }}
        onFiltersChange={onFiltersChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /advanced filters/i }));
    await user.click(screen.getByRole("combobox", { name: /gender/i }));
    await user.click(screen.getByRole("option", { name: "Any" }));

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ gender: undefined }));
  });

  it("toggles switch filters", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onFiltersChange={onFiltersChange} />);

    await user.click(screen.getByRole("button", { name: /advanced filters/i }));
    await user.click(screen.getByRole("switch", { name: /has email/i }));
    await user.click(screen.getByRole("switch", { name: /has phone/i }));

    await user.click(screen.getByTestId("filter-apply"));
    expect(onFiltersChange).toHaveBeenCalledWith(
      expect.objectContaining({ hasEmail: true, hasPhone: true }),
    );
  });

  it("closes from the drawer close button", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onOpenChange={onOpenChange} />);

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it("closes after applying filters", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<PatientFilterSheet {...defaultProps} onOpenChange={onOpenChange} />);

    await user.click(screen.getByTestId("filter-apply"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("uses coss composition patterns for filter form controls", () => {
    const source = readPatientFilterSheetSource();

    expect(source).toContain("<Drawer ");
    expect(source).toContain('position="right"');
    expect(source).toContain("DrawerPanel");
    expect(source).toContain("DrawerFooter");
    expect(source).toContain("max-w-[504px]");
    expect(source).toContain("Mail");
    expect(source).toContain("Phone");
    expect(source).toContain("Collapsible");
    expect(source).toContain("<Field>");
    expect(source).toContain("<Fieldset");
    expect(source).toContain("FieldsetLegend");
    expect(source).toContain("<Separator />");
    expect(source).toContain("FieldDescription");
    expect(source).toContain("SelectGroup");
    expect(source).toContain("items={options}");
    expect(source).toContain('data-testid="sort-direction"');
    expect(source).toContain("<Input");
    expect(source).toContain("<Calendar");
    expect(source).toContain("<Popover");
    expect(source).toContain("sideOffset={8}");
    expect(source).not.toMatch(/Sheet(Content|Header|Footer|Title|Description)/);
    expect(source).not.toMatch(/Field(Group|Set|Legend|Separator|Content)/);
    expect(source).not.toContain("spacing={");
    expect(source).not.toContain('className="rounded-lg border"');
    expect(source).not.toContain('captionLayout="dropdown"');
    expect(source).not.toContain("Common filters");
    expect(source).not.toContain("Missing contact info");
    expect(source).not.toContain("<input");
    expect(source).not.toContain("Save current as preset");
    expect(source).not.toContain("border-t flex");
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
      sortBy: "createdAt",
      sortDirection: "desc",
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
