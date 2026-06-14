import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/analytics")({
  component: AnalyticsPage,
  pendingComponent: ContentSkeleton,
});

function AnalyticsPage() {
  return (
    <PageSurface>
      <PageHeader title={"Analytics"} description={"Supply chain management."} />
    </PageSurface>
  );
}
