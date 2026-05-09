import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/analytics")({
  component: AnalyticsPage,
  pendingComponent: ContentSkeleton,
});

function AnalyticsPage() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold">Analytics</h1>
      <p className="text-muted-foreground">Supply chain management.</p>
    </div>
  );
}
