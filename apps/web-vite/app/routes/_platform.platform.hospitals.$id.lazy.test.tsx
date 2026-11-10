import type { ComponentType } from "react";
import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import { screen, within } from "@testing-library/react";
import { renderWithProviders } from "@/test/utils";
import type { PlatformHospitalDetail } from "../lib/server-fns/platform";

const navigate = vi.fn();

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return { ...actual, useSuspenseQuery: vi.fn() };
});

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options and fixed params so the page component renders directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({
      options,
      useParams: () => ({ id: "tenant-1" }),
    })),
    useNavigate: () => navigate,
  };
});

vi.mock("../lib/server-fns/platform", () => ({
  platformHospitalDetailQueryOptions: (id: string) => ({ queryKey: ["platform", "hospital", id] }),
  updatePlatformHospitalServerFn: vi.fn(),
  toggleHospitalStatusServerFn: vi.fn(),
  createPlatformHospitalUserServerFn: vi.fn(),
}));

vi.mock("../components/tables/platform-hospital-users-table", () => ({
  PlatformHospitalUsersTable: () => <div data-testid="hospital-users-table" />,
}));

import { useSuspenseQuery } from "@tanstack/react-query";
import { createPlatformHospitalUserServerFn } from "../lib/server-fns/platform";
import { Route } from "./_platform.platform.hospitals.$id.lazy";

const HOSPITAL: PlatformHospitalDetail = {
  id: "tenant-1",
  name: "Apollo Jubilee",
  slug: "apollo-jubilee",
  planType: "trial",
  isActive: true,
  isVerified: true,
  insertedAt: "2026-01-15T00:00:00.000Z",
  userCount: 2,
  users: [],
};

function renderHospitalDetail(hospital: PlatformHospitalDetail = HOSPITAL) {
  vi.mocked(useSuspenseQuery).mockReturnValue({ data: hospital } as ReturnType<
    typeof useSuspenseQuery
  >);
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return renderWithProviders(<Page />);
}

describe("platform hospital detail on coss parts", () => {
  beforeEach(() => {
    navigate.mockReset();
    vi.mocked(createPlatformHospitalUserServerFn).mockReset();
  });

  it("goes back to the hospital list from a coss Button", async () => {
    const { user } = renderHospitalDetail();

    const back = screen.getByRole("button", { name: "Back to hospitals" });
    expect(back).toHaveAttribute("data-slot", "button");
    await user.click(back);

    expect(navigate).toHaveBeenCalledWith({ to: "/platform/hospitals" });
  });

  it.each([
    [true, "Active"],
    [false, "Inactive"],
  ])("shows the status (active=%s) as a coss Badge in the title", (isActive, label) => {
    renderHospitalDetail({ ...HOSPITAL, isActive });

    const heading = screen.getByRole("heading", { level: 1 });
    expect(within(heading).getByText(label)).toHaveAttribute("data-slot", "badge");
  });

  it.each([
    ["Plan Type", "trial"],
    ["Users", "2"],
  ])("shows the %s stat on a coss Card", (label, value) => {
    renderHospitalDetail();

    const card = screen.getByText(label).closest('[data-slot="card"]');
    expect(card).not.toBeNull();
    expect(card).toHaveTextContent(value);
  });

  it("shows the created date on a coss Card", () => {
    renderHospitalDetail();

    const card = screen.getByText("Created").closest('[data-slot="card"]');
    expect(card).toHaveTextContent(new Date(HOSPITAL.insertedAt).toLocaleDateString());
  });

  it("titles the users table section and keeps Add User", () => {
    renderHospitalDetail();

    expect(screen.getByRole("heading", { name: "Hospital Users" })).toBeInTheDocument();
    expect(screen.getByText("0 users linked to this hospital")).toBeInTheDocument();
    expect(screen.getByTestId("hospital-users-table")).toBeInTheDocument();
  });

  it("explains roles in a coss Alert and shows invite failures as an error Alert", async () => {
    vi.mocked(createPlatformHospitalUserServerFn).mockRejectedValue(
      new Error("Failed to invite user: duplicate key value violates unique constraint users_email_key"),
    );
    const { user } = renderHospitalDetail();

    await user.click(screen.getByRole("button", { name: "Add User" }));
    const drawer = await screen.findByRole("dialog", { name: "Add Hospital User" });

    const roleHelp = within(drawer).getByText(/can manage all hospital/).closest('[data-slot="alert"]');
    expect(roleHelp).not.toBeNull();

    await user.type(within(drawer).getByLabelText("Full name"), "Dr. Asha Rao");
    await user.type(within(drawer).getByLabelText("Email"), "asha@hospital.in");
    await user.click(within(drawer).getByRole("button", { name: "Send Invite" }));

    const error = await within(drawer).findByText("Couldn't invite the user. Try again.");
    expect(within(drawer).queryByText(/users_email_key/)).not.toBeInTheDocument();
    const errorAlert = error.closest('[data-slot="alert"]');
    expect(errorAlert).not.toBeNull();
    expect(errorAlert?.className).toContain("border-destructive");
    expect(createPlatformHospitalUserServerFn).toHaveBeenCalledWith({
      data: { tenantId: "tenant-1", fullName: "Dr. Asha Rao", email: "asha@hospital.in", role: "staff" },
    });
  });

  it("labels the edit drawer fields", async () => {
    const { user } = renderHospitalDetail();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const drawer = await screen.findByRole("dialog", { name: "Edit Hospital" });

    expect(within(drawer).getByLabelText("Name")).toHaveValue("Apollo Jubilee");
    expect(within(drawer).getByLabelText("Slug")).toHaveValue("apollo-jubilee");
    expect(within(drawer).getByRole("combobox", { name: "Plan Type" })).toHaveTextContent("Trial");
  });
});
