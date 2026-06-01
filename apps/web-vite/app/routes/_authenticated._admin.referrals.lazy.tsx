import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ReferralsPanel } from "@/components/referrals/ReferralsPanel";
import { ArrowRight } from "@/components/icons/hugeicons";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_admin/referrals")({
  component: ReferralsPage,
  pendingComponent: ContentSkeleton,
});

function ReferralsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ArrowRight className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Referrals</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Cross-hospital patient referrals</p>
      </div>
      <ReferralsPanel runtime={webRuntime} />
    </div>
  );
}
