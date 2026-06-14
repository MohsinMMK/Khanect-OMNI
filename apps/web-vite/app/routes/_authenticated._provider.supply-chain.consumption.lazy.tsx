import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/consumption")({
  component: ConsumptionPage,
  pendingComponent: ContentSkeleton,
});

function ConsumptionPage() {
  return (
    <PageSurface>
      <PageHeader title={"Consumption"} description={"Supply chain management."} />
    </PageSurface>
  );
}
