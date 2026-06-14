import { Suspense } from "react";
import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ReferralsPanel } from "@/components/referrals/ReferralsPanel";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_admin/referrals")({
  component: ReferralsPage,
  pendingComponent: ContentSkeleton,
});

function ReferralsPage() {
  return (
    <PageSurface>
      <PageHeader title="Referrals" description="Cross-hospital patient referrals" />
      <Suspense fallback={<ContentSkeleton />}>
        <ReferralsPanel runtime={webRuntime} />
      </Suspense>
    </PageSurface>
  );
}
