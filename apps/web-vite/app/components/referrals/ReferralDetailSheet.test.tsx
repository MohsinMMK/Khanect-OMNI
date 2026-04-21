import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { ReferralDetailSheet } from "./ReferralDetailSheet";
import { renderWithProviders, createTestQueryClient } from "@/test/utils";
import { createTestRuntime } from "@/test/create-test-runtime";
import type { ReferralDetail } from "@khanect/data-layer";

const mockReferral: ReferralDetail = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  patient_id: "550e8400-e29b-41d4-a716-446655440001",
  patient_name: "Arjun Reddy",
  from_hospital_id: "550e8400-e29b-41d4-a716-446655440002",
  from_hospital_name: "City Hospital",
  to_hospital_id: "550e8400-e29b-41d4-a716-446655440003",
  to_hospital_name: "Metro Hospital",
  reason: "Cardiac surgery required",
  priority: "urgent",
  status: "pending",
  created_at: "2026-04-20T08:00:00Z",
  updated_at: "2026-04-20T08:00:00Z",
};

async function renderReferralDetailSheet({
  referral = mockReferral,
  direction = "received" as const,
}: {
  referral?: ReferralDetail;
  direction?: "sent" | "received";
}) {
  const queryClient = createTestQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["referrals", "detail", referral.id],
    queryFn: () => Promise.resolve(referral),
  });

  const runtime = createTestRuntime();

  return renderWithProviders(
    <ReferralDetailSheet
      referral={referral}
      open={true}
      onOpenChange={() => {}}
      runtime={runtime}
      direction={direction}
    />,
    { queryClient },
  );
}

describe("ReferralDetailSheet", () => {
  it("renders referral details for incoming referral", async () => {
    await renderReferralDetailSheet({});

    expect(screen.getByText("Referral")).toBeInTheDocument();
    expect(screen.getByText("Incoming referral details")).toBeInTheDocument();
    expect(screen.getByText("Arjun Reddy")).toBeInTheDocument();
    expect(screen.getByText("City Hospital")).toBeInTheDocument();
    expect(screen.getByText("Cardiac surgery required")).toBeInTheDocument();
  });

  it("shows accept and reject actions for received pending referral", async () => {
    await renderReferralDetailSheet({});

    expect(screen.getByRole("button", { name: "Accept" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument();
  });

  it("shows cancel action for sent pending referral", async () => {
    await renderReferralDetailSheet({ direction: "sent" });

    expect(screen.queryByRole("button", { name: "Accept" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reject" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });
});
