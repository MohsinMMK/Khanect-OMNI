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

import { QueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toastManager } from "@khanect/ui";
import {
  createPlatformHospitalUserServerFn,
  toggleHospitalStatusServerFn,
  updatePlatformHospitalServerFn,
} from "../lib/server-fns/platform";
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

function renderHospitalDetail(
  hospital: PlatformHospitalDetail = HOSPITAL,
  queryClient: QueryClient = new QueryClient(),
) {
  vi.mocked(useSuspenseQuery).mockReturnValue({ data: hospital } as ReturnType<
    typeof useSuspenseQuery
  >);
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return renderWithProviders(<Page />, { queryClient });
}

/** Every key a hospital change must refresh (invalidateHospital). */
const HOSPITAL_KEYS = [
  ["platform", "hospital", "tenant-1"],
  ["platform", "hospitals"],
  ["platform", "users"],
  ["platform", "overview"],
  ["platform", "activity"],
];

function spyInvalidations() {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters?.queryKey);
  return { queryClient, invalidatedKeys };
}

describe("platform hospital detail on coss parts", () => {
  beforeEach(() => {
    navigate.mockReset();
    vi.mocked(createPlatformHospitalUserServerFn).mockReset();
    vi.mocked(toggleHospitalStatusServerFn).mockReset();
    vi.mocked(updatePlatformHospitalServerFn).mockReset();
    vi.restoreAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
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

  it("refreshes the hospital, lists, overview and activity after a status toggle", async () => {
    vi.mocked(toggleHospitalStatusServerFn).mockResolvedValue({} as never);
    const { queryClient, invalidatedKeys } = spyInvalidations();
    const { user } = renderHospitalDetail(HOSPITAL, queryClient);

    await user.click(screen.getByRole("button", { name: "Deactivate" }));

    await vi.waitFor(() => expect(invalidatedKeys()).toEqual(HOSPITAL_KEYS));
    expect(toggleHospitalStatusServerFn).toHaveBeenCalledWith({ data: { id: "tenant-1" } });
  });

  it("shows a fixed error toast when the status toggle fails, and re-enables the button", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    vi.mocked(toggleHospitalStatusServerFn).mockRejectedValue(
      new Error("Failed to toggle hospital status: permission denied for table tenants"),
    );
    const { queryClient, invalidatedKeys } = spyInvalidations();
    const { user } = renderHospitalDetail(HOSPITAL, queryClient);

    const toggle = screen.getByRole("button", { name: "Deactivate" });
    await user.click(toggle);

    await vi.waitFor(() =>
      expect(addToast).toHaveBeenCalledWith({
        type: "error",
        title: "Couldn't change the hospital status. Try again.",
      }),
    );
    expect(JSON.stringify(addToast.mock.calls)).not.toContain("permission denied");
    expect(invalidatedKeys()).toEqual([]);
    expect(toggle).not.toBeDisabled();
  });

  it("saves edits, refreshes every hospital key once, and closes the drawer", async () => {
    vi.mocked(updatePlatformHospitalServerFn).mockResolvedValue({} as never);
    const { queryClient, invalidatedKeys } = spyInvalidations();
    const { user } = renderHospitalDetail(HOSPITAL, queryClient);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const drawer = await screen.findByRole("dialog", { name: "Edit Hospital" });
    await user.click(within(drawer).getByRole("button", { name: "Save Changes" }));

    await vi.waitFor(() => expect(invalidatedKeys()).toEqual(HOSPITAL_KEYS));
    await vi.waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Edit Hospital" })).not.toBeInTheDocument(),
    );
  });

  it("keeps the edit drawer open with a fixed error toast when saving fails", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    vi.mocked(updatePlatformHospitalServerFn).mockRejectedValue(
      new Error("Failed to update hospital: duplicate key value violates unique constraint"),
    );
    const { user } = renderHospitalDetail();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const drawer = await screen.findByRole("dialog", { name: "Edit Hospital" });
    await user.click(within(drawer).getByRole("button", { name: "Save Changes" }));

    await vi.waitFor(() =>
      expect(addToast).toHaveBeenCalledWith({
        type: "error",
        title: "Couldn't save the hospital. Try again.",
      }),
    );
    expect(screen.getByRole("dialog", { name: "Edit Hospital" })).toBeInTheDocument();
    expect(within(drawer).getByRole("button", { name: "Save Changes" })).not.toBeDisabled();
  });

  it("refreshes every hospital key after a successful invite", async () => {
    vi.mocked(createPlatformHospitalUserServerFn).mockResolvedValue({} as never);
    const { queryClient, invalidatedKeys } = spyInvalidations();
    const { user } = renderHospitalDetail(HOSPITAL, queryClient);

    await user.click(screen.getByRole("button", { name: "Add User" }));
    const drawer = await screen.findByRole("dialog", { name: "Add Hospital User" });
    await user.type(within(drawer).getByLabelText("Full name"), "Dr. Asha Rao");
    await user.type(within(drawer).getByLabelText("Email"), "asha@hospital.in");
    await user.click(within(drawer).getByRole("button", { name: "Send Invite" }));

    await vi.waitFor(() => expect(invalidatedKeys()).toEqual(HOSPITAL_KEYS));
  });
});
