import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { PlatformHospital } from "../../lib/server-fns/platform";
import { PlatformHospitalsTable } from "./platform-hospitals-table";

const HOSPITALS: PlatformHospital[] = [
  {
    id: "h-1",
    name: "Apollo Jubilee",
    slug: "apollo-jubilee",
    planType: "pro",
    isActive: true,
    isVerified: true,
    insertedAt: "2026-01-02T00:00:00.000Z",
    userCount: 12,
  },
  {
    id: "h-2",
    name: "Care Banjara",
    slug: "care-banjara",
    planType: "basic",
    isActive: false,
    isVerified: false,
    insertedAt: "2026-02-03T00:00:00.000Z",
    userCount: 4,
  },
];

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useSuspenseQuery: () => ({
      data: {
        hospitals: HOSPITALS,
        pageInfo: { total: HOSPITALS.length, limit: 25, offset: 0, hasMore: false },
      },
    }),
  };
});

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock("../platform/CreateHospitalSheet", () => ({
  CreateHospitalSheet: () => null,
}));

/** Each hospital renders a selection checkbox in the desktop row and the mobile card. */
function visibleHospitalNames() {
  return HOSPITALS.map((hospital) => hospital.name).filter(
    (name) => screen.queryAllByRole("checkbox", { name: `Select ${name}` }).length > 0,
  );
}

describe("PlatformHospitalsTable active-state filter", () => {
  it("renders a coss Select trigger showing the default label, not the raw value", () => {
    render(<PlatformHospitalsTable />);

    const trigger = screen.getByRole("combobox", { name: "Filter hospitals by active state" });
    expect(trigger).toHaveAttribute("data-slot", "select-trigger");
    expect(trigger).toHaveTextContent("All statuses");
    expect(trigger).not.toHaveTextContent(/^all$/);
    expect(visibleHospitalNames()).toEqual(["Apollo Jubilee", "Care Banjara"]);
  });

  it("lists every status option and filters rows when one is picked", async () => {
    const user = userEvent.setup();
    render(<PlatformHospitalsTable />);

    const trigger = screen.getByRole("combobox", { name: "Filter hospitals by active state" });
    await user.click(trigger);

    const listbox = await screen.findByRole("listbox");
    for (const label of ["All statuses", "Active only", "Inactive only"]) {
      expect(within(listbox).getByRole("option", { name: label })).toBeInTheDocument();
    }

    await user.click(within(listbox).getByRole("option", { name: "Inactive only" }));

    expect(trigger).toHaveTextContent("Inactive only");
    expect(visibleHospitalNames()).toEqual(["Care Banjara"]);

    await user.click(trigger);
    await user.click(
      within(await screen.findByRole("listbox")).getByRole("option", { name: "Active only" }),
    );

    expect(trigger).toHaveTextContent("Active only");
    expect(visibleHospitalNames()).toEqual(["Apollo Jubilee"]);
  });

  it("does not render the filter in the summary variant", () => {
    render(<PlatformHospitalsTable variant="summary" />);

    expect(
      screen.queryByRole("combobox", { name: "Filter hospitals by active state" }),
    ).not.toBeInTheDocument();
  });
});
