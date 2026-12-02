import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";
import { ReferralsPanel } from "./ReferralsPanel";
import { renderWithProviders, createTestQueryClient } from "@/test/utils";
import { createTestRuntime } from "@/test/create-test-runtime";

const { exportToCsvMock } = vi.hoisted(() => ({ exportToCsvMock: vi.fn() }));
vi.mock("../../lib/csv-export", () => ({ exportToCsv: exportToCsvMock }));

const mockReferral = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  patient_id: "550e8400-e29b-41d4-a716-446655440001",
  patient_name: "Arjun Reddy",
  from_hospital_id: "550e8400-e29b-41d4-a716-446655440002",
  from_hospital_name: "City Hospital",
  to_hospital_id: "550e8400-e29b-41d4-a716-446655440003",
  to_hospital_name: "Metro Hospital",
  reason: "Cardiac surgery required",
  priority: "urgent" as const,
  status: "pending" as const,
  created_at: "2026-04-20T08:00:00Z",
  updated_at: "2026-04-20T08:00:00Z",
};

async function renderReferralsPanel() {
  const queryClient = createTestQueryClient();

  // Prefetch data for both incoming (received) and outgoing (sent) tabs
  // useSuspenseQuery requires properly initialized query state
  await queryClient.prefetchQuery({
    queryKey: ["referrals", "list", "received"],
    queryFn: () => Promise.resolve({ referrals: [mockReferral], count: 1 }),
  });
  await queryClient.prefetchQuery({
    queryKey: ["referrals", "list", "sent"],
    queryFn: () => Promise.resolve({ referrals: [], count: 0 }),
  });

  // Prefetch detail for when view button is clicked
  await queryClient.prefetchQuery({
    queryKey: ["referrals", "detail", mockReferral.id],
    queryFn: () => Promise.resolve(mockReferral),
  });

  // Prefetch detail for empty id (sheet renders with null referral initially)
  await queryClient.prefetchQuery({
    queryKey: ["referrals", "detail", ""],
    queryFn: () => Promise.resolve(mockReferral),
  });

  const runtime = createTestRuntime();

  return renderWithProviders(<ReferralsPanel runtime={runtime} />, { queryClient });
}

describe("ReferralsPanel", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    exportToCsvMock.mockReset();
  });

  it("renders incoming and outgoing tabs", async () => {
    await renderReferralsPanel();

    expect(screen.getByRole("tab", { name: "Incoming" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Outgoing" })).toBeInTheDocument();
  });

  it("shows referral details with patient and hospital names", async () => {
    await renderReferralsPanel();

    expect(screen.getByText("Arjun Reddy")).toBeInTheDocument();
    expect(screen.getByText("From: City Hospital")).toBeInTheDocument();
    expect(screen.getByText("Cardiac surgery required")).toBeInTheDocument();
  });

  it("opens detail sheet when view button is clicked", async () => {
    const user = userEvent.setup();
    await renderReferralsPanel();

    await user.click(screen.getByRole("button", { name: /view/i }));

    expect(screen.getByText("Referral")).toBeInTheDocument();
    expect(screen.getAllByText("Arjun Reddy").length).toBeGreaterThanOrEqual(1);
  });

  it("exports filtered referrals and shows a success toast", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add");
    await renderReferralsPanel();

    await user.click(screen.getByRole("button", { name: /export/i }));

    expect(exportToCsvMock).toHaveBeenCalledTimes(1);
    expect(exportToCsvMock.mock.calls[0]?.[1]).toEqual([
      expect.objectContaining({
        id: mockReferral.id,
        direction: "received",
        hospital: "City Hospital",
      }),
    ]);
    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Exported 1 referrals" });
  });
});

describe("ReferralsPanel coss composition", () => {
  it("filters with coss toggle groups that report the pressed option", async () => {
    const user = userEvent.setup();
    await renderReferralsPanel();

    const statusGroup = screen.getByRole("group", { name: "Status" });
    const pending = within(statusGroup).getByRole("button", { name: "pending" });
    const rejected = within(statusGroup).getByRole("button", { name: "rejected" });
    expect(within(statusGroup).getByRole("button", { name: "all" })).toHaveAttribute("aria-pressed", "true");

    await user.click(rejected);
    expect(rejected).toHaveAttribute("aria-pressed", "true");
    expect(pending).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("No referrals match the selected filters.").closest('[data-slot="empty"]')).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("Arjun Reddy")).toBeInTheDocument();
    expect(within(statusGroup).getByRole("button", { name: "all" })).toHaveAttribute("aria-pressed", "true");
  });

  it("lists each referral in a coss Frame panel", async () => {
    await renderReferralsPanel();

    const row = screen.getByText("Arjun Reddy").closest('[data-slot="frame-panel"]');
    expect(row).not.toBeNull();
    expect(row!.closest('[data-slot="frame"]')).not.toBeNull();
  });

  it("shows an empty direction with coss Empty", async () => {
    const user = userEvent.setup();
    await renderReferralsPanel();

    await user.click(screen.getByRole("tab", { name: "Outgoing" }));
    expect(
      (await screen.findByText("No sent referrals")).closest('[data-slot="empty"]'),
    ).not.toBeNull();
  });
});
